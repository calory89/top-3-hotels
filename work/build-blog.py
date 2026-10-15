#!/usr/bin/env python3
"""Long-form guides for /guides. Written by hand; prices checked on Booking.com
on 15 Oct 2026 for 10-12 Nov 2026 (Tue-Thu), 2 adults, 1 room.
Output: src/generated/blog.json  (links to Booking are {{bk:URL}} tokens, wrapped
with the CJ affiliate link at render time)."""
import json, os, re, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src/generated/blog.json")
CHECKED = "15 October 2026"
DATES = "10–12 November 2026 (Tuesday to Thursday), two adults, one room"


def e(s):
    return html.escape(s, quote=True)


def bk(path):
    return "{{bk:https://www.booking.com/hotel/" + path + ".html}}"


def eur(n):
    return f"€{round(n):,}"


CAT = {"budget": ("Budget", "€"), "value": ("Best Value", "★"), "lux": ("Luxury", "♛")}


def pick(cat, name, city_slug, bpath, facts, paras, catch, price):
    label, ico = CAT[cat]
    p = "".join(f"<p>{x}</p>" for x in paras)
    return f"""<article class="pick pick-{cat}">
<div class="pick-h"><span class="chip">{ico} {label}</span><h3>{e(name)}</h3></div>
<ul class="facts">{''.join(f'<li>{x}</li>' for x in facts)}<li><b>{eur(price)}</b> a night<small> · {e(DATES.split(' (')[0])}</small></li></ul>
{p}
<p class="catch"><b>The catch:</b> {catch}</p>
<p class="ctas"><a class="btn" rel="sponsored nofollow" target="_blank" href="{bk(bpath)}" data-t="guide_booking" data-cat="{cat}">See prices on Booking.com</a> <a class="btn ghost" href="/{city_slug}">All three picks in one page →</a></p>
</article>"""


def method_box():
    return f"""<aside class="method"><b>How we pick.</b> For every city we compare well-reviewed hotels on the same dates and keep three:
the cheapest good private room (own bathroom, solid reviews, no dorms), the best reviews at a normal price, and the best-reviewed five-star
(or a four-star scoring 8.5+ when no five-star qualifies). Prices below were checked on Booking.com on {CHECKED} for {DATES}.
They will be different for your dates. <a href="/how-we-choose">Full method</a>.</aside>"""


POSTS = []

