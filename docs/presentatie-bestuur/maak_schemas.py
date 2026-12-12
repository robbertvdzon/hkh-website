#!/usr/bin/env python3
"""Tekent de drie schema's voor de bestuurspresentatie als SVG (2340x1000).
Omzetten naar PNG: zie render.sh."""
G = "#1F3B2E"      # donkergroen
LG = "#E3EEDF"     # lichtgroen
BR = "#B5651D"     # accent (nieuw)
GREY = "#5A6A5C"
W, H = 2340, 1000
FONT = "Helvetica Neue, Helvetica, Arial, sans-serif"

def text(x, y, s, size=44, weight="normal", fill=G, anchor="middle", style=""):
    return (f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" {style}>{s}</text>')

def rbox(x, y, w, h, fill="#fff", stroke=G, r=28, sw=5, extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'

def arrow(x1, y1, x2, y2, color=G, sw=9, both=False):
    m = 'marker-end="url(#ah-%s)"' % color[1:]
    if both:
        m += ' marker-start="url(#ahs-%s)"' % color[1:]
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" {m}/>'

def defs():
    out = "<defs>"
    for c in (G, BR):
        k = c[1:]
        out += (f'<marker id="ah-{k}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto">'
                f'<path d="M0,0 L10,5 L0,10 z" fill="{c}"/></marker>'
                f'<marker id="ahs-{k}" viewBox="0 0 10 10" refX="3" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto">'
                f'<path d="M10,0 L0,5 L10,10 z" fill="{c}"/></marker>')
    return out + "</defs>"

def g(cx, cy, scale, body):
    """icoon getekend in een vak van 100x100, gecentreerd op (cx, cy)"""
    return f'<g transform="translate({cx - 50*scale},{cy - 50*scale}) scale({scale})">{body}</g>'

def i_person(c=G):
    return (f'<circle cx="50" cy="24" r="17" fill="{c}"/>'
            f'<path d="M14,96 C14,62 30,48 50,48 C70,48 86,62 86,96 z" fill="{c}"/>')

def i_laptop(c=G):
    return (f'<rect x="16" y="20" width="68" height="46" rx="5" fill="#fff" stroke="{c}" stroke-width="6"/>'
            f'<path d="M4,76 H96 L90,86 H10 z" fill="{c}"/>')

def i_browser(c=G):
    return (f'<rect x="6" y="14" width="88" height="72" rx="8" fill="#fff" stroke="{c}" stroke-width="6"/>'
            f'<rect x="6" y="14" width="88" height="20" rx="8" fill="{c}"/>'
            f'<circle cx="18" cy="24" r="3.5" fill="#fff"/><circle cx="30" cy="24" r="3.5" fill="#fff"/>'
            f'<rect x="18" y="46" width="40" height="6" rx="3" fill="{c}"/>'
            f'<rect x="18" y="60" width="64" height="6" rx="3" fill="{c}" opacity=".45"/>'
            f'<rect x="18" y="72" width="52" height="6" rx="3" fill="{c}" opacity=".45"/>')

def i_db(c=G):
    return (f'<path d="M14,22 V78 C14,90 86,90 86,78 V22" fill="#fff" stroke="{c}" stroke-width="6"/>'
            f'<ellipse cx="50" cy="22" rx="36" ry="12" fill="#fff" stroke="{c}" stroke-width="6"/>'
            f'<path d="M14,41 C14,53 86,53 86,41 M14,60 C14,72 86,72 86,60" fill="none" stroke="{c}" stroke-width="6"/>')

def i_server(c=G):
    out = ""
    for y in (10, 38, 66):
        out += (f'<rect x="10" y="{y}" width="80" height="22" rx="5" fill="#fff" stroke="{c}" stroke-width="6"/>'
                f'<circle cx="24" cy="{y+11}" r="4" fill="{c}"/>'
                f'<rect x="46" y="{y+8}" width="32" height="6" rx="3" fill="{c}" opacity=".5"/>')
    return out

def star(cx, cy, r, c):
    k = r * 0.28
    return (f'<path d="M{cx},{cy-r} Q{cx+k},{cy-k} {cx+r},{cy} Q{cx+k},{cy+k} {cx},{cy+r} '
            f'Q{cx-k},{cy+k} {cx-r},{cy} Q{cx-k},{cy-k} {cx},{cy-r} z" fill="{c}"/>')

def i_sparkle(c=G):
    return star(42, 54, 38, c) + star(80, 22, 16, c) + star(82, 82, 11, c)

def i_search_ai(c="#fff"):
    return (f'<circle cx="42" cy="42" r="28" fill="none" stroke="{c}" stroke-width="8"/>'
            f'<line x1="63" y1="63" x2="90" y2="90" stroke="{c}" stroke-width="10" stroke-linecap="round"/>'
            + star(42, 42, 17, c))

def i_doc(c=G):
    return (f'<path d="M22,8 H62 L80,26 V92 H22 z" fill="#fff" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
            f'<path d="M62,8 V26 H80" fill="none" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
            f'<path d="M34,44 H68 M34,58 H68 M34,72 H56" stroke="{c}" stroke-width="6" stroke-linecap="round"/>')

def i_photo(c=G):
    return (f'<rect x="8" y="18" width="84" height="64" rx="6" fill="#fff" stroke="{c}" stroke-width="6"/>'
            f'<circle cx="32" cy="38" r="8" fill="{c}"/>'
            f'<path d="M14,76 L42,50 L58,64 L70,54 L88,76 z" fill="{c}"/>')

def i_card(c=G):
    return (f'<rect x="24" y="8" width="52" height="84" rx="6" fill="#fff" stroke="{c}" stroke-width="6"/>'
            f'<path d="M50,24 V56 M38,36 H62" stroke="{c}" stroke-width="7" stroke-linecap="round"/>'
            f'<path d="M36,70 H64 M40,80 H60" stroke="{c}" stroke-width="5" stroke-linecap="round" opacity=".6"/>')

def i_news(c=G):
    return (f'<rect x="8" y="14" width="84" height="72" rx="6" fill="#fff" stroke="{c}" stroke-width="6"/>'
            f'<rect x="18" y="26" width="64" height="10" rx="2" fill="{c}"/>'
            f'<rect x="18" y="46" width="26" height="28" fill="{c}" opacity=".5"/>'
            f'<path d="M52,48 H82 M52,60 H82 M52,72 H74" stroke="{c}" stroke-width="5" stroke-linecap="round"/>')

def i_vase(c=G):
    return (f'<path d="M36,8 H64 V20 C64,30 82,38 82,60 C82,82 66,92 50,92 C34,92 18,82 18,60 C18,38 36,30 36,20 z" '
            f'fill="#fff" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
            f'<path d="M22,52 H78" stroke="{c}" stroke-width="5" opacity=".6"/>')

def badge(x, y, label="NIEUW"):
    return (f'<rect x="{x}" y="{y}" width="190" height="62" rx="31" fill="{BR}"/>'
            + text(x + 95, y + 44, label, 36, "bold", "#fff"))

def svg(body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
            f'{defs()}{body}</svg>')

# ---------------------------------------------------------------- schema 1: het voorstel
def voorstel():
    b = ""
    # bezoeker met tekstballon
    b += rbox(40, 60, 800, 130, "#fff", G, 40, 5)
    b += f'<path d="M170,188 L200,250 L250,188" fill="#fff" stroke="{G}" stroke-width="5" stroke-linejoin="round"/>'
    b += f'<rect x="165" y="170" width="92" height="20" fill="#fff"/>'
    b += text(440, 113, "&#8220;Wat gebeurde er in Heemskerk", 42, "normal", G, "middle", 'font-style="italic"')
    b += text(440, 165, "tijdens de oorlog?&#8221;", 42, "normal", G, "middle", 'font-style="italic"')
    b += g(200, 440, 3.0, i_person())
    b += text(200, 660, "Bezoeker", 50, "bold")
    # pijlen
    b += arrow(400, 420, 830, 420)
    b += text(615, 385, "1. Stelt een vraag", 44, "bold")
    b += arrow(830, 600, 400, 600)
    b += text(615, 668, "3. Uitgebreid antwoord,", 40, "bold")
    b += text(615, 718, "met de bronnen erbij", 40, "bold")
    # zoekhulp
    b += rbox(860, 270, 460, 480, G, G, 44)
    b += g(1090, 420, 2.3, i_search_ai())
    b += text(1090, 620, "HKH-zoekhulp", 58, "bold", "#fff")
    b += text(1090, 685, "met AI", 46, "normal", "#fff")
    # naar de collecties
    b += arrow(1345, 510, 1665, 510, both=True)
    b += text(1505, 420, "2. Zoekt in alle", 42, "bold")
    b += text(1505, 470, "collecties tegelijk", 42, "bold")
    tiles = [("Archief", i_doc), ("Foto&#8217;s", i_photo), ("Bidprentjes", i_card),
             ("Artikelen", i_news), ("Objecten", i_vase)]
    y = 70
    for name, ic in tiles:
        b += rbox(1700, y, 600, 152, "#fff", G, 26, 5)
        b += g(1790, y + 76, 1.15, ic())
        b += text(1890, y + 94, name, 54, "bold", G, "start")
        y += 177
    return svg(b)

# ---------------------------------------------------------------- schema 2: hoe het nu werkt
def nu():
    b = ""
    b += g(230, 400, 2.6, i_person())
    b += g(230, 600, 1.7, i_laptop())
    b += text(230, 750, "Bezoeker thuis", 50, "bold")
    b += arrow(450, 500, 720, 500)
    b += text(585, 465, "via internet", 40, "normal", GREY)
    b += rbox(760, 90, 1520, 820, LG, G, 50, 5)
    b += text(1520, 180, "www.historischekringheemskerk.nl", 52, "bold")
    # website
    b += rbox(850, 250, 620, 540, "#fff", G, 34, 5)
    b += g(1160, 410, 2.1, i_browser())
    b += text(1160, 600, "De website", 60, "bold")
    b += text(1160, 668, "nieuws, agenda,", 42, "normal", GREY)
    b += text(1160, 722, "informatie", 42, "normal", GREY)
    # zcbs
    b += rbox(1570, 250, 620, 540, "#fff", G, 34, 5)
    b += g(1880, 410, 2.1, i_db())
    b += text(1880, 600, "ZCBS", 60, "bold")
    b += text(1880, 668, "onze collecties: archief,", 42, "normal", GREY)
    b += text(1880, 722, "foto&#8217;s, bidprentjes &#8230;", 42, "normal", GREY)
    b += text(1520, 862, "Twee losse onderdelen, elk met een eigen uiterlijk", 42, "normal", G, "middle", 'font-style="italic"')
    return svg(b)

# ---------------------------------------------------------------- schema 3: wat erbij komt
def nieuw():
    b = ""
    b += g(180, 250, 2.3, i_person())
    b += g(180, 425, 1.5, i_laptop())
    b += text(180, 560, "Bezoeker thuis", 44, "bold")
    b += arrow(360, 330, 480, 330)
    b += rbox(520, 40, 1010, 560, LG, G, 44, 5)
    b += text(1025, 112, "www.historischekringheemskerk.nl", 44, "bold")
    b += rbox(570, 150, 430, 400, "#fff", G, 30, 5)
    b += g(785, 265, 1.6, i_browser())
    b += text(785, 420, "De website", 50, "bold")
    b += text(785, 480, "hier stelt u de vraag", 36, "normal", GREY)
    b += rbox(1050, 150, 430, 400, "#fff", G, 30, 5)
    b += g(1265, 265, 1.6, i_db())
    b += text(1265, 420, "ZCBS", 50, "bold")
    b += text(1265, 480, "onze collecties", 36, "normal", GREY)
    # nieuw: server
    b += rbox(570, 720, 910, 250, "#fff", BR, 34, 7)
    b += g(700, 845, 1.5, i_server(BR))
    b += text(1110, 830, "Zoekprogramma", 56, "bold")
    b += text(1110, 895, "op een eigen server van de HKH", 38, "normal", GREY)
    b += badge(930, 690)
    # nieuw: AI-dienst
    b += rbox(1790, 720, 510, 250, "#fff", BR, 34, 7)
    b += g(1900, 845, 1.4, i_sparkle(BR))
    b += text(2125, 830, "AI-dienst", 56, "bold")
    b += text(2125, 895, "abonnement", 38, "normal", GREY)
    b += badge(1820, 690)
    # pijlen
    b += arrow(785, 560, 785, 700, BR)
    b += text(812, 648, "1. vraag", 36, "bold", BR, "start")
    b += arrow(1265, 700, 1265, 570, BR)
    b += text(1292, 648, "2. zoekt in de collecties", 36, "bold", BR, "start")
    b += arrow(1505, 845, 1765, 845, BR, both=True)
    b += text(1635, 800, "3. AI schrijft", 36, "bold", BR)
    b += text(1635, 905, "het antwoord", 36, "bold", BR)
    # legenda
    return svg(b)

if __name__ == "__main__":
    for name, fn in (("schema-voorstel", voorstel), ("schema-nu", nu), ("schema-nieuw", nieuw)):
        open(name + ".svg", "w").write(fn())
        open(name + ".html", "w").write(
            '<!doctype html><html><body style="margin:0;background:#fff">' + fn() + "</body></html>")
    print("ok")
