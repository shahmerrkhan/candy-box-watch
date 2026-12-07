import { useEffect, useRef, useState } from 'react';
import { Shot } from '../components/Shot';
import { findCase } from '../data/cases';

const EXAMPLE = findCase('7-changed')!;
const STEPS = [
  { n: '01', t: 'Before', d: 'One photo from above is the baseline.', name: EXAMPLE.ref, side: 'before' as const, rows: [] },
  { n: '02', t: 'After', d: 'The project lines up a second photo of the same box with the first, so the angle does not have to match exactly.', name: EXAMPLE.id, side: 'after' as const, rows: [] },
  { n: '03', t: 'What changed', d: 'Each compared spot gets a result: unchanged, unsure or a kind of change. Unsure results get no score.', name: EXAMPLE.id, side: 'after' as const, rows: EXAMPLE.rows.filter((r) => r.status !== 'unchanged') },
];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="how" aria-labelledby="how-title">
      <header className="sec-head">
        <p className="micro">§ 02 · How it works</p>
        <h2 id="how-title" className="display">
          Two photos.
          <br />
          One verdict.
        </h2>
      </header>
      <div className="how__grid">
        <div className="how__sticky" aria-hidden>
          <div className="how__stack">
            {STEPS.map((s, i) => (
              <div key={s.n} className={`how__layer${i === active ? ' is-on' : ''}`}>
                <Shot name={s.name} side={s.side} rows={s.rows} label={s.t} />
              </div>
            ))}
            <span className="how__caption micro">
              Fig. {active + 2} · {STEPS[active].t}
            </span>
          </div>
        </div>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.n} ref={(el) => void (refs.current[i] = el)} data-i={i} className={`step${i === active ? ' is-on' : ''}`}>
              <span className="step__n display" aria-hidden>
                {s.n}
              </span>
              <h3 className="step__t display">{s.t}</h3>
              <p className="step__d">{s.d}</p>
              <div className="step__fig">
                <Shot name={s.name} side={s.side} rows={s.rows} label={`Step ${s.n}: ${s.t}`} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
