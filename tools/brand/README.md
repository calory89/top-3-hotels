# Top3Hotels brand (v6, 8-nov-2026)

- `icon.svg`: the mark. A podium (Budget green, Best Value coral with the star, Luxury gold) on navy. Same drawing as `MARK()` in `src/seo/v6.ts`.
- `icon-16.svg`: simplified drawing for the 16 px favicon. `icon-maskable.svg`: safe-zone version for Android.
- `og.mjs`: renders the share cards `public/og/<lang>.png` (1200x630, 7 languages) and the PNG icons into `public/brand/`.
  Run from the repo root: `NODE_PATH=$(npm root -g) node tools/brand/og.mjs`
- favicon.ico: `rsvg-convert -w 16 icon-16.svg > 16.png; rsvg-convert -w 32 icon.svg > 32.png; rsvg-convert -w 48 icon.svg > 48.png; convert 16.png 32.png 48.png public/brand/favicon.ico`

Icons are referenced under `/brand/` (with `?v=6`) because the top3-live edge Worker still answers `/favicon.ico`, `/icon.svg` and `/apple-touch-icon.png` with its own copies.
Colours: navy #0b1122, coral #ff4d64 (text #e8344d), green #34d399, gold #ffc25c, paper #faf9f5. Wordmark: Fraunces 650, the 3 in coral.
