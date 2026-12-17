import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { Type } from '@google/genai';
import {
  classifyGeminiError,
  createServerGeminiClient,
  isGeminiConfigured,
  streamGeminiTutorReply,
  tanyaGemini,
} from './server/geminiService.ts';
import type {
  Appointment,
  BusinessTypeStat,
  ConsultMessage,
  FounderOverviewResponse,
  LiveRoomMonitor,
  PlanBreakdownItem,
  RegisteredBusinessSummary,
  SafetyReport,
  SubscriptionPlanId,
  Transaction,
  UserProfile,
} from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'cuanrapi-db.json');

interface StoredUser extends UserProfile {
  passwordHash: string;
  passwordSalt: string;
  securityCode: string;
}

interface SessionRecord {
  token: string;
  userId: string;
  createdAt: string;
}

interface FounderSessionRecord {
  token: string;
  founderName: string;
  roleTitle: string;
  createdAt: string;
}

const FOUNDER_ROSTER: { name: string; roleTitle: string }[] = [
  { name: 'M. Jafar Armansyah', roleTitle: 'Chief Executive Officer & Lead Business Strategist' },
  { name: 'Davina Alegra Saragih', roleTitle: 'Chief Operating Officer & Client Experience' },
  { name: 'Nadya Shavira Maulida', roleTitle: 'Chief Financial Officer & Accounting Architect' },
  { name: 'Annisa Zami', roleTitle: 'Chief Technology Officer & Product Lead' },
];

function verifyFounderPasscode(candidate: string): boolean {
  const expected = process.env.FOUNDER_ACCESS_PASSWORD || 'CuanRapi7';
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

interface DatabaseSchema {
  users: StoredUser[];
  sessions: SessionRecord[];
  founderSessions: FounderSessionRecord[];
  transactions: Transaction[];
  appointments: Appointment[];
  messages: ConsultMessage[];
  safetyReports: SafetyReport[];
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadDb(): DatabaseSchema {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const initial: DatabaseSchema = {
      users: [],
      sessions: [],
      founderSessions: [],
      transactions: [],
      appointments: [],
      messages: [],
      safetyReports: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    return {
      users: parsed.users ?? [],
      sessions: parsed.sessions ?? [],
      founderSessions: parsed.founderSessions ?? [],
      transactions: parsed.transactions ?? [],
      appointments: parsed.appointments ?? [],
      messages: parsed.messages ?? [],
      safetyReports: parsed.safetyReports ?? [],
    };
  } catch {
    return {
      users: [],
      sessions: [],
      founderSessions: [],
      transactions: [],
      appointments: [],
      messages: [],
      safetyReports: [],
    };
  }
}

let db: DatabaseSchema = loadDb();

function saveDb() {
  ensureDataDir();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

const CAPTCHA_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CAPTCHA_TTL_MS = 5 * 60 * 1000;
const captchaStore = new Map<string, { code: string; expiresAt: number }>();

function pruneExpiredCaptchas() {
  const now = Date.now();
  for (const [id, entry] of captchaStore.entries()) {
    if (entry.expiresAt <= now) {
      captchaStore.delete(id);
    }
  }
}

function generateCaptchaChallenge(): { captchaId: string; challenge: string } {
  pruneExpiredCaptchas();
  let challenge = '';
  for (let i = 0; i < 6; i += 1) {
    challenge += CAPTCHA_ALPHABET[crypto.randomInt(0, CAPTCHA_ALPHABET.length)];
  }
  const captchaId = crypto.randomUUID();
  captchaStore.set(captchaId, {
    code: challenge,
    expiresAt: Date.now() + CAPTCHA_TTL_MS,
  });
  return { captchaId, challenge };
}

function sanitizeUser(user: StoredUser): UserProfile {
  const { passwordHash: _ph, passwordSalt: _ps, securityCode: _sc, ...profile } = user;
  return profile;
}

function getAuthUser(req: express.Request): StoredUser | null {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  return db.users.find((u) => u.id === session.userId) ?? null;
}

function getAuthFounder(req: express.Request): FounderSessionRecord | null {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return db.founderSessions.find((s) => s.token === token) ?? null;
}

const app = express();
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Auth: Register
app.post('/api/auth/register', (req, res) => {
  const {
    ownerName,
    companyName,
    email,
    personalPhone,
    officePhone,
    address,
    businessType,
    password,
  } = req.body ?? {};

  if (!ownerName || !companyName || !email || !personalPhone || !address || !businessType || !password) {
    res.status(400).json({ error: 'Semua kolom wajib harus diisi.' });
    return;
  }

  if (String(password).length < 6) {
    res.status(400).json({ error: 'Password minimal 6 karakter.' });
    return;
  }

  const normalizedCompany = String(companyName).trim().toLowerCase();
  const existing = db.users.find(
    (u) => u.companyName.trim().toLowerCase() === normalizedCompany || u.email.trim().toLowerCase() === String(email).trim().toLowerCase()
  );

  if (existing) {
    res.status(409).json({ error: 'Nama perusahaan atau email sudah terdaftar.' });
    return;
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword(String(password), salt);
  const now = new Date();
  const trialEnd = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    ownerName: String(ownerName).trim(),
    companyName: String(companyName).trim(),
    email: String(email).trim(),
    personalPhone: String(personalPhone).trim(),
    officePhone: officePhone ? String(officePhone).trim() : undefined,
    address: String(address).trim(),
    businessType: String(businessType).trim(),
    plan: 'trial',
    trialExpiresAt: trialEnd.toISOString(),
    paymentStatus: 'trial',
    hasCompletedTour: false,
    createdAt: now.toISOString(),
    passwordHash,
    passwordSalt: salt,
    securityCode: '',
  };

  db.users.push(newUser);

  const token = crypto.randomBytes(32).toString('hex');
  db.sessions.push({
    token,
    userId: newUser.id,
    createdAt: now.toISOString(),
  });

  // Welcome message in consultation room
  const defaultRoomId = `room-${newUser.id}`;
  db.messages.push({
    id: crypto.randomUUID(),
    roomId: defaultRoomId,
    senderRole: 'consultant',
    senderName: 'Tim Konsultan Cuanrapi',
    text: `Selamat datang ${newUser.ownerName} (${newUser.companyName})! Silakan chat di sini untuk menyepakati jadwal konsultasi tatap muka virtual dengan founder kami.`,
    timestamp: now.toISOString(),
  });

  saveDb();
  broadcastMonitorRefresh();

  res.status(201).json({
    token,
    user: sanitizeUser(newUser),
  });
});

// Auth: Issue Alphanumeric CAPTCHA Challenge
app.get('/api/auth/captcha', (_req, res) => {
  const challenge = generateCaptchaChallenge();
  res.json(challenge);
});

// Auth: Login (Nama Perusahaan / Akun + Password + Server-Validated CAPTCHA)
app.post('/api/auth/login', (req, res) => {
  const { companyName, accountIdentifier, password, captchaId, captchaInput } = req.body ?? {};
  const identifier = String(accountIdentifier ?? companyName ?? '').trim().toLowerCase();

  if (!identifier || !password || !captchaId || !captchaInput) {
    res.status(400).json({
      error: 'Nama Perusahaan / Akun, password, dan kode CAPTCHA wajib diisi.',
    });
    return;
  }

  pruneExpiredCaptchas();
  const storedCaptcha = captchaStore.get(String(captchaId));
  captchaStore.delete(String(captchaId));

  if (
    !storedCaptcha ||
    storedCaptcha.expiresAt <= Date.now() ||
    storedCaptcha.code !== String(captchaInput).trim().toUpperCase()
  ) {
    res.status(400).json({
      error: 'Kode CAPTCHA tidak valid atau sudah kedaluwarsa. Silakan muat ulang CAPTCHA.',
    });
    return;
  }

  const user = db.users.find(
    (u) =>
      u.companyName.trim().toLowerCase() === identifier ||
      u.email.trim().toLowerCase() === identifier
  );
  if (!user) {
    res.status(401).json({ error: 'Nama perusahaan / akun atau password salah.' });
    return;
  }

  const candidateHash = hashPassword(String(password), user.passwordSalt);
  if (candidateHash !== user.passwordHash) {
    res.status(401).json({ error: 'Nama perusahaan / akun atau password salah.' });
    return;
  }

  const token = crypto.randomBytes(32).toString('hex');
  db.sessions.push({
    token,
    userId: user.id,
    createdAt: new Date().toISOString(),
  });
  saveDb();

  res.json({
    token,
    user: sanitizeUser(user),
  });
});

// Auth: Me
app.get('/api/auth/me', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Sesi tidak valid.' });
    return;
  }
  res.json({ user: sanitizeUser(user) });
});

// Auth: Logout
app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    db.sessions = db.sessions.filter((s) => s.token !== token);
    saveDb();
  }
  res.json({ ok: true });
});