# ───────────────────────────── ODENSE ─────────────────────────────
POSTS.append(dict(
    slug="where-to-stay-in-odense",
    city="odense",
    title="Where to stay in Odense (2026): 3 hotels and the best area",
    description="Odense is small, so the hotel matters more than the neighbourhood. Our three picks for 2026 (budget, best value and upscale) with real prices, plus which part of town suits your trip.",
    h1="Where to stay in Odense",
    dek="Three hotels, one for each budget, and the only area questions that actually matter in a city you can cross on foot in twenty minutes.",
    tags=["Denmark", "City guide"],
    body=f"""
<p>Odense is Denmark's third-largest city, but the centre is compact: from the station to H.C. Andersen's House is a ten-minute walk,
and the whole old town fits inside a loop you can do before lunch. That changes how you should choose a hotel. You don't need to
agonise over neighbourhoods the way you would in Copenhagen or Hamburg. The real questions are simpler:</p>
<ul>
<li><b>Are you arriving by car?</b> Then free parking is worth more than being two streets closer to the cathedral.</li>
<li><b>Are you here for H.C. Andersen and the old town?</b> Then stay within walking distance of the centre and leave the car at home.</li>
<li><b>Is it a concert, a conference or a match?</b> Then check where the event is first. Odense is easy to get around, but not at 11 pm in the rain.</li>
</ul>
<p>With that in mind, here are the three hotels we would book in Odense right now.</p>
{method_box()}
<h2>The three hotels we'd book</h2>
{pick("lux", "Hotel Odeon", "odense", "dk/odeon",
      ["4-star (no five-star hotel in Odense met our bar)", "8.5/10 from 2,756 guest reviews", "About 500 m from the town hall"],
      ["Hotel Odeon sits right next to ODEON, the city's concert and conference house, between the railway station and H.C. Andersen's House. "
       "If you are coming for a show, a congress or simply want to walk everywhere, it's hard to beat the location.",
       "Odense has no five-star hotel that passes our review threshold, so our 'luxury' pick here is the best-reviewed upscale four-star. "
       "Nearly 2,800 reviews averaging 8.5 is a strong, stable signal: you know what you are getting."],
      "it's a big, modern city hotel rather than a characterful boutique. If you want small and personal, look at our Best Value pick.",
      222)}
{pick("value", "Villa A Hotel", "odense", "dk/ansgarhus-motel",
      ["3-star", "8.6/10 from 668 guest reviews", "About 800 m south-west of the town hall", "Free parking"],
      ["Villa A is a small hotel on a quiet residential street, around a ten-to-fifteen-minute walk from the centre. "
       "It has the best guest score of every hotel we compared in Odense, at a price close to the city average.",
       "That combination (top reviews, normal price, free parking, walkable) is exactly what 'best value' means to us. "
       "It works for couples, for a weekend without the car, and for business trips where you don't need a conference floor."],
      "it's small and simple: no restaurant, no spa. Book early for weekends.",
      137)}
{pick("budget", "Nice Nest Boutique Hotel", "odense", "dk/nice-nest",
      ["8.4/10 from 109 guest reviews", "About 1.6 km east of the town hall", "Free parking, hot tub, garden"],
      ["Nice Nest is the cheapest well-reviewed private room we found in Odense: every room has its own bathroom, and there's free parking on site. "
       "It's about twenty minutes on foot from the centre, or a few minutes by car or bus.",
       "If you are driving in from Jutland or Zealand and want a clean, calm base without paying city-centre prices, this is the one."],
      "it has far fewer reviews than the other two, so there's less certainty, and it isn't in the old town. Fine with a car, less ideal without one.",
      98)}
<h2>Which part of Odense should you stay in?</h2>
<h3>The old town and the H.C. Andersen Quarter</h3>
<p>Cobbled lanes, half-timbered houses, the cathedral of St Canute and the new H.C. Andersen's House museum. This is where most visitors spend their time,
and the best area for a first trip without a car. Hotels here are few and fill up fast on summer weekends and during the Christmas market season.</p>
<h3>Around the station and Kongens Have</h3>
<p>The most practical area if you arrive by train: Odense sits on the main line between Copenhagen and Jutland, and the station is a short walk from
the centre. Hotel Odeon and several chain hotels are here. The King's Garden park is right in front of the station.</p>
<h3>Outside the centre, with parking</h3>
<p>Along the ring roads and towards the motorway you'll find hotels with free parking and lower prices, including our budget pick.
Good for drivers, families and anyone combining Odense with Egeskov Castle or a drive around Funen.</p>
<h2>Getting there</h2>
<ul>
<li><b>By train:</b> direct trains from Copenhagen Central take a little over an hour and a quarter; there are also direct trains from Copenhagen Airport.</li>
<li><b>By plane:</b> Billund Airport is about an hour away by car. Copenhagen Airport is the bigger hub, with a direct train.</li>
<li><b>In town:</b> walk. For longer hops, the Odense light rail runs north–south through the city.</li>
</ul>
<h2>When prices go up</h2>
<p>Odense is mostly a business and short-break city, so prices move with events: big conferences, concerts, the summer holidays and December,
when the Christmas markets bring a lot of weekend visitors. A mid-week stay in November is about as cheap as Odense gets.
Our prices above are from exactly that kind of week, so expect more on a summer Saturday.</p>
<h2>Coming soon: the film</h2>
<p>We're planning to film our Odense picks this autumn. When the video is ready, it will be on this page and on the <a href="/odense">Odense hotels page</a>.</p>
""",
))

