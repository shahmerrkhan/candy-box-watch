import { forwardRef } from 'react';
import { LABEL, scoreText, slug, whereText, windowFor, type Case, type Row } from '../data/cases';
import { Shot } from './Shot';

interface Props {
  c: Case;
  r: Row;
  index: number;
  total: number;
  active: boolean;
}

export const Finding = forwardRef<HTMLElement, Props>(function Finding({ c, r, index, total, active }, ref) {
  const where = whereText(r);
  const view = windowFor(r);
  return (
    <section
      ref={ref}
      className={`frame finding finding--${slug(r.status)}${active ? ' is-active' : ''}`}
      data-test="finding"
      data-n={r.n}
    >
      <p className="finding__index micro">
        Result {index + 1} of {total} · Row {r.n} · {where}
      </p>
      <h2 className="finding__word display">{LABEL[r.status]}</h2>
      <div className="finding__pair">
        {(['before', 'after'] as const).map((side) => (
          <figure key={side} className="finding__fig">
            <Shot
              name={side === 'before' ? c.ref : c.id}
              side={side}
              rows={[r]}
              viewBox={view}
              label={`${side} photo, ${LABEL[r.status]}: ${where}`}
            />
            <figcaption className="micro">{side}</figcaption>
          </figure>
        ))}
      </div>
      <div className="finding__text">
        <div className="conf">
          <span className={`conf__num${r.score === null ? ' conf__num--none' : ''}`} data-test="confidence">
            {scoreText(r)}
          </span>
          {r.score !== null && (
            <>
              <span className="micro">Confidence</span>
              <span className="conf__bar">
                <span className="conf__fill" style={{ transform: `scaleX(${r.score})` }} />
              </span>
            </>
          )}
        </div>
        {r.note && (
          <dl className="notes">
            <dt className="micro">Saved note</dt>
            <dd>{r.note}</dd>
          </dl>
        )}
        {(!r.before || !r.after) && <p className="micro">Dashed outline: same area in the other photo</p>}
      </div>
    </section>
  );
});
