// Saved matcher results (cases.json is written by scripts/export-cases.py). Nothing is computed here
// beyond placing the saved boxes on the cropped photos.
import data from './cases.json';

export type Status = 'unchanged' | 'unsure' | 'missing' | 'moved' | 'likely moved' | 'spot changed' | 'new';
/** [x0, y0, x1, y1] in before-photo pixels, exactly as saved. */
export type Box = number[];
export interface Row {
  n: number;
  status: Status;
  score: number | null;
  note: string;
  before: Box | null;
  after: Box | null;
}
export interface Case {
  id: string;
  ref: string;
  rows: Row[];
}

export const CASES = data.cases as Case[];
export const findCase = (id: string) => CASES.find((c) => c.id === id);
export const caseName = (c: Case) => `${c.ref} vs ${c.id}`;
export const photo = (name: string) => `${import.meta.env.BASE_URL}photos/${name}.jpg`;

const [X0, Y0, X1, Y1] = data.crop;
export const PHOTO_W = X1 - X0;
export const PHOTO_H = Y1 - Y0;
/** A saved box in the coordinates of the cropped photo. */
export const place = ([x0, y0, x1, y1]: Box) => ({ x: x0 - X0, y: y0 - Y0, width: x1 - x0, height: y1 - y0 });
export const centre = (b: Box) => {
  const r = place(b);
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
};

export const LABEL: Record<Status, string> = {
  unchanged: 'Unchanged',
  unsure: 'Unsure',
  missing: 'Missing',
  moved: 'Moved',
  'likely moved': 'Likely moved',
  'spot changed': 'Spot changed',
  new: 'New item',
};
export const slug = (s: Status) => s.replace(' ', '-');
export const isChange = (r: Row) => r.status !== 'unchanged' && r.status !== 'unsure';
export const scoreText = (r: Row) => (r.score === null ? 'No score' : r.score.toFixed(2));

/** Position in words. The tray has no fixed places. */
export function positionName(b: Box) {
  const { x, y } = centre(b);
  const row = ['Top', 'Middle', 'Bottom'][Math.min(2, Math.floor((y / PHOTO_H) * 3))];
  const col = ['left', 'centre', 'right'][Math.min(2, Math.floor((x / PHOTO_W) * 3))];
  return `${row} ${col}`;
}
export function whereText(r: Row) {
  const a = positionName((r.before ?? r.after)!);
  const b = r.after && positionName(r.after);
  return r.status.endsWith('moved') && b && b !== a ? `${a} to ${b.toLowerCase()}` : a;
}
/** Square window around a row's boxes, kept inside the photo. */
export function windowFor(r: Row, pad = 40) {
  const boxes = [r.before, r.after].filter((b): b is Box => !!b).map(place);
  const x0 = Math.min(...boxes.map((b) => b.x));
  const y0 = Math.min(...boxes.map((b) => b.y));
  const x1 = Math.max(...boxes.map((b) => b.x + b.width));
  const y1 = Math.max(...boxes.map((b) => b.y + b.height));
  const side = Math.min(PHOTO_W, Math.max(x1 - x0, y1 - y0) + pad * 2);
  const keep = (v: number, max: number) => Math.max(0, Math.min(max - side, v));
  return `${keep((x0 + x1 - side) / 2, PHOTO_W)} ${keep((y0 + y1 - side) / 2, PHOTO_H)} ${side} ${side}`;
}
