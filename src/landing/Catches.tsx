import { useState } from 'react';
import { Shot } from '../components/Shot';
import { CASES, LABEL, findCase, slug, windowFor, type Status } from '../data/cases';

const ROWS: { type: Status; def: string }[] = [
  { type: 'missing', def: 'In the before photo, not found in the after.' },
  { type: 'moved', def: 'Matched to the same item in a different place.' },
  { type: 'likely moved', def: 'Looks like a move, but without proof. No score.' },
  { type: 'spot changed', def: 'The spot looks different. It does not say what happened.' },
  { type: 'new', def: 'In the after photo, not in the before.' },
];

const EXAMPLE = findCase('7-changed')!;

export function Catches() {
  const [open, setOpen] = useState<Status | null>(null);
  return (
    <section className="catches" aria-labelledby="catches-title">
      <header className="sec-head">
        <p className="micro">§ 03 · What it reports</p>
        <h2 id="catches-title" className="display">
          Five kinds
          <br />
          of change.
        </h2>
        <p className="micro">Spots can also come out unchanged or unsure</p>
      </header>
      <ul className="catch__list">
        {ROWS.map(({ type, def }) => {
          // The first saved row of this type; a type with none gets no picture.
          const r = EXAMPLE.rows.find((x) => x.status === type);
          const isOpen = open === type;
          return (
            <li key={type}>
              <button
                type="button"
                className={`catch catch--${slug(type)}${isOpen ? ' is-open' : ''}`}
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : type)}
              >
                <span className="catch__main">
                  <span className="catch__word display">
                    <span>{LABEL[type]}</span>
                  </span>
                  <span className="catch__def">{def}</span>
                  {!CASES.some((c) => c.rows.some((x) => x.status === type)) && (
                    <span className="micro">Not in these two cases</span>
                  )}
                </span>
                {r && (
                  <span className="catch__crop">
                    <Shot
                      name={r.after ? EXAMPLE.id : EXAMPLE.ref}
                      side={r.after ? 'after' : 'before'}
                      rows={[r]}
                      viewBox={windowFor(r)}
                      label={`Example: ${LABEL[type]}`}
                    />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
