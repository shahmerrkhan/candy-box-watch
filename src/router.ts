export type Route = { name: 'landing' } | { name: 'app' } | { name: 'case'; id: string };

export function parseRoute(): Route {
  const h = location.hash.replace(/^#/, '');
  if (h.startsWith('/case/')) return { name: 'case', id: h.slice(6) };
  if (h === '/app') return { name: 'app' };
  return { name: 'landing' };
}

export function applyTheme(r: Route) {
  const dark = r.name !== 'landing';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0E0E0E' : '#EEEAE3');
}

export const go = (hash: string) => {
  location.hash = hash;
};
