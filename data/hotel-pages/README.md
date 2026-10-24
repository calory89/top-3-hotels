# Hotel pages (top3_seo_pages content)

One file per hotel: `{"slug", "content": {"en": {...}, "es": {...}}}`.
Written in Claude sessions following tools/hotel-pages/PROMPT.md and RULES.md, checked with lint.py.
Published to Supabase gmdalfsvtfhzepyrdmjj table top3_seo_pages (status published, model claude-session)
through a job in calory89/claude-ops (jobs/top3_publish.py). The /hotel/<slug> and /es/hotel/<slug>
pages read the table live, so no site redeploy is needed.
