import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { applyTheme, parseRoute, type Route } from './router';
import { AppHome } from './screens/AppHome';
import { Landing } from './screens/Landing';
import { Results } from './screens/Results';

let landingY = 0;

export default function App() {
  const [route, setRoute] = useState<Route>(parseRoute);
  const current = useRef(route);

  useEffect(() => {
    const onHash = () => {
      const next = parseRoute();
      if (current.current.name === 'landing') landingY = window.scrollY;
      const swap = () => {
        applyTheme(next);
        flushSync(() => setRoute(next));
        current.current = next;
        window.scrollTo(0, next.name === 'landing' ? landingY : 0);
      };
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if ('startViewTransition' in document && !reduced) document.startViewTransition(swap);
      else swap();
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  if (route.name === 'app') return <AppHome />;
  if (route.name === 'case') return <Results key={route.id} id={route.id} />;
  return <Landing />;
}
