import { useEffect, useRef, useState, type CSSProperties } from 'react';

const COIN_IMAGE_SRC = '/assets/aistudio/Gemini_Generated_Image_5727ee36771cafb2_d6a5c5a7.png';
const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], select, summary, label[for], input[type="button"], input[type="submit"], input[type="checkbox"], input[type="radio"]';
const TEXT_INPUT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';
const NAVBAR_INTERACTIVE_SELECTOR =
  'header button, header a, header [role="button"], header select, header input';

interface CoinParticle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  size: number;
  rot: number;
  duration: number;
}

interface CoinCursorOverlayProps {
  enabled: boolean;
}

export function CoinCursorOverlay({ enabled }: CoinCursorOverlayProps) {
  const [finePointer, setFinePointer] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [particles, setParticles] = useState<CoinParticle[]>([]);

  const cursorWrapperRef = useRef<HTMLDivElement | null>(null);
  const cursorVisualRef = useRef<HTMLDivElement | null>(null);
  const pointerPosRef = useRef({ x: -120, y: -120, visible: false });
  const rafRef = useRef<number | null>(null);
  const nextParticleIdRef = useRef(1);

  // Detect desktop fine pointer & reduced-motion media queries
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const pointerQuery = window.matchMedia('(pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncCapabilities = () => {
      setFinePointer(pointerQuery.matches);
      setReducedMotion(motionQuery.matches);
    };
    syncCapabilities();

    pointerQuery.addEventListener?.('change', syncCapabilities);
    motionQuery.addEventListener?.('change', syncCapabilities);
    return () => {
      pointerQuery.removeEventListener?.('change', syncCapabilities);
      motionQuery.removeEventListener?.('change', syncCapabilities);
    };
  }, []);

  const isCursorActive = enabled && finePointer;

  // Apply/remove global cursor:none root class cleanly
  useEffect(() => {
    const root = document.documentElement;
    if (isCursorActive) {
      root.classList.add('cuanrapi-coin-cursor-active');
    } else {
      root.classList.remove('cuanrapi-coin-cursor-active');
    }
    return () => {
      root.classList.remove('cuanrapi-coin-cursor-active');
    };
  }, [isCursorActive]);

  // Smooth RAF pointer tracking + hover/press micro-response + navbar mini-coin scatter
  useEffect(() => {
    if (!isCursorActive) {
      setParticles([]);
      return;
    }

    const schedulePositionUpdate = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const el = cursorWrapperRef.current;
        if (!el) return;
        const { x, y, visible } = pointerPosRef.current;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        el.style.opacity = visible ? '1' : '0';
      });
    };

    const setHoverState = (target: EventTarget | null) => {
      const visual = cursorVisualRef.current;
      if (!visual) return;
      const elem = target instanceof Element ? target : null;
      const overTextInput = Boolean(elem?.closest(TEXT_INPUT_SELECTOR));
      const overInteractive = !overTextInput && Boolean(elem?.closest(INTERACTIVE_SELECTOR));

      if (overTextInput) {
        visual.style.opacity = '0';
        visual.style.transform = 'scale(0.65)';
      } else if (overInteractive) {
        visual.style.opacity = '1';
        visual.style.transform = 'scale(1.14)';
      } else {
        visual.style.opacity = '1';
        visual.style.transform = 'scale(1)';
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      pointerPosRef.current = { x: e.clientX, y: e.clientY, visible: true };
      schedulePositionUpdate();
      setHoverState(e.target);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const visual = cursorVisualRef.current;
      const elem = e.target instanceof Element ? e.target : null;
      if (visual && !elem?.closest(TEXT_INPUT_SELECTOR)) {
        visual.style.transform = 'scale(0.88)';
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      setHoverState(e.target);
    };

    const handlePointerLeave = () => {
      pointerPosRef.current.visible = false;
      schedulePositionUpdate();
    };

    const handleHeaderClickBurst = (e: MouseEvent) => {
      if (reducedMotion) return;
      const target = e.target instanceof Element ? e.target : null;
      const navControl = target?.closest(NAVBAR_INTERACTIVE_SELECTOR);
      if (!navControl) return;

      // Determine origin even on keyboard Enter/Space activation (clientX/Y === 0)
      let originX = e.clientX;
      let originY = e.clientY;
      if (originX === 0 && originY === 0) {
        const rect = navControl.getBoundingClientRect();
        originX = rect.left + rect.width / 2;
        originY = rect.top + rect.height / 2;
      }

      const burstCount = 7;
      const batch: CoinParticle[] = [];
      for (let i = 0; i < burstCount; i += 1) {
        // Balanced radial fan spreading left/right/up/down without flooding text
        const baseAngle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.45;
        const distance = 28 + Math.random() * 34;
        batch.push({
          id: nextParticleIdRef.current++,
          x: originX,
          y: originY,
          tx: Math.round(Math.cos(baseAngle) * distance),
          ty: Math.round(Math.sin(baseAngle) * distance),
          size: 11 + Math.floor(Math.random() * 6), // 11px–16px
          rot: Math.round((Math.random() - 0.5) * 280),
          duration: 560 + Math.floor(Math.random() * 170), // ~560ms–730ms
        });
      }

      const batchIds = new Set(batch.map((p) => p.id));
      setParticles((prev) => [...prev.slice(-28), ...batch]);

      window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !batchIds.has(p.id)));
      }, 780);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    document.addEventListener('click', handleHeaderClickBurst, true);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      document.removeEventListener('click', handleHeaderClickBurst, true);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isCursorActive, reducedMotion]);

  if (!isCursorActive) return null;

  return (
    <>
      {/* Navbar Mini Gold Coin Scatter Layer (pointer-events: none) */}
      {particles.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-[9998]"
        >
          {particles.map((p) => {
            const style = {
              left: `${p.x}px`,
              top: `${p.y}px`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              '--tx': `${p.tx}px`,
              '--ty': `${p.ty}px`,
              '--rot': `${p.rot}deg`,
              '--dur': `${p.duration}ms`,
            } as CSSProperties;
            return (
              <div
                key={p.id}
                style={style}
                className="animate-coin-burst pointer-events-none fixed rounded-full overflow-hidden shadow-[0_2px_6px_rgba(18,13,84,0.35)]"
              >
                <img
                  src={COIN_IMAGE_SRC}
                  alt=""
                  draggable={false}
                  className="h-full w-full object-cover scale-[1.66] select-none pointer-events-none"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Main Custom CuanRapi Gold Coin Cursor (Desktop fine-pointer, hotspot dead-center) */}
      <div
        ref={cursorWrapperRef}
        aria-hidden="true"
        style={{
          left: 0,
          top: 0,
          opacity: 0,
          transform: 'translate3d(-120px, -120px, 0) translate(-50%, -50%)',
        }}
        className="pointer-events-none fixed z-[9999] will-change-transform transition-opacity duration-150"
      >
        <div
          ref={cursorVisualRef}
          className="relative h-10 w-10 rounded-full overflow-hidden ring-1 ring-[#FFC700]/70 drop-shadow-[0_3px_8px_rgba(18,13,84,0.45)] transition-[transform,opacity] duration-150 ease-out"
        >
          <img
            src={COIN_IMAGE_SRC}
            alt=""
            draggable={false}
            className="h-full w-full object-cover scale-[1.66] select-none pointer-events-none"
          />
        </div>
      </div>
    </>
  );
}