// Auth: Tour Complete
app.post('/api/auth/tour-complete', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Sesi tidak valid.' });
    return;
  }
  user.hasCompletedTour = true;
  saveDb();
  res.json({ user: sanitizeUser(user) });
});

// Subscription Payment (QRIS Barcode Only)
app.post('/api/subscription/pay', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  const { plan, paymentMethod } = req.body ?? {};
  const validPlans: SubscriptionPlanId[] = ['murah', 'sedang', 'lengkap'];
  if (!validPlans.includes(plan)) {
    res.status(400).json({ error: 'Paket tidak valid.' });
    return;
  }
  if (paymentMethod && paymentMethod !== 'qris_barcode') {
    res.status(400).json({ error: 'Pembayaran hanya tersedia melalui Barcode QRIS resmi CuanRapi.' });
    return;
  }

  user.plan = plan;
  user.paymentStatus = 'active';
  user.paymentMethod = 'qris_barcode';
  saveDb();
  broadcastToUserDevices(user.id, {
    type: 'sync:user-updated',
    user: sanitizeUser(user),
  });
  broadcastMonitorRefresh();

  res.json({
    user: sanitizeUser(user),
    receiptId: `INV-${Date.now().toString().slice(-6)}`,
  });
});

// Transactions: List
app.get('/api/transactions', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }
  const items = db.transactions
    .filter((t) => t.userId === user.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  res.json({ transactions: items });
});

// Transactions: Create
app.post('/api/transactions', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  const {
    date,
    presetKey,
    description,
    category,
    debitAccount,
    creditAccount,
    amount,
    paymentMethod,
    notes,
  } = req.body ?? {};

  const numAmount = Number(amount);
  if (!date || !description || !category || !debitAccount || !creditAccount || !Number.isFinite(numAmount) || numAmount <= 0) {
    res.status(400).json({ error: 'Data transaksi tidak lengkap atau nominal harus lebih dari 0.' });
    return;
  }

  const newTx: Transaction = {
    id: crypto.randomUUID(),
    userId: user.id,
    date: String(date),
    presetKey: String(presetKey || 'custom'),
    description: String(description).trim(),
    category,
    debitAccount: String(debitAccount),
    creditAccount: String(creditAccount),
    amount: Math.round(numAmount),
    paymentMethod: paymentMethod || 'cash',
    notes: notes ? String(notes).trim() : undefined,
    createdAt: new Date().toISOString(),
  };

  db.transactions.push(newTx);
  saveDb();
  broadcastToUserDevices(user.id, {
    type: 'sync:tx-created',
    transaction: newTx,
  });
  broadcastMonitorRefresh();
  res.status(201).json({ transaction: newTx });
});

// Transactions: Delete
app.delete('/api/transactions/:id', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }
  const before = db.transactions.length;
  db.transactions = db.transactions.filter((t) => !(t.id === req.params.id && t.userId === user.id));
  if (db.transactions.length !== before) {
    saveDb();
    broadcastToUserDevices(user.id, {
      type: 'sync:tx-deleted',
      transactionId: req.params.id,
    });
    broadcastMonitorRefresh();
  }
  res.json({ ok: true });
});

