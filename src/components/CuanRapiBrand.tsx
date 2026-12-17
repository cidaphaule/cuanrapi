import type { SVGProps } from 'react';

export function CuanRapiLogoMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Rising Bar Chart Columns inspired by CuanRapi Lanyard */}
      <rect x="13" y="24" width="6" height="16" rx="1.5" fill="#FDE68A" stroke="#120D54" strokeWidth="1.5" />
      <rect x="21" y="17" width="6" height="23" rx="1.5" fill="#F59E0B" stroke="#120D54" strokeWidth="1.5" />
      <rect x="29" y="10" width="6" height="30" rx="1.5" fill="#7DD3FC" stroke="#120D54" strokeWidth="1.5" />
      {/* Upward Trend Arrow */}
      <path
        d="M11 33 L21 23 L27 27 L39 14"
        stroke="#38BDF8"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 13 L40 13 L40 21"
        stroke="#38BDF8"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Gold Dollar Coin */}
      <circle cx="11" cy="35" r="7" fill="#FBBF24" stroke="#120D54" strokeWidth="1.5" />
      <text
        x="11"
        y="38.5"
        textAnchor="middle"
        fill="#120D54"
        fontSize="9"
        fontWeight="800"
        fontFamily="Poppins, sans-serif"
      >
        $
      </text>
    </svg>
  );
}

export function CuanRapiWordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-bold tracking-tight inline-flex items-baseline ${className}`}>
      <span className="text-white">Cuan</span>
      <span className="text-[#FFC700]">Rapi</span>
    </span>
  );
}

export function LanyardStarTile(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props}>
      <rect width="40" height="40" fill="#F59E0B" />
      <path
        d="M20 3 C21.5 14.5 25.5 18.5 37 20 C25.5 21.5 21.5 25.5 20 37 C18.5 25.5 14.5 21.5 3 20 C14.5 18.5 18.5 14.5 20 3 Z"
        fill="#0038A8"
      />
    </svg>
  );
}

export function LanyardStarburst(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
      <circle cx="24" cy="24" r="22" fill="#002366" />
      {Array.from({ length: 14 }).map((_, i) => {
        const angle = (i * 360) / 14;
        return (
          <line
            key={i}
            x1="24"
            y1="24"
            x2="24"
            y2="5"
            stroke="#A855F7"
            strokeWidth="3.2"
            strokeLinecap="round"
            transform={`rotate(${angle} 24 24)`}
          />
        );
      })}
      <circle cx="24" cy="24" r="5" fill="#A855F7" />
    </svg>
  );
}

export function LanyardArcStrip(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 40" fill="none" aria-hidden="true" {...props}>
      {[0, 20, 40, 60, 80, 100].map((x, idx) => (
        <path
          key={x}
          d={`M ${x} 0 A 20 20 0 0 1 ${x} 40 L ${x} 0 Z`}
          fill={idx % 2 === 0 ? '#0038A8' : '#00287A'}
        />
      ))}
    </svg>
  );
}

export function LanyardLeafAccent({ flip = false, className = 'h-7 w-7' }: { flip?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d="M6 6 C18 6 24 12 24 18 C16 18 10 14 6 6 Z" fill="#F59E0B" />
      <path d="M6 30 C18 30 24 24 24 18 C16 18 10 22 6 30 Z" fill="#F59E0B" />
      <path d="M22 10 C29 12 32 15 32 18 C27 18 24 15 22 10 Z" fill="#FBBF24" />
      <path d="M22 26 C29 24 32 21 32 18 C27 18 24 21 22 26 Z" fill="#FBBF24" />
    </svg>
  );
}
