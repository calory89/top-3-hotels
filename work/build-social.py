#!/usr/bin/env python3
"""Social-proof pill (Happy Low Cost, 420K Facebook followers) on the homepage hero. Idempotent."""
import re
from pathlib import Path

H = Path(__file__).resolve().parent.parent / "src/generated/home.html"
FB = "https://www.facebook.com/happylowcostofficialpage"
CSS = """<style id="t3-social-css">.t3-social{display:inline-flex;align-items:center;gap:10px;margin:0 0 16px;padding:5px 14px 5px 6px;border-radius:999px;background:rgba(255,255,255,.92);color:#16202e!important;font:500 13px/1.25 Inter,system-ui,sans-serif;text-decoration:none!important;box-shadow:0 6px 24px rgba(0,0,0,.18);max-width:100%}
.t3-social:hover{background:#fff}.t3-social .av{display:inline-flex;flex:none}.t3-social .av img{width:28px;height:28px;border-radius:50%;border:2px solid #fff;object-fit:cover;margin-left:-9px;background:#ddd}.t3-social .av img:first-child{margin-left:0}
.t3-social b{font-weight:700}.t3-social .fb{color:#1877f2;font-weight:600;white-space:nowrap}@media(max-width:520px){.t3-social{font-size:12px;gap:8px}.t3-social .av img{width:24px;height:24px}.t3-social .hide-xs,.t3-social .pre,.t3-social .av img:nth-child(4){display:none}.t3-social{white-space:nowrap}}</style>"""
PILL = (f'<a class="t3-social" id="t3-social" href="{FB}" target="_blank" rel="noopener" data-t="social_fb">'
        '<span class="av" aria-hidden="true"><img src="/social/hlc-logo.webp" alt="" width="28" height="28">'
        '<img src="/social/hlc-1.webp" alt="" width="28" height="28" loading="lazy"><img src="/social/hlc-2.webp" alt="" width="28" height="28" loading="lazy">'
        '<img src="/social/hlc-3.webp" alt="" width="28" height="28" loading="lazy"></span>'
        '<span><span class="pre">From the team behind </span><b>Happy Low Cost</b>&nbsp;· <b>420K+</b> <span class="hide-xs">followers </span>on <span class="fb">Facebook</span></span></a>')

s = H.read_text()
s = re.sub(r'<style id="t3-social-css">.*?</style>', "", s, flags=re.S)
s = re.sub(r'<a class="t3-social" id="t3-social".*?</a></span></a>|<a class="t3-social" id="t3-social".*?Facebook</span></span></a>', "", s, flags=re.S)
anchor = '<div class="eyebrow">1 CITY · 3 HOTELS · DONE</div>'
assert anchor in s, "hero eyebrow not found"
s = s.replace(anchor, PILL + anchor, 1)
s = s.replace("</head>", CSS + "</head>", 1)
H.write_text(s)
print("social pill ok", s.count('id="t3-social"'))