// Consultations: Get appointments & messages for room (Exclusive to Paket Lengkap for client users)
app.get('/api/consultations', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  const isConsultantMode = req.query.mode === 'consultant';
  if (!isConsultantMode && user.plan !== 'lengkap') {
    res.status(403).json({
      error:
        'Jaringan konsultasi ke Founder hanya tersedia untuk pengguna Paket Lengkap. Paket Murah dan Paket Sedang tidak dapat terhubung dengan Founder.',
    });
    return;
  }

  const roomId = typeof req.query.roomId === 'string' && req.query.roomId ? req.query.roomId : `room-${user.id}`;

  const appointments = isConsultantMode
    ? db.appointments
    : db.appointments.filter((a) => a.userId === user.id);

  const messages = db.messages.filter((m) => m.roomId === roomId);

  res.json({
    roomId,
    appointments: [...appointments].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),
    messages,
  });
});

// Consultations: Create appointment (Paket Lengkap ONLY)
app.post('/api/consultations/appointments', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  if (user.plan !== 'lengkap') {
    res.status(403).json({
      error:
        'Pengajuan janji temu & koneksi konsultasi ke Founder hanya terbuka untuk pengguna Paket Lengkap. Paket Murah dan Paket Sedang tidak dapat terhubung.',
    });
    return;
  }

  const { date, time, topic, consultantName, roomId } = req.body ?? {};
  if (!date || !time || !topic) {
    res.status(400).json({ error: 'Tanggal, waktu, dan topik konsultasi wajib diisi.' });
    return;
  }

  const newApp: Appointment = {
    id: crypto.randomUUID(),
    userId: user.id,
    companyName: user.companyName,
    ownerName: user.ownerName,
    date: String(date),
    time: String(time),
    topic: String(topic).trim(),
    consultantName: String(consultantName || 'M. Jafar Armansyah'),
    status: 'requested',
    roomId: roomId || `room-${user.id}`,
    createdAt: new Date().toISOString(),
  };

  db.appointments.push(newApp);
  saveDb();

  broadcastToUserDevices(user.id, {
    type: 'appointment:updated',
    appointment: newApp,
  });
  broadcastToRoom(newApp.roomId, {
    type: 'appointment:updated',
    appointment: newApp,
  });
  broadcastMonitorEvent({
    type: 'appointment:created',
    appointment: newApp,
  });
  broadcastMonitorRefresh();

  res.status(201).json({ appointment: newApp });
});

// Consultations: Update appointment status (confirm / complete)
app.patch('/api/consultations/appointments/:id', (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ error: 'Silakan login terlebih dahulu.' });
    return;
  }

  if (user.plan !== 'lengkap') {
    res.status(403).json({ error: 'Hanya pengguna Paket Lengkap yang dapat mengakses janji temu.' });
    return;
  }

  const { status, consultantName } = req.body ?? {};
  const appointment = db.appointments.find((a) => a.id === req.params.id);
  if (!appointment) {
    res.status(404).json({ error: 'Janji temu tidak ditemukan.' });
    return;
  }

  if (status === 'requested' || status === 'confirmed' || status === 'completed') {
    appointment.status = status;
  }
  if (consultantName) {
    appointment.consultantName = String(consultantName);
  }
  saveDb();

  broadcastToUserDevices(appointment.userId, {
    type: 'appointment:updated',
    appointment,
  });
  broadcastToRoom(appointment.roomId, {
    type: 'appointment:updated',
    appointment,
  });
  broadcastMonitorEvent({
    type: 'appointment:updated',
    appointment,
  });
  broadcastMonitorRefresh();

  res.json({ appointment });
});

// Founder Auth: Login (Name dropdown + Password)
app.post('/api/founder/login', (req, res) => {
  const { founderName, password } = req.body ?? {};
  const matched = FOUNDER_ROSTER.find((f) => f.name === String(founderName || '').trim());
  if (!matched) {
    res.status(400).json({ error: 'Pilih nama founder resmi yang terdaftar.' });
    return;
  }
  if (!password || !verifyFounderPasscode(String(password))) {
    res.status(401).json({ error: 'Password Founder tidak sesuai.' });
    return;
  }
  const token = crypto.randomBytes(32).toString('hex');
  const record: FounderSessionRecord = {
    token,
    founderName: matched.name,
    roleTitle: matched.roleTitle,
    createdAt: new Date().toISOString(),
  };
  db.founderSessions.push(record);
  saveDb();
  res.json({
    token,
    founderName: record.founderName,
    roleTitle: record.roleTitle,
  });
});

// Founder Auth: Me
app.get('/api/founder/me', (req, res) => {
  const founder = getAuthFounder(req);
  if (!founder) {
    res.status(401).json({ error: 'Sesi Founder tidak valid.' });
    return;
  }
  res.json({
    founderName: founder.founderName,
    roleTitle: founder.roleTitle,
  });
});

// Founder Auth: Logout
app.post('/api/founder/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    db.founderSessions = db.founderSessions.filter((s) => s.token !== token);
    saveDb();
  }
  res.json({ ok: true });
});

// Safety: Report or Block in Call Room
app.post('/api/safety/report', (req, res) => {
  const { roomId, reporterName, targetName, reason, actionType } = req.body ?? {};
  if (!roomId || !reason) {
    res.status(400).json({ error: 'Alasan pelaporan wajib diisi.' });
    return;
  }
  const report: SafetyReport = {
    id: crypto.randomUUID(),
    roomId: String(roomId),
    reporterName: String(reporterName || 'Peserta'),
    targetName: String(targetName || 'Lawan Bicara'),
    reason: String(reason).trim(),
    actionType: actionType === 'block' ? 'block' : 'report',
    createdAt: new Date().toISOString(),
  };
  db.safetyReports.push(report);
  saveDb();
  res.status(201).json({ ok: true, report });
});

