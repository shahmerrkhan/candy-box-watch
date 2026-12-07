// Compares the matcher's saved results with cases.json and with the rendered site, row for row.
// Usage: node scripts/verify-cases.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url)));
const data = read('src/data/cases.json');
const [X0, Y0, X1, Y1] = data.crop;
const LABEL = {
  unchanged: 'Unchanged', unsure: 'Unsure', missing: 'Missing', moved: 'Moved',
  'likely moved': 'Likely moved', 'spot changed': 'Spot changed', new: 'New item',
};
const IDS = ['6-control', '7-changed'];

const failures = [];
let checks = 0;
const same = (got, want, what) => {
  checks++;
  if (JSON.stringify(got) !== JSON.stringify(want)) failures.push(`${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
};

const server = await createServer({ server: { port: 5198, strictPort: true, host: '127.0.0.1' }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
const page = await browser.newPage();

same(data.cases.map((c) => c.id), IDS, 'cases');

for (const id of IDS) {
  const saved = read(`match/out/dev/${id}-match.json`).results;
  const mine = data.cases.find((c) => c.id === id).rows;
  same(mine.length, saved.length, `${id} row count (data)`);

  await page.goto(`http://127.0.0.1:5198/#/case/${id}`);
  await page.reload({ waitUntil: 'networkidle' });
  const dom = await page.evaluate(() => {
    const marks = (root) =>
      [...root.querySelectorAll('.mark')].map((g) => {
        const r = g.querySelector('rect.mark__box');
        return {
          n: Number(g.dataset.n),
          side: g.dataset.side,
          src: g.closest('svg').querySelector('image').getAttribute('href').split('/').pop(),
          rect: ['x', 'y', 'width', 'height'].map((a) => Number(r.getAttribute(a))),
        };
      });
    return {
      rows: [...document.querySelectorAll('[data-test=row]')].map((li) => ({
        n: Number(li.dataset.n),
        status: li.querySelector('[data-test=status]').textContent,
        score: li.querySelector('[data-test=score]').textContent,
        marks: marks(li),
      })),
      findings: [...document.querySelectorAll('[data-test=finding]')].map((f) => ({
        n: Number(f.dataset.n),
        status: f.querySelector('.finding__word').textContent,
        score: f.querySelector('[data-test=confidence]').textContent,
        marks: marks(f),
      })),
      wipe: marks(document.querySelector('[data-test=wipe]')),
      pins: [...document.querySelectorAll('[data-test=pin]')].map((p) => ({
        n: Number(p.textContent),
        at: [parseFloat(p.style.left), parseFloat(p.style.top)],
      })),
    };
  });

  // What each highlight must be, taken straight from the matcher's file.
  const expectMark = (n, side) => {
    const r = saved[n - 1];
    const [x0, y0, x1, y1] = (r[side] ?? r[side === 'before' ? 'after' : 'before']).box;
    return { n, side, src: `${side === 'before' ? '5-before' : id}.jpg`, rect: [x0 - X0, y0 - Y0, x1 - x0, y1 - y0] };
  };
  const score = (r) => (r.score === null ? 'No score' : r.score.toFixed(2));
  const results = saved.map((r, i) => ({ ...r, n: i + 1 })).filter((r) => r.status !== 'unchanged');

  same(dom.rows.length, saved.length, `${id} row count (page)`);
  same(dom.findings.map((f) => f.n), results.map((r) => r.n), `${id} result frames`);
  saved.forEach((r, i) => {
    const n = i + 1;
    const what = `${id} row ${n}`;
    same(
      mine[i] && { n: mine[i].n, status: mine[i].status, score: mine[i].score, note: mine[i].note, before: mine[i].before, after: mine[i].after },
      { n, status: r.status, score: r.score, note: r.note, before: r.before?.box ?? null, after: r.after?.box ?? null },
      `${what} data`,
    );
    const row = dom.rows[i];
    same(row && [row.n, row.status, row.score], [n, LABEL[r.status], score(r)], `${what} list`);
    same(row?.marks, [expectMark(n, r.after ? 'after' : 'before')], `${what} thumbnail highlight`);
  });
  for (const r of results) {
    const f = dom.findings.find((x) => x.n === r.n);
    same(f && [f.status, f.score], [LABEL[r.status], score(r)], `${id} row ${r.n} frame`);
    same(f?.marks, [expectMark(r.n, 'before'), expectMark(r.n, 'after')], `${id} row ${r.n} frame highlights`);
  }
  same(
    dom.wipe,
    [...results.filter((r) => r.before).map((r) => expectMark(r.n, 'before')), ...results.map((r) => expectMark(r.n, 'after'))],
    `${id} overview highlights`,
  );
  same(dom.pins.map((p) => p.n), results.map((r) => r.n), `${id} pins`);
  for (const r of results) {
    const [x0, y0, x1, y1] = (r.after ?? r.before).box;
    const want = [(((x0 + x1) / 2 - X0) / (X1 - X0)) * 100, (((y0 + y1) / 2 - Y0) / (Y1 - Y0)) * 100];
    const got = dom.pins.find((p) => p.n === r.n)?.at ?? [];
    same(want.every((v, i) => Math.abs(v - got[i]) < 0.01), true, `${id} row ${r.n} pin position`);
  }
  const counts = {};
  for (const r of saved) counts[r.status] = (counts[r.status] ?? 0) + 1;
  console.log(`${id}: ${saved.length} rows ${JSON.stringify(counts)}`);
}

await browser.close();
await server.close();
if (failures.length) {
  console.log(`FAILED ${failures.length} of ${checks}\n${failures.slice(0, 30).join('\n')}`);
  process.exit(1);
}
console.log(`ALL ${checks} COMPARISONS MATCH`);
