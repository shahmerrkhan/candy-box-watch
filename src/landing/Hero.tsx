import { CandyBox } from '../components/CandyBox';
import { RecordButton } from '../components/RecordButton';
import { TiltStage } from '../components/TiltStage';
import { TopBar } from '../components/TopBar';
import { go } from '../router';

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <TopBar right={<a className="topbar__link" href="#/app">Saved results →</a>} />
      <h1 id="hero-title" className="hero__word display" aria-label="Candy Box Watch">
        <span aria-hidden>Watch</span>
      </h1>
      <span className="hero__fig hero__fig--l micro" aria-hidden>
        Fig. 1
        <br />
        Illustration
      </span>
      <span className="hero__fig hero__fig--r micro" aria-hidden>
        Candy box
        <br />
        Drawing
      </span>
      <div className="hero__stage">
        <TiltStage className="hero__box">
          <div className="box3d">
            <span className="box3d__side" aria-hidden />
            <CandyBox />
          </div>
        </TiltStage>
        <span className="hero__caption micro">Illustration, not a photo</span>
      </div>
      <div className="hero__foot">
        <p className="hero__pitch">Two photos of your candy box. It tells you what changed.</p>
        <RecordButton label="See saved results" onFire={() => go('#/app')} testId="hero-cta" />
      </div>
    </section>
  );
}
