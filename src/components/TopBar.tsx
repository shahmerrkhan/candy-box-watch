import type { ReactNode } from 'react';

export function Wordmark() {
  return (
    <a className="wordmark" href="#/" aria-label="Candy Box Watch, home">
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
        <rect x="1" y="1" width="18" height="18" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="7" cy="7" r="2.2" fill="currentColor" />
        <circle cx="13" cy="7" r="2.2" fill="currentColor" />
        <circle cx="7" cy="13" r="2.2" fill="currentColor" />
        <circle cx="13" cy="13" r="2.6" fill="none" stroke="var(--c-missing)" strokeWidth="1.6" />
      </svg>
      <span>Candy Box Watch</span>
    </a>
  );
}

export function TopBar({ right, fixed = false }: { right?: ReactNode; fixed?: boolean }) {
  return (
    <header className={`topbar${fixed ? ' topbar--fixed' : ''}`}>
      <Wordmark />
      {right}
    </header>
  );
}
