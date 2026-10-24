# Task: hotel review pages for top3hotels.com

Directory: /tmp/claude-0/-home-claude/29929374-0662-51a6-913a-60a86d980299/scratchpad/hp
No web access is needed. Write each page by hand: no shared template script, so every page reads as specific to its hotel.

1. Read RULES.md and follow every rule strictly:
   - Only facts from the data. Never invent amenities, transport lines, views, history or awards.
   - No first-person stays.
   - None of the banned words, no em dashes, no exclamation marks.
   - Spanish in natural Spain Spanish with tú.
   - 550 to 850 words per language, sections in the given order, 4 to 5 FAQ items.
2. Read your input file, in/batchK.json (K is given to you). It is an array of rows {slug, city, country, facts}.
3. For each row, save out/<slug>.json with this shape, as valid JSON with ensure_ascii=False:
   {"slug": "<slug>", "content": {"en": {"title","meta","verdict","sections":[{"h","p":[...]}],"faq":[{"q","a"}]}, "es": {...}}}
4. Figures and missing data:
   - Use the top-level score, reviews and nightly_eur fields. The reasons text may hold older numbers.
   - Always use the hotel's real name and real address, even if they contain a banned word. lint.py allows that.
   - Where data is missing, say it is not confirmed and what to check.
   - Prices are reference prices seen for a 2-night stay in November 2026 for 2 adults. Tell readers to check today's price.
5. Run python3 lint.py /tmp/claude-0/-home-claude/29929374-0662-51a6-913a-60a86d980299/scratchpad/hp and fix any of your files it flags.
6. Reply only with "batch K: N pages, lint clean", or name the slugs you could not finish.

Housekeeping:
- Keep any helper scripts of your own in hp/tmp-bK, never directly in the hp folder.
- Write each out/ file in one go: write it to a temp path, then move it into out/.
- Only report lint problems found in your own files.