// Founder Portal: Overview statistics, registered MSME directory, appointments & live room monitoring
app.get('/api/founder/overview', (req, res) => {
  const founder = getAuthFounder(req);
  if (!founder) {
    res.status(401).json({ error: 'Silakan login sebagai Founder terlebih dahulu.' });
    return;
  }
  const totalUsers = db.users.length;
  const payingCustomersCount = db.users.filter(
    (u) => u.paymentStatus === 'active' || u.plan !== 'trial'
  ).length;
  const trialUsersCount = totalUsers - payingCustomersCount;

  const planOrder: SubscriptionPlanId[] = ['trial', 'murah', 'sedang', 'lengkap'];
  const planBreakdown: PlanBreakdownItem[] = planOrder.map((plan) => {
    const count = db.users.filter((u) => u.plan === plan).length;
    return {
      plan,
      count,
      percentage: totalUsers > 0 ? Math.round((count / totalUsers) * 100) : 0,
    };
  });

  const typeCounts = new Map<string, number>();
  for (const u of db.users) {
    const key = u.businessType || 'Lainnya';
    typeCounts.set(key, (typeCounts.get(key) ?? 0) + 1);
  }
  const businessTypeBreakdown: BusinessTypeStat[] = Array.from(typeCounts.entries())
    .map(([businessType, count]) => ({
      businessType,
      count,
      percentage: totalUsers > 0 ? Math.round((count / totalUsers) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const txCountByUser = new Map<string, number>();
  const txVolByUser = new Map<string, number>();
  let totalCashFlowVolume = 0;
  for (const tx of db.transactions) {
    txCountByUser.set(tx.userId, (txCountByUser.get(tx.userId) ?? 0) + 1);
    txVolByUser.set(tx.userId, (txVolByUser.get(tx.userId) ?? 0) + tx.amount);
    totalCashFlowVolume += tx.amount;
  }

  const appCountByUser = new Map<string, number>();
  for (const appItem of db.appointments) {
    appCountByUser.set(appItem.userId, (appCountByUser.get(appItem.userId) ?? 0) + 1);
  }

  const allPeers = Array.from(clients.values());
  const deviceCountByUser = new Map<string, number>();
  for (const dev of userDeviceSockets.values()) {
    deviceCountByUser.set(dev.userId, (deviceCountByUser.get(dev.userId) ?? 0) + 1);
  }

  const businesses: RegisteredBusinessSummary[] = db.users
    .map((u) => {
      const roomId = `room-${u.id}`;
      const roomPeers = allPeers.filter((p) => p.roomId === roomId);
      const userDevices = deviceCountByUser.get(u.id) ?? 0;
      const connectedDeviceCount = Math.max(
        userDevices,
        roomPeers.filter((p) => p.role === 'client').length
      );
      return {
        id: u.id,
        companyName: u.companyName,
        ownerName: u.ownerName,
        businessType: u.businessType,
        plan: u.plan,
        paymentStatus: u.paymentStatus,
        transactionCount: txCountByUser.get(u.id) ?? 0,
        totalVolume: txVolByUser.get(u.id) ?? 0,
        appointmentCount: appCountByUser.get(u.id) ?? 0,
        roomId,
        isOnline: roomPeers.length > 0 || userDevices > 0,
        inCall: roomPeers.some((p) => p.inCall),
        connectedDeviceCount,
        createdAt: u.createdAt,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const sortedAppointments = [...db.appointments].sort((a, b) => {
    const rank = (s: Appointment['status']) =>
      s === 'requested' ? 0 : s === 'confirmed' ? 1 : s === 'completed' ? 2 : 3;
    return (
      rank(a.status) - rank(b.status) ||
      b.createdAt.localeCompare(a.createdAt) ||
      a.date.localeCompare(b.date) ||
      a.time.localeCompare(b.time)
    );
  });

  // Collect all known consultation rooms from users, appointments, messages, and live WS peers
  const roomIds = new Set<string>();
  for (const u of db.users) roomIds.add(`room-${u.id}`);
  for (const a of db.appointments) roomIds.add(a.roomId);
  for (const m of db.messages) roomIds.add(m.roomId);
  for (const p of allPeers) roomIds.add(p.roomId);

  const liveRooms: LiveRoomMonitor[] = Array.from(roomIds)
    .map((roomId) => {
      const matchingUser = db.users.find((u) => `room-${u.id}` === roomId);
      const matchingApp = db.appointments.find((a) => a.roomId === roomId);
      const peers = allPeers
        .filter((p) => p.roomId === roomId)
        .map((p) => ({
          peerId: p.peerId,
          role: p.role,
          name: p.name,
          inCall: p.inCall,
          camActive: p.camActive,
          micActive: p.micActive,
          roleLabel: p.roleLabel,
        }));
      const roomMsgs = db.messages.filter((m) => m.roomId === roomId);
      return {
        roomId,
        companyName: matchingUser?.companyName || matchingApp?.companyName || roomId,
        ownerName: matchingUser?.ownerName || matchingApp?.ownerName || 'UMKM Terdaftar',
        plan: matchingUser?.plan,
        peers,
        inCallCount: peers.filter((p) => p.inCall).length,
        messageCount: roomMsgs.length,
        lastMessage: roomMsgs.length > 0 ? roomMsgs[roomMsgs.length - 1] : undefined,
      };
    })
    .sort((a, b) => {
      if (b.inCallCount !== a.inCallCount) return b.inCallCount - a.inCallCount;
      if (b.peers.length !== a.peers.length) return b.peers.length - a.peers.length;
      return b.messageCount - a.messageCount;
    });

  const payload: FounderOverviewResponse = {
    stats: {
      totalUsers,
      payingCustomersCount,
      trialUsersCount,
      totalTransactions: db.transactions.length,
      totalCashFlowVolume,
      totalAppointments: db.appointments.length,
      pendingAppointments: db.appointments.filter((a) => a.status === 'requested').length,
      confirmedAppointments: db.appointments.filter((a) => a.status === 'confirmed').length,
      completedAppointments: db.appointments.filter((a) => a.status === 'completed').length,
      onlineUsersCount: allPeers.length + userDeviceSockets.size,
      activeCallRoomsCount: liveRooms.filter((r) => r.inCallCount > 0).length,
      connectedDevicesCount: userDeviceSockets.size,
      connectedFoundersCount: monitorSockets.size,
    },
    planBreakdown,
    businessTypeBreakdown,
    businesses,
    appointments: sortedAppointments,
    liveRooms,
  };

  res.json(payload);
});

// Founder Portal: ACC / Confirm / Complete appointment directly from Founder console
app.patch('/api/founder/appointments/:id', (req, res) => {
  const founder = getAuthFounder(req);
  if (!founder) {
    res.status(401).json({ error: 'Silakan login sebagai Founder terlebih dahulu.' });
    return;
  }

  const { status, consultantName } = req.body ?? {};
  const appointment = db.appointments.find((a) => a.id === req.params.id);
  if (!appointment) {
    res.status(404).json({ error: 'Janji temu tidak ditemukan.' });
    return;
  }

  if (
    status === 'requested' ||
    status === 'confirmed' ||
    status === 'completed' ||
    status === 'rejected'
  ) {
    appointment.status = status;
  }
  if (consultantName) {
    appointment.consultantName = String(consultantName).trim();
  }
  saveDb();

  broadcastToUserDevices(appointment.userId, {
    type: 'appointment:updated',
    appointment,
  });
  broadcastToRoom(appointment.roomId, {
    type: 'appointment:updated',
    appointment,
  });
  broadcastMonitorEvent({
    type: 'appointment:updated',
    appointment,
  });
  broadcastMonitorRefresh();

  res.json({ appointment });
});

// Founder Portal: Inspect room messages & active peers for monitoring & calling
app.get('/api/founder/rooms/:roomId', (req, res) => {
  const founder = getAuthFounder(req);
  if (!founder) {
    res.status(401).json({ error: 'Silakan login sebagai Founder terlebih dahulu.' });
    return;
  }

  const roomId = req.params.roomId;
  const messages = db.messages.filter((m) => m.roomId === roomId);
  const appointments = db.appointments
    .filter((a) => a.roomId === roomId)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  const peers = Array.from(clients.values())
    .filter((c) => c.roomId === roomId)
    .map((c) => ({
      peerId: c.peerId,
      role: c.role,
      name: c.name,
      inCall: c.inCall,
      camActive: c.camActive,
      micActive: c.micActive,
      roleLabel: c.roleLabel,
    }));

  res.json({ roomId, messages, appointments, peers });
});

// Gemini AI: Generate Quiz for Business Module
app.post('/api/ai/quiz', async (req, res) => {
  const ai = createServerGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key belum dikonfigurasi pada Secrets server.',
    });
    return;
  }

  const { moduleTitle, moduleSummary, sectionsText, language, difficulty } = req.body ?? {};
  if (!moduleTitle) {
    res.status(400).json({ error: 'Data materi tidak lengkap.' });
    return;
  }

  const langLabel =
    language === 'en'
      ? 'English'
      : language === 'zh'
      ? 'Mandarin Chinese (Simplified Chinese)'
      : 'Bahasa Indonesia';

  const difficultyGuide =
    difficulty === 'hard'
      ? 'Challenging analytical & scenario-based MSME case questions'
      : difficulty === 'easy'
      ? 'Foundational definition & concept check questions'
      : 'Practical intermediate MSME application & calculation questions';

  try {
    const prompt = `Generate 5 engaging interactive quiz-game multiple-choice questions in ${langLabel} for MSME (UMKM) business learners based strictly on this module:
Title: ${moduleTitle}
Difficulty Level: ${difficultyGuide}
Summary: ${moduleSummary || ''}
Sub-materials & Examples:
${sectionsText || ''}

Each question must be concise and game-ready with 4 plausible options, 1 correct index (0-3), and a crisp educational explanation.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
            required: ['question', 'options', 'correctIndex', 'explanation'],
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '[]').trim());
    res.json({ questions: parsed });
  } catch (err: unknown) {
    const gErr = classifyGeminiError(err);
    console.error('Gemini Quiz Error:', err);
    res.status(gErr.status).json({ error: gErr.message });
  }
});

async function handleTutorSseStream(req: express.Request, res: express.Response) {
  const {
    message,
    history,
    language,
    moduleTitle,
    moduleSummary,
    activeTopic,
    activeQuiz,
    generatedQuestionsContext,
  } = req.body ?? {};

  const cleanMessage = String(message || '').trim();
  if (!cleanMessage) {
    res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  if (!isGeminiConfigured()) {
    res.write(`data: ${JSON.stringify({ mode: 'preview-fallback' })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
    return;
  }

  const abortController = new AbortController();
  req.on('close', () => {
    abortController.abort();
  });

  res.write(`data: ${JSON.stringify({ mode: 'gemini-live' })}\n\n`);

  try {
    const normalizedLang =
      language === 'en' || language === 'zh' ? language : 'id';

    for await (const chunk of streamGeminiTutorReply(
      {
        message: cleanMessage,
        history: Array.isArray(history) ? history : [],
        language: normalizedLang,
        moduleTitle: String(moduleTitle || activeTopic || ''),
        moduleSummary: moduleSummary ? String(moduleSummary) : undefined,
        activeQuiz: activeQuiz ?? undefined,
        generatedQuestionsContext: generatedQuestionsContext
          ? String(generatedQuestionsContext)
          : undefined,
      },
      abortController.signal
    )) {
      if (abortController.signal.aborted) break;
      res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
    }

    if (!abortController.signal.aborted) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
    }
  } catch (err: unknown) {
    if (abortController.signal.aborted) return;
    const gErr = classifyGeminiError(err);
    console.error('Gemini Streaming Error:', err);
    res.write(`data: ${JSON.stringify({ error: gErr.message, code: gErr.code })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
}

// Gemini AI: Real-Time Streaming Chat Endpoints (Module Assistant & Study Studio)
app.post('/api/ai/chat/stream', handleTutorSseStream);
app.post('/api/ai/study-chat/stream', handleTutorSseStream);

// Gemini AI: Business Learning Tutor Chat (Non-streaming fallback)
app.post('/api/ai/chat', async (req, res) => {
  const { moduleTitle, moduleSummary, language, message, history } = req.body ?? {};
  if (!message) {
    res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
    return;
  }

  const langLabel =
    language === 'en'
      ? 'English'
      : language === 'zh'
      ? 'Mandarin Chinese (Simplified)'
      : 'Bahasa Indonesia';

  const contextHistory = Array.isArray(history)
    ? history
        .slice(-8)
        .map((m: { role: string; text: string }) => `${m.role === 'user' ? 'User' : 'Tutor'}: ${m.text}`)
        .join('\n')
    : '';

  try {
    const promptText = `${contextHistory ? `Previous conversation:\n${contextHistory}\n\n` : ''}User question: ${message}`;
    const systemInstruction = `You are CuanRapi's dedicated MSME (UMKM) business & finance learning assistant.
Answer strictly in ${langLabel}.
Current learning topic: "${moduleTitle}" (${moduleSummary || ''}).
Give clear, structured, actionable, friendly explanations tailored to small business owners and students studying this topic. Keep answers concise (2-4 short paragraphs or bullet points).`;

    const reply = await tanyaGemini(promptText, systemInstruction);
    res.json({ reply });
  } catch (err: unknown) {
    const gErr = classifyGeminiError(err);
    console.error('Gemini Chat Error:', err);
    res.status(gErr.status).json({ error: gErr.message, code: gErr.code });
  }
});

// Gemini AI: Generator Soal Otomatis (Structured JSON Output)
app.post('/api/ai/generate-questions', async (req, res) => {
  const ai = createServerGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Layanan Gemini AI belum aktif karena GEMINI_API_KEY belum diatur di panel Settings > Secrets.',
    });
    return;
  }

  const { topic, count, difficulty, questionType } = req.body ?? {};
  const cleanTopic = String(topic || '').trim();
  if (!cleanTopic) {
    res.status(400).json({ error: 'Silakan masukkan topik atau materi terlebih dahulu.' });
    return;
  }

  const allowedCounts = [3, 5, 10];
  const questionCount = allowedCounts.includes(Number(count)) ? Number(count) : 5;

  const difficultyMap: Record<string, string> = {
    mudah: 'Mudah (konsep dasar, definisi inti, dan pemahaman awal yang jelas)',
    menengah: 'Menengah (penerapan konsep, analisis hubungan antar variabel, dan perhitungan praktis)',
    sulit: 'Sulit (analisis mendalam, sintesis multi-konsep, dan pemecahan masalah kompleks)',
  };
  const difficultyDesc = difficultyMap[String(difficulty)] ?? difficultyMap.menengah;

  const typeKey =
    questionType === 'isian_singkat' || questionType === 'studi_kasus'
      ? questionType
      : 'pilihan_ganda';

  const typeInstruction =
    typeKey === 'pilihan_ganda'
      ? 'Buat soal PILIHAN GANDA. Wajib isi "options" dengan tepat 4 pilihan jawaban yang masuk akal (tanpa awalan huruf "A.", "B.", dst. karena huruf opsi akan ditampilkan oleh antarmuka), dan isi "correctIndex" dengan angka 0, 1, 2, atau 3 sesuai indeks jawaban benar pada "options". Isi "answerKey" dengan teks jawaban yang benar.'
      : typeKey === 'isian_singkat'
      ? 'Buat soal ISIAN SINGKAT. Set "options" sebagai array kosong [], set "correctIndex" menjadi -1, dan isi "answerKey" dengan jawaban singkat yang tepat dan ringkas.'
      : 'Buat soal STUDI KASUS singkat yang realistis (konteks bisnis, UMKM, atau praktik dunia nyata sesuai topik). Set "options" sebagai array kosong [], set "correctIndex" menjadi -1, dan isi "answerKey" dengan ringkasan solusi ideal/poin utama jawaban.';

  try {
    const prompt = `Anda adalah pembuat soal profesional berbahasa Indonesia.
Buat tepat ${questionCount} soal berkualitas tinggi dalam Bahasa Indonesia berdasarkan ketentuan berikut:
- Topik / Materi: "${cleanTopic}"
- Tingkat Kesulitan: ${difficultyDesc}
- Tipe Soal: ${typeInstruction}

Aturan Wajib:
1. Gunakan Bahasa Indonesia yang baku, jelas, ramah pelajar/mahasiswa/pelaku UMKM, dan nyaman dibaca.
2. Untuk setiap soal, sertakan:
   - "id": nomor urut soal (1 sampai ${questionCount})
   - "question": teks pertanyaan yang jelas dan lengkap
   - "options": array string (4 item untuk pilihan ganda, atau [] untuk isian singkat / studi kasus)
   - "correctIndex": integer (0-3 untuk pilihan ganda, atau -1 untuk non-pilihan ganda)
   - "answerKey": kunci jawaban singkat & tegas
   - "steps": array berisi 2 hingga 4 langkah pembahasan ringkas ("Langkah 1: ...", "Langkah 2: ...", dst.) yang membantu pembelajar memahami cara mendapatkan jawabannya
   - "hint": 1 kalimat petunjuk singkat tanpa membocorkan jawaban langsung`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              correctIndex: { type: Type.INTEGER },
              answerKey: { type: Type.STRING },
              steps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              hint: { type: Type.STRING },
            },
            required: ['id', 'question', 'options', 'correctIndex', 'answerKey', 'steps'],
          },
        },
      },
    });

    const rawText = (response.text ?? '[]').trim();
    const parsed = JSON.parse(rawText);
    res.json({ questions: Array.isArray(parsed) ? parsed : [] });
  } catch (err: unknown) {
    console.error('Gemini Generate Questions Error:', err);
    const gErr = classifyGeminiError(err);
    res.status(gErr.status).json({ error: gErr.message });
  }
});

// Gemini AI: Asisten Belajar Chatbot (Non-streaming fallback)
app.post('/api/ai/study-chat', async (req, res) => {
  const { message, history, activeTopic, generatedQuestionsContext } = req.body ?? {};
  const cleanMessage = String(message || '').trim();
  if (!cleanMessage) {
    res.status(400).json({ error: 'Pesan pertanyaan tidak boleh kosong.' });
    return;
  }

  const recentHistory = Array.isArray(history)
    ? history
        .slice(-14)
        .map(
          (item: { role?: string; text?: string }) =>
            `${item.role === 'user' ? 'Pengguna' : 'Asisten Belajar'}: ${String(item.text || '')}`
        )
        .join('\n')
    : '';

  const contextSection = generatedQuestionsContext
    ? `\nBerikut adalah daftar soal yang baru saja di-generate oleh pengguna sebagai konteks diskusi:\n${String(
        generatedQuestionsContext
      ).slice(0, 5000)}\n`
    : '';

  const topicSection = activeTopic ? `Topik utama saat ini: "${String(activeTopic)}".\n` : '';

  try {
    const promptText = `${topicSection}${contextSection}${
      recentHistory ? `\nRiwayat Percakapan Sebelumnya:\n${recentHistory}\n\n` : '\n'
    }Pertanyaan Pengguna Sekarang: ${cleanMessage}`;
    const systemInstruction = `Anda adalah Asisten Belajar AI CuanRapi yang cerdas, ramah, sabar, dan terstruktur.
Selalu jawab dalam Bahasa Indonesia yang jelas, hangat, mudah dipahami, dan tertata rapi (gunakan poin-poin atau langkah bernomor bila menjelaskan konsep atau membahas soal).
Jika pengguna bertanya tentang soal yang baru di-generate (misalnya "bahas nomor 1", "mengapa opsi B salah", dll.), rujuk langsung ke konteks daftar soal yang diberikan dan jelaskan alasannya secara runtut tanpa bertele-tele.`;

    const reply = await tanyaGemini(promptText, systemInstruction);
    res.json({ reply });
  } catch (err: unknown) {
    console.error('Gemini Study Chat Error:', err);
    const gErr = classifyGeminiError(err);
    res.status(gErr.status).json({ error: gErr.message, code: gErr.code });
  }
});

// Create HTTP server & WebSocket Server for 2-way Consultation Chat & WebRTC Video Signaling
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

interface ClientMeta {
  ws: WebSocket;
  roomId: string;
  peerId: string;
  role: 'client' | 'consultant';
  name: string;
  inCall: boolean;
  camActive: boolean;
  micActive: boolean;
  roleLabel: string;
}

interface UserDeviceMeta {
  ws: WebSocket;
  userId: string;
  deviceId: string;
  deviceLabel: string;
  connectedAt: string;
}

const clients = new Map<WebSocket, ClientMeta>();
const monitorSockets = new Set<WebSocket>();
const userDeviceSockets = new Map<WebSocket, UserDeviceMeta>();

function broadcastToUserDevices(userId: string, payload: unknown, excludeWs?: WebSocket) {
  const serialized = JSON.stringify(payload);
  for (const [sock, meta] of userDeviceSockets.entries()) {
    if (meta.userId === userId && sock !== excludeWs && sock.readyState === WebSocket.OPEN) {
      sock.send(serialized);
    }
  }
}

function broadcastMonitorEvent(payload: unknown) {
  const serialized = JSON.stringify(payload);
  for (const sock of monitorSockets) {
    if (sock.readyState === WebSocket.OPEN) {
      sock.send(serialized);
    }
  }
}

function broadcastMonitorRefresh() {
  broadcastMonitorEvent({
    type: 'monitor:refresh',
    connectedDevicesCount: userDeviceSockets.size,
    connectedFoundersCount: monitorSockets.size,
  });
}

function isClientRoomEligibleForFounder(roomId: string): boolean {
  const roomUser = db.users.find((u) => `room-${u.id}` === roomId);
  if (!roomUser) return true;
  return roomUser.plan === 'lengkap';
}

function broadcastToRoom(roomId: string, payload: unknown, excludeWs?: WebSocket) {
  const serialized = JSON.stringify(payload);
  for (const [sock, meta] of clients.entries()) {
    if (meta.roomId === roomId && sock !== excludeWs && sock.readyState === WebSocket.OPEN) {
      sock.send(serialized);
    }
  }
}

function broadcastPresence(roomId: string) {
  const peers = Array.from(clients.values())
    .filter((c) => c.roomId === roomId)
    .map((c) => ({
      peerId: c.peerId,
      role: c.role,
      name: c.name,
      inCall: c.inCall,
      camActive: c.camActive,
      micActive: c.micActive,
      roleLabel: c.roleLabel,
    }));
  broadcastToRoom(roomId, { type: 'room:presence', peers });
}

wss.on('connection', (ws) => {
  ws.on('message', (raw) => {
    try {
      const data = JSON.parse(raw.toString());
      if (data.type === 'ping') {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'pong' }));
        }
        return;
      }

      if (data.type === 'session:subscribe') {
        const sessionToken = String(data.token || '').trim();
        const session = db.sessions.find((s) => s.token === sessionToken);
        const matchedUser = session ? db.users.find((u) => u.id === session.userId) : undefined;
        if (!matchedUser) {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'sync:unauthorized' }));
          }
          return;
        }
        userDeviceSockets.set(ws, {
          ws,
          userId: matchedUser.id,
          deviceId: String(data.deviceId || crypto.randomUUID()),
          deviceLabel: String(data.deviceLabel || 'Web Device'),
          connectedAt: new Date().toISOString(),
        });
        const userTransactions = db.transactions
          .filter((t) => t.userId === matchedUser.id)
          .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
        const userAppointments = db.appointments
          .filter((a) => a.userId === matchedUser.id)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        const deviceCount = Array.from(userDeviceSockets.values()).filter(
          (d) => d.userId === matchedUser.id
        ).length;
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: 'sync:state',
              user: sanitizeUser(matchedUser),
              transactions: userTransactions,
              appointments: userAppointments,
              deviceCount,
            })
          );
        }
        broadcastMonitorRefresh();
        return;
      }

      if (data.type === 'monitor:subscribe') {
        monitorSockets.add(ws);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: 'monitor:refresh',
              connectedDevicesCount: userDeviceSockets.size,
              connectedFoundersCount: monitorSockets.size,
            })
          );
        }
        broadcastMonitorRefresh();
        return;
      }

      if (data.type === 'join') {
        const isConsultant = data.role === 'consultant';
        const targetRoomId = String(data.roomId || 'default');

        // Enforce Paket Lengkap exclusively for client connections to Founder network
        if (!isConsultant && !isClientRoomEligibleForFounder(targetRoomId)) {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(
              JSON.stringify({
                type: 'room:access-denied',
                reason:
                  'Jaringan konsultasi ke Founder hanya tersedia bagi pengguna Paket Lengkap. Pengguna Paket Murah dan Paket Sedang tidak dapat terhubung dengan Founder.',
              })
            );
          }
          return;
        }

        const peerId = String(data.peerId || crypto.randomUUID());

        // Remove any stale socket from the same peerId before registering the fresh socket
        for (const [existingWs, existingMeta] of clients.entries()) {
          if (existingWs !== ws && existingMeta.peerId === peerId) {
            clients.delete(existingWs);
          }
        }

        const meta: ClientMeta = {
          ws,
          roomId: targetRoomId,
          peerId,
          role: isConsultant ? 'consultant' : 'client',
          name: String(data.name || 'Peserta'),
          inCall: false,
          camActive: typeof data.camActive === 'boolean' ? data.camActive : true,
          micActive: typeof data.micActive === 'boolean' ? data.micActive : true,
          roleLabel: String(
            data.roleLabel || (isConsultant ? 'Konsultan Founder' : 'Pengguna UMKM')
          ),
        };
        clients.set(ws, meta);
        broadcastPresence(meta.roomId);
        broadcastMonitorRefresh();
        return;
      }

      const sender = clients.get(ws);
      if (!sender) return;

      if (data.type === 'chat:send') {
        const text = String(data.text || '').trim();
        if (!text) return;
        const msg: ConsultMessage = {
          id: crypto.randomUUID(),
          roomId: sender.roomId,
          senderRole: sender.role,
          senderName: sender.name,
          text,
          timestamp: new Date().toISOString(),
        };
        db.messages.push(msg);
        saveDb();
        broadcastToRoom(sender.roomId, { type: 'chat:message', message: msg });
        broadcastMonitorRefresh();
        return;
      }

      if (data.type === 'webrtc:join-call') {
        sender.inCall = true;
        if (typeof data.camActive === 'boolean') sender.camActive = data.camActive;
        if (typeof data.micActive === 'boolean') sender.micActive = data.micActive;
        broadcastPresence(sender.roomId);
        broadcastMonitorRefresh();
        broadcastToRoom(
          sender.roomId,
          {
            type: 'webrtc:peer-joined',
            peerId: sender.peerId,
            role: sender.role,
            name: sender.name,
            camActive: sender.camActive,
            micActive: sender.micActive,
            roleLabel: sender.roleLabel,
          },
          ws
        );

        // Also inform the newly joined caller about any peer already active in this room's call
        for (const [otherWs, otherMeta] of clients.entries()) {
          if (
            otherWs !== ws &&
            otherMeta.roomId === sender.roomId &&
            otherMeta.inCall &&
            ws.readyState === WebSocket.OPEN
          ) {
            ws.send(
              JSON.stringify({
                type: 'webrtc:peer-joined',
                peerId: otherMeta.peerId,
                role: otherMeta.role,
                name: otherMeta.name,
                camActive: otherMeta.camActive,
                micActive: otherMeta.micActive,
                roleLabel: otherMeta.roleLabel,
              })
            );
          }
        }
        return;
      }

      if (data.type === 'webrtc:leave-call') {
        sender.inCall = false;
        broadcastPresence(sender.roomId);
        broadcastMonitorRefresh();
        broadcastToRoom(
          sender.roomId,
          {
            type: 'webrtc:peer-left',
            peerId: sender.peerId,
          },
          ws
        );
        return;
      }

      if (data.type === 'webrtc:media-state') {
        if (typeof data.camActive === 'boolean') sender.camActive = data.camActive;
        if (typeof data.micActive === 'boolean') sender.micActive = data.micActive;
        if (data.roleLabel) sender.roleLabel = String(data.roleLabel);
        broadcastPresence(sender.roomId);
        return;
      }

      if (
        data.type === 'webrtc:offer' ||
        data.type === 'webrtc:answer' ||
        data.type === 'webrtc:ice' ||
        data.type === 'webrtc:request-offer'
      ) {
        broadcastToRoom(
          sender.roomId,
          {
            ...data,
            fromPeerId: sender.peerId,
            fromRole: sender.role,
            fromName: sender.name,
          },
          ws
        );
      }
    } catch (e) {
      console.error('WS message parse error:', e);
    }
  });

  ws.on('close', () => {
    const hadMonitor = monitorSockets.delete(ws);
    const hadUserDevice = userDeviceSockets.delete(ws);
    const meta = clients.get(ws);
    if (meta) {
      clients.delete(ws);
      if (meta.inCall) {
        broadcastToRoom(meta.roomId, {
          type: 'webrtc:peer-left',
          peerId: meta.peerId,
        });
      }
      broadcastPresence(meta.roomId);
      broadcastMonitorRefresh();
    } else if (hadMonitor || hadUserDevice) {
      broadcastMonitorRefresh();
    }
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Cuanrapi server running on http://localhost:${PORT}`);
  });
}

startServer();
