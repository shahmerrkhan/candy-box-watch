import { useEffect, useRef, type ReactNode } from 'react';

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/**
 * Tilts its child in 3D. Mouse: follows the cursor anywhere on the page.
 * Touch: horizontal drag (vertical stays free for page scroll). Phone tilt is a bonus where the browser allows it.
 * Writes CSS vars straight to the DOM, so React never re-renders on pointer moves.
 */
export function TiltStage({ children, className = '', max = 16 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    let dragging = false, sx = 0, sy = 0;

    const tick = () => {
      cx += (tx - cx) * 0.1;
      cy += (ty - cy) * 0.1;
      el.style.setProperty('--rx', `${(-cy * max).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${(cx * max).toFixed(2)}deg`);
      el.style.setProperty('--tx', cx.toFixed(3));
      raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const aim = (x: number, y: number) => {
      tx = clamp(x);
      ty = clamp(y);
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onWinMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      aim((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2));
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      dragging = true;
      sx = e.clientX;
      sy = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) aim((e.clientX - sx) / 110, (e.clientY - sy) / 160);
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      aim(0, 0);
    };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (dragging || e.gamma == null || e.beta == null) return;
      aim(e.gamma / 30, (e.beta - 45) / 30);
    };
    const onLeave = () => aim(0, 0);

    addEventListener('pointermove', onWinMove);
    document.addEventListener('mouseleave', onLeave);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    if (matchMedia('(pointer: coarse)').matches) addEventListener('deviceorientation', onOrient);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', onWinMove);
      document.removeEventListener('mouseleave', onLeave);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      removeEventListener('deviceorientation', onOrient);
    };
  }, [max]);

  return (
    <div ref={ref} className={`tilt ${className}`}>
      <div className="tilt__float">
        <div className="tilt__inner">{children}</div>
      </div>
      <div className="tilt__shadow" aria-hidden />
    </div>
  );
}
