# Candy Box Watch

**Two photos of your candy box. It tells you what changed.**

```
§ 01  Before  ·  § 02  After  ·  § 03  Verdict
```

This repo is the viewer: a small site that lays out the evidence for two saved comparisons, photo by photo, box by box.

> **Read this first.** The site only shows saved results. There is no live upload and no live demo. It is a personal demo that only knows my candies, and a real run can take 20+ seconds on a cold start.

---

## What it does

You take one photo of a candy box from above, then another later. The project compares them and gives every spot a verdict:

| Verdict | Meaning |
| --- | --- |
| **Unchanged** | Same candy, same place. |
| **Unsure** | Not enough to call it. No score. |
| **Missing** | In the before photo, not found in the after. |
| **Moved** | Matched to the same item in a different place. |
| **Spot changed** | The spot looks different. It does not say what happened. |
| **New item** | In the after photo, not in the before. |

The site also has a **Likely moved** label for something that looks like a move but has no proof. It gets no score.

It does not measure distances, and it never says "swapped". If a spot looks different, it says "spot changed" and stops there.

## How it works

1. **Align.** The second photo is lined up with the first, so the camera angle does not have to match exactly.
2. **Detect.** An RF-DETR model, trained on Roboflow, finds the candies in each photo.
3. **Match.** Candies are paired up by position and by pixels. What pairs up cleanly is unchanged. What does not becomes missing, moved, new, spot changed or unsure.

## The two saved cases

Both compare against the same before photo, `5-before`.

- **`6-control`**: a second photo with nothing touched. 15 spots, 14 unchanged and 1 unsure.
- **`7-changed`**: a second photo with candies disturbed. 16 spots: 7 unchanged, 1 moved, 3 spot changed, 3 unsure, 1 missing and 1 new item.

These photos were used while building the project. They are development data, not a blind test and not a measure of accuracy. Photos are cropped to the tray.

## Dataset

The training images and labels are public:
[universe.roboflow.com/shahmeers-workspace/candy-box-dataset](https://universe.roboflow.com/shahmeers-workspace/candy-box-dataset)

That page is the dataset only. There is no public try-it demo of the model there.

## Tech stack

- React 19 and TypeScript
- Vite 8
- Hash routes (`#/`, `#/app`, `#/case/:id`) with a small hand-rolled router
- Anton and JetBrains Mono, via Fontsource
- Playwright for the smoke test

No backend, no API calls, no keys. Everything on screen comes from saved results bundled with the site.

## Run it locally

```bash
npm install
npm run dev       # dev server
npm run build     # type check, then production build
```

## Look and feel

The site is called the Evidence Room: light for the landing page, dark for the results. Animation sticks to `transform` and `opacity` so it stays smooth on a phone.
