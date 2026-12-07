import { useState } from 'react';

interface Props {
  label: string;
  onFire: () => void;
  testId?: string;
}

/** Record-style button: press squish, then a ring fires outward before the action runs. */
export function RecordButton({ label, onFire, testId }: Props) {
  const [firing, setFiring] = useState(false);
  const fire = () => {
    if (firing) return;
    setFiring(true);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      setFiring(false);
      onFire();
    }, reduced ? 0 : 480);
  };
  return (
    <button type="button" className={`rec rec--pill${firing ? ' is-firing' : ''}`} onClick={fire} data-test={testId}>
      <span className="rec__dot" aria-hidden>
        <span className="rec__ring" />
      </span>
      <span className="rec__label">{label}</span>
    </button>
  );
}
