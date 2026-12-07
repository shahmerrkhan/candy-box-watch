import { useEffect, useRef, useState } from 'react';
import { Finding } from '../components/Finding';
import { RecordButton } from '../components/RecordButton';
import { TopBar } from '../components/TopBar';
import { Wipe } from '../components/Wipe';
import { Shot } from '../components/Shot';
import { LABEL, caseName, findCase, isChange, scoreText, slug, whereText, windowFor, type Case } from '../data/cases';
import { go } from '../router';
import { AppHome } from './AppHome';

export function Results({ id }: { id: string }) {
  const c = findCase(id);
  return c ? <Report c={c} /> : <AppHome />;
}

function Report({ c }: { c: Case }) {
  const results = c.rows.filter((r) => r.status !== 'unchanged');
  const changes = c.rows.filter(isChange).length;
  const unsure = c.rows.filter((r) => r.status === 'unsure').length;
  const n = results.length;
  const frames = useRef<(HTMLElement | null)[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const total = n + 2;

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { root: scroller.current, rootMargin: '-50% 0px -50% 0px' },
    );
    frames.current.forEach((el, i) => {
      if (!el) return;
      el.dataset.i = String(i);
      io.observe(el);
    });
    return () => io.disconnect();
  }, [total]);

  const jump = (i: number) => {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    frames.current[i]?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  };
  const setFrame = (i: number) => (el: HTMLElement | null) => void (frames.current[i] = el);

  return (
    <div className="results" ref={scroller} data-active={active}>
      <TopBar fixed right={<a className="topbar__link" href="#/app">← Cases</a>} />

      <section ref={setFrame(0)} className="frame overview" aria-labelledby="ov-title">
        <div className="overview__text">
          <p className="micro">{caseName(c)}</p>
          <h1 id="ov-title" className="display overview__title">
            {changes ? `${changes} ${changes === 1 ? 'change' : 'changes'}` : 'No changes reported'}
          </h1>
          <p className="overview__sub display">{unsure} unsure</p>
          <p className="overview__hint micro">{n ? 'Drag to compare · Tap a number' : 'Drag to compare'}</p>
          <p className="micro">Development photos. Not a blind or accuracy test.</p>
        </div>
        <Wipe c={c} results={results} onMark={(i) => jump(i + 1)} />
      </section>

      {results.map((r, i) => (
        <Finding key={r.n} ref={setFrame(i + 1)} c={c} r={r} index={i} total={n} active={active === i + 1} />
      ))}

      <section ref={setFrame(n + 1)} className={`frame verdict${active === n + 1 ? ' is-active' : ''}`} aria-labelledby="verdict-title">
        <p className="micro">{caseName(c)}</p>
        <h2 id="verdict-title" className="display verdict__title">
          Every row
        </h2>
        <ol className="verdict__list">
          {c.rows.map((r) => {
            const i = results.indexOf(r);
            const side = r.after ? 'after' : 'before';
            const cells = (
              <>
                <Shot
                  className="verdict__thumb"
                  name={side === 'after' ? c.id : c.ref}
                  side={side}
                  rows={[r]}
                  viewBox={windowFor(r)}
                  label={`${side} photo, row ${r.n}`}
                />
                <span className="micro">{r.n}</span>
                <span className="verdict__what">
                  <span>
                    <i className={`chip chip--${slug(r.status)}`} aria-hidden />
                    <span data-test="status">{LABEL[r.status]}</span>
                  </span>
                  <span className="micro">{whereText(r)}</span>
                </span>
                <span className={r.score === null ? 'micro' : 'verdict__conf'} data-test="score">
                  {scoreText(r)}
                </span>
              </>
            );
            return (
              <li key={r.n} data-test="row" data-n={r.n}>
                {i < 0 ? (
                  <div className="verdict__row">{cells}</div>
                ) : (
                  <button type="button" className="verdict__row" onClick={() => jump(i + 1)}>
                    {cells}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
        <div className="verdict__actions">
          <RecordButton label="Other case" onFire={() => go('#/app')} />
          <a className="topbar__link" href="#/">
            Back to the front page
          </a>
        </div>
      </section>

      <nav className="rail" aria-label="Report sections">
        {Array.from({ length: total }, (_, i) => (
          <button
            key={i}
            type="button"
            className={i === active ? 'is-on' : ''}
            onClick={() => jump(i)}
            aria-label={i === 0 ? 'Overview' : i === total - 1 ? 'Every row' : `Result ${i}`}
            aria-current={i === active}
          />
        ))}
      </nav>
    </div>
  );
}
