#!/usr/bin/env python3
"""Maakt van de hoofdstukken (de .html-bestanden in deze map) één pagina: index.html.
De hoofdstukken zijn de bron en zijn ook los te openen; index.html wordt nooit met de hand gewijzigd.
Van elk hoofdstuk wordt overgenomen wat tussen <article> en </article> staat.
Draaien: python3 bouw.py   (heeft niets nodig behalve Python)"""
import json, pathlib, re

here = pathlib.Path(__file__).parent
# de volgorde in het menu: [bestand, adres in de pagina, groep]
PAGES = [
    ("overzicht.html", "overzicht", "Het voorstel"),
    ("03-hosting.html", None, "Het voorstel"), ("04-windows-server.html", None, "Het voorstel"),
    ("05-hkh-server.html", None, "Het voorstel"), ("06-08-publiceren-en-omgevingen.html", None, "Het voorstel"),
    ("09-verbinding-naar-buiten.html", None, "Het voorstel"), ("10-zoeken-met-ai.html", None, "Het voorstel"),
    ("11-13-beveiliging-stappen-open-punten.html", None, "Het voorstel"),
    ("14-ontwerp-van-het-beheer.html", None, "Het ontwerp"), ("15-ontwerp-van-de-api.html", None, "Het ontwerp"),
    ("16-modules-en-uitrollen.html", None, "Het ontwerp"),
    ("bijlage-a-adressen.html", None, "Bijlagen"), ("bijlage-b-tabellen.html", None, "Bijlagen"),
    ("bijlage-c-machine.html", None, "Bijlagen"), ("bijlage-d-verbinding.html", None, "Bijlagen"),
]
ID = {f: (i or f[:-5]) for f, i, _ in PAGES}
missing = sorted(p.name for p in here.glob("*.html") if p.name not in ID and p.name != "index.html")
assert not missing, "niet in het menu: %s" % missing
assert not list(here.glob("*.md")), "er staat nog een .md-bestand; de hoofdstukken zijn html"


def plain(s):
    return re.sub(r"<[^>]+>", "", s).replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")


def chapter(pid, text):
    """Geeft [titel, html, koppen]: zet ankers bij de koppen en maakt van links naar hoofdstukken links binnen de pagina."""
    m = re.search(r"<article>\n?(.*?)\n?</article>", text, re.S)
    assert m, "%s: geen <article>" % pid
    body, seen, heads = m.group(1), set(), []
    title = plain(re.search(r"<h1>(.*?)</h1>", body, re.S).group(1))

    def head(m):
        level, inner = m.group(1), m.group(2)
        s = re.sub(r"[^a-z0-9]+", "-", plain(inner).lower()).strip("-") or "kop"
        n, base = 2, s
        while s in seen:
            s, n = "%s-%d" % (base, n), n + 1
        seen.add(s)
        if level == "2":
            heads.append([s, plain(inner)])
        return '<h%s id="%s-%s">%s</h%s>' % (level, pid, s, inner, level)
    body = re.sub(r"<h([2-4])>(.*?)</h\1>", head, body, flags=re.S)
    body = re.sub(r'href="([^"/#]+\.html)"', lambda m: 'href="#%s"' % ID[m.group(1)] if m.group(1) in ID else m.group(0), body)
    return title, body, heads


pages, articles = [], []
for f, _, group in PAGES:
    pid = ID[f]
    title, body, heads = chapter(pid, (here / f).read_text(encoding="utf-8"))
    pages.append({"id": pid, "title": title, "group": group, "heads": heads})
    articles.append('<article id="%s" hidden>\n%s\n</article>' % (pid, body))

page = (here / "bron" / "pagina.html").read_text(encoding="utf-8")
page = page.replace("/*STIJL*/", (here.parent / "api" / "bron" / "stijl.css").read_text(encoding="utf-8") + (here / "bron" / "stijl.css").read_text(encoding="utf-8"))
page = page.replace("<!--HOOFDSTUKKEN-->", "\n".join(articles))
page = page.replace("/*PAGINAS*/", "const PAGES = %s;" % json.dumps(pages, ensure_ascii=False))
page = page.replace("/*WEERGAVE*/", (here / "bron" / "weergave.js").read_text(encoding="utf-8"))
(here / "index.html").write_text(page, encoding="utf-8")
print("index.html: %d hoofdstukken, %d kB" % (len(pages), len(page) // 1024))
