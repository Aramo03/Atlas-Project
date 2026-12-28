export function GlobeMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true">
      <g transform="rotate(18 20 20)">
        <circle cx="20" cy="20" r="16.5" />
        <ellipse cx="20" cy="20" rx="8.6" ry="16.5" />
        <path d="M3.5 20h33M6.1 11q13.9 5.6 27.8 0M6.1 29q13.9-5.6 27.8 0"/>
        <path d="M20 0v40" stroke="var(--red)" />
      </g>
    </svg>
  );
}

export function Arrow({ size = 24 }) {
  return (
    <svg width={size} height="24" viewBox="0 0 32 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M1 12h29M20 2l10 10-10 10" />
    </svg>
  );
}

export function Cross() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="m3 3 12 12M15 3 3 15" />
    </svg>
  );
}