# ───────────────────────────── HAMBURG ─────────────────────────────
POSTS.append(dict(
    slug="where-to-stay-in-hamburg",
    city="hamburg",
    title="Where to stay in Hamburg (2026): 3 hotels and the right area for you",
    description="Hamburg is big and every area feels different. Our three hotel picks for 2026 (budget, best value and luxury) with real prices, and a no-nonsense guide to St. Pauli, St. Georg, HafenCity and the Alster.",
    h1="Where to stay in Hamburg",
    dek="A €60 room by the station, a €130 room in the Schanze and a €600 grand hotel on the Alster. Here's who each one is for, and which area fits your trip.",
    tags=["Germany", "City guide"],
    body=f"""
<p>Hamburg is not a city you see in one walk. The old merchant centre around the Rathaus, the port and the Elbphilharmonie, the Reeperbahn,
the cafés of the Schanze and the lakes of the Alster are all different places, and where you sleep decides what your evenings feel like.
So in Hamburg we'd pick the area first and the hotel second. The good news: the S-Bahn and U-Bahn are fast, and almost everything below is
within 20 minutes of everything else.</p>
{method_box()}
<h2>The three hotels we'd book</h2>
{pick("lux", "Fairmont Hotel Vier Jahreszeiten", "hamburg", "de/raffleshotelvierjahreszeiten",
      ["5-star", "9.5/10 from 1,299 guest reviews", "On the Binnenalster, about 600 m from the Rathaus"],
      ["The Vier Jahreszeiten has been Hamburg's grand hotel for more than a century, and it sits on the best address in town: the Neuer Jungfernstieg,"
       " looking straight over the Binnenalster. Shopping streets on one side, the lake on the other, the Rathaus five minutes away.",
       "A 9.5 average across almost 1,300 reviews is remarkable for a hotel this size. This is the one for an anniversary, a proposal or a 'once a year' trip."],
      "the price. Mid-week in November it was around €600 a night; weekends and December cost more.",
      608)}
{pick("value", "Superbude Hamburg St. Pauli", "hamburg", "de/superbude-hostel-st-pauli",
      ["8.9/10 from 1,523 guest reviews", "Edge of the Schanzenviertel, about 2.5 km from the Rathaus", "Pets allowed"],
      ["Superbude is playful, design-led and very Hamburg: recycled furniture, a busy lobby bar, and rooms that are small but clever. "
       "It sits on the edge of the Schanze, so you have the city's best cafés and bars on your doorstep and St. Pauli a short walk away.",
       "Guests rate it higher than most hotels that cost twice as much. That's why it is our best value pick."],
      "it's a hotel-hostel hybrid with a young, social crowd. Make sure you book a private room with its own bathroom, and don't expect silence on a Saturday.",
      132)}
{pick("budget", "CAB20", "hamburg", "de/cab20",
      ["8.5/10 from 12,776 guest reviews", "St. Georg, about an 8-minute walk from the Hauptbahnhof", "Bar, terrace, 24-hour reception"],
      ["CAB20 is about as cheap as a good private room gets in Hamburg. More than 12,000 reviews averaging 8.5 means this isn't luck: "
       "rooms are compact but clean, the location by the main station is perfect if you arrive by train, and the Alster is a ten-minute walk away.",
       "If you'll only sleep in the room and spend the day out, this is the smart choice."],
      "rooms are small (the name is a hint), and the streets right behind the station are lively and a bit scruffy late at night.",
      60)}
<h2>Which area of Hamburg is right for you?</h2>
<h3>Altstadt, Neustadt and the Binnenalster: first visit, shopping</h3>
<p>The Rathaus, the Jungfernstieg, the shopping streets and the lake. Central, elegant and easy, and quiet at night. Our luxury pick is here.</p>
<h3>HafenCity and the Speicherstadt: architecture and the Elbphilharmonie</h3>
<p>Red-brick warehouses on the canals (a UNESCO World Heritage site), Miniatur Wunderland and the Elbphilharmonie. Modern hotels, great for a concert trip; a bit empty after dark outside the main squares.</p>
<h3>St. Pauli and the Reeperbahn: nightlife</h3>
<p>Bars, clubs, music venues and the harbour at Landungsbrücken. Go early on a Sunday for the Fischmarkt. Brilliant if you want to go out, loud if you want to sleep.</p>
<h3>Sternschanze: cafés, food and a local feel</h3>
<p>Independent shops, brunch spots and bars that are busy every night. A good compromise: lively, but more 'neighbourhood' than the Reeperbahn. Our best value pick is on its edge.</p>
<h3>St. Georg: by the station and the Außenalster</h3>
<p>The most practical base if you come by train. Lange Reihe is one of the city's nicest streets for dinner, and the big lake is minutes away. The streets right next to the station are rougher; a few blocks makes a big difference.</p>
<h3>Altona and Ottensen: calmer and local</h3>
<p>Further west, with its own station, the Elbe beaches nearby and lots of restaurants. Good for longer stays and repeat visitors.</p>
<h2>Getting there and around</h2>
<ul>
<li><b>From the airport:</b> the S-Bahn runs from the terminals to the Hauptbahnhof in about 25 minutes.</li>
<li><b>By train:</b> the Hauptbahnhof is one of Germany's busiest stations, with direct trains from Berlin, Copenhagen, Amsterdam and most big German cities.</li>
<li><b>Around town:</b> S-Bahn, U-Bahn and the harbour ferries, which are part of the normal public-transport network. The ferry from Landungsbrücken is one of the cheapest harbour tours anywhere.</li>
</ul>
<h2>When prices go up</h2>
<p>Hamburg hotel prices jump during big trade fairs, the Harbour Birthday in May, major concerts and the Christmas markets from late November.
A quiet mid-week in November or January is when even the grand hotels come down. If your dates are flexible, move them by a few days and compare.</p>
<p>We're planning to film our Hamburg picks this autumn. The video will go on this page and on the <a href="/hamburg">Hamburg hotels page</a>.</p>
""",
))

