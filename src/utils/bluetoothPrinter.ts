interface BleCharacteristic {
  properties: {
    write: boolean;
    writeWithoutResponse: boolean;
  };
  writeValue: (value: BufferSource) => Promise<void>;
  writeValueWithoutResponse: (value: BufferSource) => Promise<void>;
}

interface BleService {
  getCharacteristics: () => Promise<BleCharacteristic[]>;
}

interface BleGattServer {
  connect: () => Promise<{
    getPrimaryService: (uuid: string) => Promise<BleService>;
  }>;
}

interface BleDevice {
  name?: string;
  gatt?: BleGattServer;
}

interface NavigatorWithBluetooth extends Navigator {
  bluetooth?: {
    requestDevice: (options: {
      acceptAllDevices: boolean;
      optionalServices: string[];
    }) => Promise<BleDevice>;
  };
}

export interface BluetoothPrinterSession {
  deviceName: string;
  characteristic: BleCharacteristic | null;
}

const PRINTER_SERVICE_UUIDS = [
  '000018f0-0000-1000-8000-00805f9b34fb',
  '0000ffe0-0000-1000-8000-00805f9b34fb',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
];

export function isWebBluetoothAvailable(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean((navigator as NavigatorWithBluetooth).bluetooth)
  );
}

export async function connectBluetoothPrinter(): Promise<BluetoothPrinterSession> {
  const nav = navigator as NavigatorWithBluetooth;
  if (!nav.bluetooth) {
    throw new Error(
      'Browser atau perangkat ini belum mendukung Web Bluetooth API. Gunakan Chrome/Edge di desktop atau Android dengan Bluetooth aktif.'
    );
  }

  const device = await nav.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: PRINTER_SERVICE_UUIDS,
  });

  if (!device.gatt) {
    throw new Error('Perangkat Bluetooth tidak mendukung GATT thermal printing.');
  }

  const server = await device.gatt.connect();
  let writableChar: BleCharacteristic | null = null;

  for (const serviceUuid of PRINTER_SERVICE_UUIDS) {
    try {
      const service = await server.getPrimaryService(serviceUuid);
      const chars = await service.getCharacteristics();
      const found = chars.find(
        (c) => c.properties.write || c.properties.writeWithoutResponse
      );
      if (found) {
        writableChar = found;
        break;
      }
    } catch {
      // Try next service UUID
    }
  }

  return {
    deviceName: device.name || 'Bluetooth Thermal Printer',
    characteristic: writableChar,
  };
}

export async function printEscPosReport(
  session: BluetoothPrinterSession,
  lines: string[]
): Promise<void> {
  if (!session.characteristic) {
    throw new Error(
      `Terhubung ke "${session.deviceName}", namun karakteristik tulis ESC/POS tidak ditemukan.`
    );
  }

  const encoder = new TextEncoder();
  const initBytes = new Uint8Array([0x1b, 0x40]); // ESC @ Initialize
  const textPayload = encoder.encode(lines.join('\n') + '\n\n\n\x1dV\x00'); // Feed & Cut

  const fullBytes = new Uint8Array(initBytes.length + textPayload.length);
  fullBytes.set(initBytes, 0);
  fullBytes.set(textPayload, initBytes.length);

  // Send in 20-byte BLE chunks for maximum printer compatibility
  const chunkSize = 20;
  for (let i = 0; i < fullBytes.length; i += chunkSize) {
    const chunk = fullBytes.slice(i, i + chunkSize);
    if (session.characteristic.properties.writeWithoutResponse) {
      await session.characteristic.writeValueWithoutResponse(chunk);
    } else {
      await session.characteristic.writeValue(chunk);
    }
  }
}
