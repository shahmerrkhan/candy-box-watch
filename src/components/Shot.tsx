import { PHOTO_H, PHOTO_W, centre, photo, place, slug, type Row } from '../data/cases';

interface Props {
  name: string; // photo name
  side: 'before' | 'after';
  rows?: Row[];
  viewBox?: string;
  className?: string;
  label: string;
}

/**
 * A cropped photo with saved boxes on it, in one SVG so they can't drift apart.
 * A row with no box on this side is drawn dashed, at its box from the other photo.
 */
export function Shot({ name, side, rows = [], viewBox, className, label }: Props) {
  return (
    <svg className={`shot ${className ?? ''}`} viewBox={viewBox ?? `0 0 ${PHOTO_W} ${PHOTO_H}`} role="img" aria-label={label}>
      <image href={photo(name)} width={PHOTO_W} height={PHOTO_H} />
      {rows.map((r) => {
        const own = r[side];
        const box = own ?? r[side === 'before' ? 'after' : 'before']!;
        const rect = place(box);
        return (
          <g key={r.n} className={`mark mark--${slug(r.status)}${own ? '' : ' mark--elsewhere'}`} data-n={r.n} data-side={side}>
            <rect className="mark__under" {...rect} rx={8} />
            <rect className="mark__box" {...rect} rx={8} />
            {side === 'after' && r.status.endsWith('moved') && r.before && r.after && (
              <>
                <line className="mark__under" x1={centre(r.before).x} y1={centre(r.before).y} x2={centre(r.after).x} y2={centre(r.after).y} />
                <line className="mark__box" x1={centre(r.before).x} y1={centre(r.before).y} x2={centre(r.after).x} y2={centre(r.after).y} />
                <circle className="mark__dot" cx={centre(r.after).x} cy={centre(r.after).y} r={9} />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