# ───────────────────────────── COPENHAGEN ─────────────────────────────
POSTS.append(dict(
    slug="where-to-stay-in-copenhagen",
    city="copenhagen",
    title="Where to stay in Copenhagen (2026): 3 hotels and the best neighbourhoods",
    description="Copenhagen is expensive, so the right hotel saves real money. Our three picks for 2026 (budget, best value and luxury) with real prices, and which neighbourhood suits you: Indre By, Christianshavn, Vesterbro or Nørrebro.",
    h1="Where to stay in Copenhagen",
    dek="One of Europe's most expensive hotel cities. Here's where €100, €200 and €300 a night get you the most.",
    tags=["Denmark", "City guide"],
    body=f"""
<p>Copenhagen is small, flat and made for walking and cycling, but it is not cheap: a perfectly normal hotel can easily cost €200 a night.
That's why picking well matters more here than almost anywhere else in Europe. Get it right and you can be ten minutes from Nyhavn for
around €100. Get it wrong and you pay luxury prices for a small room by a ring road.</p>
{method_box()}
<h2>The three hotels we'd book</h2>
{pick("lux", "1 Hotel Copenhagen", "copenhagen", "dk/1-hotel-copenhagen",
      ["5-star", "9.1/10 from 702 guest reviews", "Latin Quarter, about 550 m from the City Hall Square"],
      ["1 Hotel Copenhagen is in the old Latin Quarter, a few steps from the Round Tower and the main pedestrian street. "
       "The brand is built around nature and sustainability: lots of wood and plants, and a calm, Scandinavian feel rather than gold and marble.",
       "It has the best review score among the five-star hotels we compared, in the most walkable spot in the city."],
      "around €300 a night mid-week in November, and more in summer. Copenhagen luxury is never cheap.",
      301)}
{pick("value", "Kanalhuset", "copenhagen", "dk/kanalhuset",
      ["9.4/10 from 869 guest reviews", "On the canal in Christianshavn", "Restaurant on site"],
      ["Kanalhuset is a small hotel right on one of Christianshavn's canals: houseboats outside the window, cobbles and cafés all around, "
       "and the metro station a short walk away (it runs straight to the airport).",
       "It has the highest guest score of the 40 Copenhagen hotels we compared, at a price only a little above the city's middle. "
       "For a couple's weekend, it's the one we'd book."],
      "it's small, so it sells out early, and the rooms vary. Read the room descriptions before you book.",
      207)}
{pick("budget", "Wakeup Copenhagen Borgergade", "copenhagen", "dk/wakeup-copenhagen-borgergade",
      ["8.0/10 from 16,572 guest reviews", "Between Kongens Have and Nyhavn", "24-hour reception, bar"],
      ["Wakeup Borgergade is the cheapest good private room in central Copenhagen. Rooms are compact and simple, but with over 16,000 reviews "
       "you know exactly what you're getting, and the location is excellent: Nyhavn, Rosenborg Castle and Kongens Nytorv are all on foot.",
       "If you plan to spend your money on food, Tivoli or a canal tour rather than on the room, start here."],
      "small rooms and no frills. An 8.0 average is 'very good', not 'wow'. That's the trade-off for this price in this city.",
      101)}
<h2>Which neighbourhood?</h2>
<h3>Indre By (the old centre): first visit</h3>
<p>Strøget, the Latin Quarter, Nyhavn, the palaces and the main sights. Everything is walkable. Expensive, busy in summer, and the best choice for a short first trip.</p>
<h3>Christianshavn: canals and character</h3>
<p>Canals, houseboats, the Church of Our Saviour and Christiania. Calm, beautiful and one metro stop from the centre. Our best value pick is here.</p>
<h3>Vesterbro: by Central Station, food and bars</h3>
<p>The Meatpacking District (Kødbyen), Istedgade and lots of good, younger restaurants. Practical if you arrive by train. Prices tend to be a little lower than in the old centre.</p>
<h3>Nørrebro and Østerbro: local life</h3>
<p>Nørrebro is diverse, lively and full of small places to eat; Østerbro is green, residential and family-friendly. Both are a short bike ride from the centre.</p>
<h3>Ørestad and near the airport: cheaper beds</h3>
<p>Modern hotels by the metro line, often much cheaper. Fine for a short stopover or a conference at Bella Center, less charming for a city break.</p>
<h2>Getting there and around</h2>
<ul>
<li><b>From the airport:</b> the metro runs to Kongens Nytorv and Christianshavn in roughly 15 minutes; trains run to Central Station in about the same.</li>
<li><b>Around town:</b> walk, or rent a bike. Copenhagen is one of the easiest cities in the world to cycle in.</li>
</ul>
<h2>Saving money in Copenhagen</h2>
<ul>
<li>Check whether breakfast is included. In Denmark it often isn't, and it can add a lot per person.</li>
<li>Sunday to Thursday is usually cheaper than Friday and Saturday, except during big conferences.</li>
<li>Summer and the weeks before Christmas (Tivoli's Christmas season) are the most expensive times. November and January–March are the cheapest.</li>
</ul>
""",
))

