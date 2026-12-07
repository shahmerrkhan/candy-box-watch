import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { LABEL, PHOTO_H, PHOTO_W, centre, slug, type Case, type Row } from '../data/cases';
import { Shot } from './Shot';

interface Props {
  c: Case;
  results: Row[]; // everything except unchanged
  onMark: (index: number) => void;
}

/** Before/after comparison. Left of the handle = before, right = after. Numbered pins sit on the saved boxes. */
export function Wipe({ c, results, onMark }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const pos = useRef(50);
  const dragging = useRef(false);
  const tap = useRef<{ i: number; x: number; y: number } | null>(null);

  const set = (p: number) => {
    pos.current = Math.max(0, Math.min(100, p));
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--p', `${pos.current}%`);
    el.querySelector('[role=slider]')?.setAttribute('aria-valuenow', String(Math.round(pos.current)));
  };

  // A little intro sweep so people see it moves.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 1400);
      if (dragging.current) return;
      set(50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    const id = setTimeout(() => (raf = requestAnimationFrame(step)), 500);
    return () => {
      clearTimeout(id);
      cancelAnimationFrame(raf);
    };
  }, []);

  const fromEvent = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100);
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    ref.current?.classList.add('is-dragging');
    e.currentTarget.setPointerCapture(e.pointerId);
    fromEvent(e);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => dragging.current && fromEvent(e);
  const onUp = () => {
    dragging.current = false;
    ref.current?.classList.remove('is-dragging');
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') set(pos.current - 5);
    else if (e.key === 'ArrowRight') set(pos.current + 5);
    else return;
    e.preventDefault();
  };

  return (
    <div className="wipe" ref={ref} data-test="wipe">
      <div className="wipe__surface" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <Shot className="wipe__layer" name={c.ref} side="before" rows={results.filter((r) => r.before)} label="Before photo" />
        <div className="wipe__layer wipe__after">
          <Shot name={c.id} side="after" rows={results} label="After photo" />
        </div>
        <div
          className="wipe__handle"
          role="slider"
          tabIndex={0}
          aria-label="Compare before and after"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={50}
          onKeyDown={onKey}
        >
          <span className="wipe__knob" aria-hidden>
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path d="M9 6 3 12l6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </span>
        </div>
      </div>
      <span className="wipe__tag wipe__tag--l micro">Before</span>
      <span className="wipe__tag wipe__tag--r micro">After</span>
      {results.map((r, i) => {
        const at = centre((r.after ?? r.before)!);
        return (
          <button
            key={r.n}
            type="button"
            className={`pin pin--${slug(r.status)}`}
            style={{ left: `${(at.x / PHOTO_W) * 100}%`, top: `${(at.y / PHOTO_H) * 100}%` }}
            onPointerDown={(e) => {
              e.stopPropagation();
              tap.current = { i, x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              const t = tap.current;
              tap.current = null;
              if (t && t.i === i && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 12) onMark(i);
            }}
            // Pointer taps are handled on pointerup (some touch browsers swallow the click after a drag);
            // click with detail 0 is keyboard activation.
            onClick={(e) => e.detail === 0 && onMark(i)}
            aria-label={`Row ${r.n}: ${LABEL[r.status]}`}
            data-test="pin"
          >
            {r.n}
          </button>
        );
      })}
    </div>
  );
}
