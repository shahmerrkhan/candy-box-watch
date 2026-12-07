import { Shot } from '../components/Shot';
import { SiteNote } from '../components/SiteNote';
import { TopBar } from '../components/TopBar';
import { CASES, caseName, isChange } from '../data/cases';

export function AppHome() {
  return (
    <main className="apphome">
      <TopBar right={<a className="topbar__link" href="#/">← About</a>} />
      <section className="apphome__body" aria-labelledby="cases-title">
        <h1 id="cases-title" className="display apphome__title">
          Saved
          <br />
          results
        </h1>
        <p className="micro">Development photos. Not a blind or accuracy test.</p>
        <SiteNote />
        <ul className="cases">
          {CASES.map((c) => (
            <li key={c.id}>
              <a className="case" href={`#/case/${c.id}`} data-test="case">
                <Shot name={c.id} side="after" rows={c.rows.filter((r) => r.status !== 'unchanged')} label={`After photo, ${c.id}`} />
                <span className="case__name">{caseName(c)}</span>
                <span className="micro">
                  Changes: {c.rows.filter(isChange).length}
                  <br />
                  Unsure: {c.rows.filter((r) => r.status === 'unsure').length}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