# ───────────────────────────── 5-STAR EUROPE ─────────────────────────────
FIVE = [
    ("Grande Real Santa Eulália Resort & Hotel Spa", "Albufeira", "Portugal", "albufeira-portugal", "pt/hotelsrealsantaeulalia", 8.5, 4041, 91.8,
     "A beachfront resort on the Algarve with indoor and outdoor pools and a spa. November is low season, which is exactly why it's this cheap."),
    ("Hotel Residence Promenade", "Burgas", "Bulgaria", "burgas-bulgaria", "bg/promenade", 9.5, 1005, 99.3,
     "On the Black Sea seafront in central Burgas, with one of the highest scores on this list."),
    ("NH Gran Hotel Casino de Extremadura", "Badajoz", "Spain", "badajoz-spain", "es/nhgranhotelcasinodeextremadura", 9.2, 2451, 103.5,
     "A five-star with its own casino, close to the Portuguese border. A great stop on a road trip between Madrid and Lisbon."),
    ("Old Royal Post Boutique Hotel", "Prague", "Czechia", "prague", "cz/old-royal-post-apartments", 9.6, 2457, 103.7,
     "In the Lesser Quarter (Malá Strana), below the castle and a few minutes from the Charles Bridge. The best location on this list."),
    ("The Bridge Wrocław – MGallery", "Wrocław", "Poland", "wroclaw", "pl/the-bridge-wroclaw-mgallery-by-sofitel", 9.4, 2927, 107.0,
     "On Cathedral Island, the oldest part of Wrocław, with a spa and sauna. Five-star polish at a three-star price."),
    ("Radisson Blu Hotel & Residences", "Zakopane", "Poland", "zakopane-poland", "pl/radisson-blu-residence-zakopane", 8.8, 6434, 110.0,
     "A mountain resort in the Tatras with an indoor pool and spa. Over 6,000 reviews, and very family-friendly."),
    ("Podewils Old Town", "Gdańsk", "Poland", "gdansk", "pl/gdansk_podewils", 9.2, 552, 115.9,
     "A small, classic hotel on the river, facing Gdańsk's old town. Fewer reviews than most here, but consistently excellent."),
    ("Promenade Hotel Liepāja", "Liepāja", "Latvia", "liepaja-latvia", "lv/promenade", 9.2, 2167, 117.0,
     "On the harbour canal in Latvia's coastal music city. Free parking and a spa."),
    ("Real Marina Hotel & Spa", "Olhão", "Portugal", "olhao-portugal", "pt/real-marina-spa", 8.7, 2713, 119.3,
     "On the Ria Formosa lagoon in the eastern Algarve, with indoor and outdoor pools. A quieter, more local alternative to Albufeira."),
    ("Montebelo Viseu Congress Hotel & Spa", "Viseu", "Portugal", "viseu-portugal", "pt/montebelo-e-spa", 9.1, 973, 121.0,
     "A spa hotel with pools in the heart of the Dão wine region. Pair it with a few wineries."),
    ("Hotel Mepas", "Mostar", "Bosnia and Herzegovina", "mostar-bosniaandherzegovina", "ba/mepas-mostar", 9.2, 2115, 122.1,
     "A modern five-star with an indoor pool and spa, a short drive from the famous Old Bridge."),
    ("Grand Hotel Açores Atlântico", "Ponta Delgada", "Portugal", "ponta-delgada-portugal", "pt/acores-atlantico", 9.2, 865, 123.0,
     "On the seafront avenue of São Miguel's main town, with an indoor pool. The base for crater lakes and hot springs."),
    ("Prezident Luxury Hotel", "Novi Sad", "Serbia", "novi-sad-serbia", "rs/prezident", 9.3, 869, 126.5,
     "A spa hotel with indoor and outdoor pools in Serbia's second city."),
    ("10GR Boutique Hotel & Wine Bar", "Rhodes", "Greece", "rhodes-greece", "gr/10gr", 9.5, 706, 133.5,
     "An adults-only boutique hotel inside the medieval Old Town of Rhodes, with its own wine bar."),
    ("Palacio de Avilés", "Avilés", "Spain", "aviles-spain", "es/palacio-de-aviles-by-melia", 9.2, 1515, 135.0,
     "A historic palace on the main square of Avilés, on Spain's green north coast."),
    ("Áurea Convento Capuchinos", "Segovia", "Spain", "segovia-spain", "es/aureaconventocapuchinosbyeurostarshotelcompany", 9.1, 2532, 143.5,
     "A converted convent with a spa, walking distance from the Roman aqueduct. Easy day trip from Madrid."),
    ("Radisson Collection Hotel", "Tallinn", "Estonia", "tallinn", "ee/radisson-sas-tallinn", 9.4, 6055, 146.0,
     "A tower hotel with views over the old town, a pool and a spa. Over 6,000 reviews averaging 9.4."),
    ("InterContinental Warszawa", "Warsaw", "Poland", "warsaw", "pl/intercontinentalwarsaw", 9.1, 10072, 146.7,
     "A big-city five-star with a high-floor pool and more than 10,000 reviews. The cheapest capital-city luxury on this list."),
    ("Eurostars Hotel de la Reconquista", "Oviedo", "Spain", "oviedo-spain", "es/eurostars-hotel-de-la-reconquista", 9.1, 1547, 150.0,
     "Oviedo's landmark hotel in a historic building in the centre."),
    ("Hotel Ilunion Mérida Palace", "Mérida", "Spain", "merida-spain", "es/meliameridaboutiquehotel", 9.0, 6151, 153.0,
     "On Mérida's Plaza de España, with a rooftop pool, a short walk from the Roman theatre."),
]


