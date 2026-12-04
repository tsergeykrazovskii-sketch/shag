export default function LogoSVG({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 22C4 22 8 14 18 14" stroke="url(#lg1)" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M32 22C32 22 28 14 18 14" stroke="url(#lg2)" strokeWidth="2.5" strokeLinecap="round"/>
      <line x1="4" y1="22" x2="32" y2="22" stroke="url(#lg3)" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="12" cy="18" r="1" fill="#10b981" opacity="0.8"/>
      <circle cx="15" cy="16" r="0.8" fill="#10b981" opacity="0.6"/>
      <circle cx="21" cy="16" r="0.8" fill="#f59e0b" opacity="0.6"/>
      <circle cx="24" cy="18" r="1" fill="#f59e0b" opacity="0.8"/>
      <line x1="10" y1="22" x2="10" y2="26" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="26" y1="22" x2="26" y2="26" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round"/>
      <defs>
        <linearGradient id="lg1" x1="4" y1="18" x2="18" y2="18">
          <stop offset="0%" stopColor="#10b981"/><stop offset="100%" stopColor="#14b8a6"/>
        </linearGradient>
        <linearGradient id="lg2" x1="18" y1="18" x2="32" y2="18">
          <stop offset="0%" stopColor="#f59e0b"/><stop offset="100%" stopColor="#fbbf24"/>
        </linearGradient>
        <linearGradient id="lg3" x1="4" y1="22" x2="32" y2="22">
          <stop offset="0%" stopColor="#10b981"/><stop offset="50%" stopColor="#14b8a6"/><stop offset="100%" stopColor="#f59e0b"/>
        </linearGradient>
      </defs>
    </svg>
  );
}
