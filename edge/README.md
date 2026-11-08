# top3-live (Cloudflare Worker, route on top3hotels.com)

Read-only copy of the `top3-live` Worker as deployed on 2026-11-08 (last change 2026-11-05). It sits in front of the
Pages origin (web-lovable, `_worker.js/top3/`) and: answers /find, /api/avail, /api/places, /api/hphoto, /api/click,
/_t3/*, /brand (old brand page), /favicon.ico, /icon.svg, /apple-touch-icon.png; and rewrites origin HTML (adds the
t3x-* CSS/JS layers, analytics, old logo swap).

Since v6 (2026-11-08) the origin no longer depends on it for branding: new icons live under /brand/*, the logo markup
(`a.t3-brand`) is not matched by its logo regex, and the v6 CSS is placed after its head styles.
Deploying a new version of this Worker needs the Cloudflare token (claude-ops) or the dashboard.