def five_body(slugmap):
    rows = "".join(
        f"<tr><td>{i+1}</td><td><a rel=\"sponsored nofollow\" target=\"_blank\" href=\"{bk(p)}\" data-t=\"guide_booking\" data-cat=\"lux\">{e(n)}</a></td>"
        f"<td><a href=\"/{slugmap.get(s, s)}\">{e(c)}</a>, {e(k)}</td><td>{sc}/10 <small>({cnt:,})</small></td><td><b>{eur(pr)}</b></td></tr>"
        for i, (n, c, k, s, p, sc, cnt, pr, _) in enumerate(FIVE))
    notes = "".join(
        f"<li><b>{e(n)}, {e(c)} ({eur(pr)}).</b> {note}</li>" for (n, c, k, s, p, sc, cnt, pr, note) in FIVE)
    return f"""
<p>In Paris or London, the five-star hotels we recommend cost well over €700 a night. In the places below, a real five-star hotel,
officially rated and loved by guests, costs less than a standard room in central Copenhagen.</p>
<p>We took every European five-star hotel in our database, kept only those with an <b>official five-star rating</b> and a <b>guest score of 8.5 or higher</b>,
and checked the price for the same dates on Booking.com: {DATES}, checked on {CHECKED}. Then we sorted by price.</p>
<aside class="method"><b>Read this first.</b> Hotel prices change every day. These are real prices for one specific week in low season, not a promise.
Use the list to find places where luxury is cheap, then check your own dates. Prices are per night (the two-night total divided by two) as shown on Booking.com, and may exclude local tourist taxes.</aside>
<h2>The list</h2>
<div class="tablewrap"><table><thead><tr><th>#</th><th>Hotel</th><th>Where</th><th>Guests</th><th>Per night</th></tr></thead><tbody>{rows}</tbody></table></div>
<h2>What makes each one worth it</h2>
<ol class="notes">{notes}</ol>
<h2>The pattern: where luxury is cheap in Europe</h2>
<ul>
<li><b>Second cities, not capitals.</b> Wrocław, Gdańsk, Oviedo, Mérida, Viseu, Novi Sad: excellent hotels built for business and weddings, with far less tourist demand than the big names.</li>
<li><b>Beach resorts out of season.</b> The Algarve, the Black Sea and Rhodes in November cost a fraction of their August prices, and the weather is often still good for walking.</li>
<li><b>Poland, Portugal and inland Spain.</b> Three countries make up more than half of this list.</li>
<li><b>The two great exceptions: Prague and Warsaw.</b> Capital-city five-stars, in great locations, for under €150.</li>
</ul>
<h2>How to find cheap luxury yourself</h2>
<ol>
<li><b>Stay mid-week.</b> Business hotels drop on weekends; leisure hotels drop Sunday to Thursday. Check both.</li>
<li><b>Look one city over.</b> Segovia instead of Madrid, Olhão instead of Faro, Wrocław instead of Kraków.</li>
<li><b>Ignore the star rating on its own.</b> Plenty of 'five-star' hotels score 7.5. Our rule: official five stars <i>and</i> 8.5+ from guests.</li>
<li><b>Count the extras.</b> Breakfast, parking and city tax can add €30–€60 a night. Compare the total, not the headline.</li>
</ol>
<p>Every city on this list has its own page with our three picks (budget, best value and luxury), so you can compare the five-star
with cheaper options before you book. Start with <a href="/prague">Prague</a>, <a href="/wroclaw">Wrocław</a> or <a href="/albufeira-portugal">Albufeira</a>.</p>
"""


