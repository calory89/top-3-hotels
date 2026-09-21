from pathlib import Path
import re
ROOT=Path(__file__).resolve().parent
def enhance(s):
    if 'premium-home-2026-09-21' in s:return s
    s=s.replace('</style>',(ROOT/'premium-home.css').read_text()+'\n</style>',1)
    s=s.replace('<div class="eyebrow">THE HOTEL SHORTLIST</div>','<div class="eyebrow">A SHORTLIST. NOT AN ENDLESS LIST.</div>')
    s=s.replace('Compare the essentials. Choose your stay. Book on Booking.com.','Three considered stays for your next trip. Budget, Best Value or Luxury.')
    guest=re.search(r'<details class="trip-options">.*?</details>',s,re.S).group()
    s=s.replace(guest,'',1)
    marker='</div></div>\n<div id="date-error"'
    assert marker in s
    s=s.replace(marker,'</div>'+guest+'</div>\n<div id="date-error"',1)
    s=re.sub(r'<p class="snapshot-badge">.*?</p>','<p class="snapshot-badge"><strong>1,283 destinations. Three real hotels in each.</strong><span class="trust-item">Sources included</span><span class="trust-item">No account needed</span><span>Reference rates · Confirm your dates</span></p>',s,count=1)
    s=s.replace('Budget, balance or a little luxury.','Three ways to stay. One easy comparison.')
    map_link=re.search(r'<a class="map-link".*?</a>',s).group()
    s=s.replace(map_link,'',1).replace('<div class="decision-actions">','<div class="decision-actions">'+map_link,1)
    s=s.replace('<div class="cards" id="cards">','<div class="mobile-overview"><p>Reference prices / night · Tap a stay for details</p><nav id="mobile-shortlist" aria-label="The three stays at a glance"></nav></div><div class="cards" id="cards">')
    overview='''const renderWithOverview=renderDecisionTools;
renderDecisionTools=function(){renderWithOverview();const city=HOTELS[currentCity];$('mobile-shortlist').innerHTML=city.hotels.map((h,i)=>`<a href="#hotel-${i}"><span>${escapeHTML(h.category)}</span><strong>${escapeHTML(h.name)}</strong><b>€${Math.round(h.offer.nightly).toLocaleString('en-US')}</b><small>${h.booking.score.toFixed(1)}/10 · reference rating</small></a>`).join('');};
'''
    s=s.replace("renderCity('rome',false);",overview+"\nrenderCity('rome',false);")
    s=s.replace("city.city+' · Your three stays'","city.city+' · The shortlist'")
    s=s.replace('<span>${h.tag}</span>','<span>${["Spend thoughtfully","The balanced pick",h.booking.stars===5?"Make it exceptional":"Upscale alternative"][i]}</span>')
    s=s.replace('<meta name="description" content="Less searching. Better stays. Explore three real hotels in your next city, with direct links to their official websites.">','<meta name="description" content="1 city. 3 hotels. Done. Compare Budget, Best Value and Luxury stays in 1,283 destinations, with sourced ratings and reference prices.">')
    s=s.replace('</head>','<link rel="canonical" href="https://www.top3hotels.com/"><meta name="theme-color" content="#f7f8fa"><meta name="top3hotels-design" content="premium-home-2026-09-21"></head>')
    return s
