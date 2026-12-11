export default function BrandMark({ compact = false }) {
  return (
    <a className={`brand-mark${compact ? ' brand-mark--compact' : ''}`} href="#home" aria-label="Quick Gold home">
      <span className="brand-emblem" aria-hidden="true">
        <svg viewBox="0 0 64 64" role="img">
          <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" strokeWidth=".55" opacity=".8" />
          <path d="M17 37c7-8 12-15 17-17-2 5-1 8 5 9 4 1 7 3 8 7-5-2-9-1-12 2-4 4-10 5-18 2 7 0 11-2 14-5-5 3-10 4-14 2Z" fill="currentColor" />
          <path d="M24 43c6 2 12 1 17-3" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
          <circle cx="36" cy="22" r="1" fill="#06152E" />
        </svg>
      </span>
      {!compact && <span className="brand-wordmark">QUICK <b>GOLD</b><small>TRUSTED. TRANSPARENT. TRUE.</small></span>}
    </a>
  );
}