POSTS.append(dict(
    slug="cheapest-5-star-hotels-in-europe",
    city=None,
    title="The 20 cheapest 5-star hotels in Europe (prices checked October 2026)",
    description="Real five-star hotels rated 8.5+ by guests, from about €92 a night. Every price checked on Booking.com for the same mid-week dates. Prague, the Algarve, Poland and more.",
    h1="The 20 cheapest five-star hotels in Europe",
    dek="Officially five stars, rated 8.5+ by guests, from about €92 a night. Every price checked for the same dates.",
    tags=["Europe", "Data"],
    body="__FIVE__",
))

# ───────────────────────────── HOW TO CHOOSE ─────────────────────────────
POSTS.append(dict(
    slug="how-to-choose-a-hotel",
    city=None,
    title="How to choose a hotel in 5 minutes (without reading 500 listings)",
    description="A simple, repeatable way to pick a hotel fast: decide your budget level, pick the area, read reviews the right way and compare the real total price. The same method we use for every city on Top3Hotels.",
    h1="How to choose a hotel in five minutes",
    dek="The booking sites show you 500 options. You need one. Here's the method we use for every city.",
    tags=["Tips", "Method"],
    body="""
<p>Most people spend more time choosing a hotel than choosing the city. You open a booking site, see hundreds of options, sort by price, then by
rating, open twenty tabs, and an hour later you book the one you saw first. The problem isn't a lack of choice. It's too much of it.</p>
<p>This is the five-minute method we use to pick three hotels in every city on Top3Hotels. It works just as well for your own trips.</p>
<h2>1. Decide your level before you look</h2>
<p>Before you see a single photo, decide which of three trips this is:</p>
<ul>
<li><b>Budget:</b> you just need a clean private room with its own bathroom in a safe, practical spot. You'll be out all day.</li>
<li><b>Best value:</b> you want a place you'll actually enjoy, with great reviews, at a normal price for the city.</li>
<li><b>Luxury:</b> the hotel is part of the trip. An anniversary, a treat, a 'once a year'.</li>
</ul>
<p>This one decision removes about 80% of the listings. It's also why we show exactly one hotel at each level, not a long list.</p>
<h2>2. Pick the area, then the hotel</h2>
<p>A great hotel in the wrong place ruins a city break. Find the one or two neighbourhoods that match your trip (first visit, nightlife,
food, quiet, near the station), then only look at hotels there. In small cities (Odense, Bruges, Salzburg) this barely matters;
in big ones (London, Paris, Hamburg) it matters more than anything else.</p>
<h2>3. Read the score and the number of reviews together</h2>
<p>A 9.6 from 12 reviews tells you very little. An 8.6 from 2,000 reviews tells you a lot. Our rule of thumb:</p>
<ul>
<li>Under 100 reviews: treat the score as a hint, not a fact.</li>
<li>Several hundred reviews and 8.5+: you can trust it.</li>
<li>Thousands of reviews and 8.0+: a very safe bet, even if it isn't exciting.</li>
</ul>
<h2>4. Read three bad reviews, not thirty good ones</h2>
<p>Sort by the lowest scores and read the three most recent. You're looking for patterns that would bother <i>you</i>: noise, small rooms,
a broken lift, a building site next door. A complaint about the breakfast doesn't matter if you never eat breakfast.</p>
<h2>5. Compare the real total</h2>
<p>The headline price is rarely what you pay. Add breakfast, parking and city tax, and check the cancellation terms. A room that's €15 cheaper
but non-refundable isn't always the better deal.</p>
<h2>6. Book, and stop looking</h2>
<p>Once a hotel passes all five steps, book it. Prices on good hotels in good areas tend to go up, not down, as the dates get closer.</p>
<h2>Or skip the five minutes</h2>
<p>That's exactly what Top3Hotels does for you: in every city we compare the well-reviewed hotels on the same dates and keep three, the best
budget room, the best value and the best luxury hotel. <a href="/destinations">Pick a city</a> and you'll see them in one screen.
Read the full <a href="/how-we-choose">method</a>, or see which cities have the <a href="/guides/cheapest-5-star-hotels-in-europe">cheapest five-star hotels in Europe</a>.</p>
""",
))


def main():
    seo = json.load(open(os.path.join(ROOT, "src/generated/seo-data.json")))["cities"]
    ids = {c["id"]: c["slug"] for c in seo}
    slugs = {c["slug"] for c in seo}
    for p in POSTS:
        if p["body"] == "__FIVE__":
            p["body"] = five_body(ids)
        # resolve any /<id> links to /<slug>
        p["body"] = re.sub(r'href="/([a-z0-9-]+)"', lambda m: f'href="/{ids.get(m.group(1), m.group(1))}"', p["body"])
        for m in re.finditer(r'href="/([a-z0-9-]+)"', p["body"]):
            s = m.group(1)
            if s not in slugs and s not in ("how-we-choose", "destinations", "guides"):
                raise SystemExit(f"bad internal link /{s} in {p['slug']}")
        p["date"] = "2026-10-15"
        p["updated"] = "2026-10-15"
        p["author"] = "Carlos de Ory"
        words = len(re.sub(r"<[^>]+>", " ", p["body"]).split())
        p["words"] = words
        p["mins"] = max(3, round(words / 220))
    json.dump(POSTS, open(OUT, "w"), ensure_ascii=False, indent=0)
    for p in POSTS:
        print(p["slug"], p["words"], "words")


main()
