import { SiteNote } from '../components/SiteNote';

export function Closing() {
  return (
    <section className="closing" aria-labelledby="closing-title">
      <p className="micro">§ 04 · Saved results</p>
      <h2 id="closing-title" className="sr-only">
        See the saved results
      </h2>
      <a className="closing__cta display" href="#/app" data-test="closing-cta">
        See the <br />
        results <span className="closing__arrow">→</span>
      </a>
      <p className="closing__sub">Two saved cases. This site takes no uploads.</p>
      <SiteNote />
      <footer className="footer micro">
        <span>Detections come from a custom-trained Roboflow RF-DETR model.</span>
        <span>© 2026 Candy Box Watch</span>
      </footer>
    </section>
  );
}
