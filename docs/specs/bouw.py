#!/usr/bin/env python3
"""Maakt van de hoofdstukken (de .md-bestanden in deze map) één pagina: index.html.
De .md-bestanden blijven de bron; index.html wordt nooit met de hand gewijzigd.
Draaien: python3 bouw.py   (heeft niets nodig behalve Python)"""
import html, json, pathlib, re

here = pathlib.Path(__file__).parent
# de volgorde in het menu: [bestand, adres in de pagina, groep]
PAGES = [
    ("README.md", "overzicht", "Het voorstel"),
    ("03-hosting.md", None, "Het voorstel"), ("04-windows-server.md", None, "Het voorstel"),
    ("05-hkh-server.md", None, "Het voorstel"), ("06-08-publiceren-en-omgevingen.md", None, "Het voorstel"),
    ("09-verbinding-naar-buiten.md", None, "Het voorstel"), ("10-zoeken-met-ai.md", None, "Het voorstel"),
    ("11-13-beveiliging-stappen-open-punten.md", None, "Het voorstel"),
    ("14-ontwerp-van-het-beheer.md", None, "Het ontwerp"), ("15-ontwerp-van-de-api.md", None, "Het ontwerp"),
    ("16-modules-en-uitrollen.md", None, "Het ontwerp"),
    ("bijlage-a-adressen.md", None, "Bijlagen"), ("bijlage-b-tabellen.md", None, "Bijlagen"),
    ("bijlage-c-machine.md", None, "Bijlagen"), ("bijlage-d-verbinding.md", None, "Bijlagen"),
]
ID = {f: (i or f[:-3]) for f, i, _ in PAGES}
missing = sorted(p.name for p in here.glob("*.md") if p.name not in ID)
assert not missing, "niet in het menu: %s" % missing


def slug(text, seen):
    s = re.sub(r"[^a-z0-9]+", "-", re.sub(r"`", "", text.lower())).strip("-") or "kop"
    n, base = 2, s
    while s in seen:
        s, n = "%s-%d" % (base, n), n + 1
    seen.add(s)
    return s


def inline(text):
    """Opmaak binnen een regel: `code`, **vet**, [links](adres) en ![plaatjes](adres)."""
    codes = []
    def keep(m):
        codes.append("<code>%s</code>" % html.escape(m.group(1), quote=False))
        return "\x00%d\x00" % (len(codes) - 1)
    text = re.sub(r"`([^`]+)`", keep, text)
    text = html.escape(text, quote=False)
    text = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", lambda m: '<img src="%s" alt="%s">' % (m.group(2), m.group(1).replace('"', "&quot;")), text)
    def link(m):
        label, href = m.group(1), m.group(2)
        md = re.match(r"^([^/#]+\.md)(#.*)?$", href)
        if md and md.group(1) in ID:
            return '<a href="#%s">%s</a>' % (ID[md.group(1)], label)
        ext = ' target="_blank" rel="noopener"' if href.startswith("http") else ""
        return '<a href="%s"%s>%s</a>' % (href, ext, label)
    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", text)
    return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], text)


def cells(line):
    """Een tabelregel in cellen; een | binnen `code` telt niet als scheiding."""
    out, cur, code = [], "", False
    for ch in line.strip().strip("|"):
        if ch == "`":
            code = not code
        if ch == "|" and not code:
            out.append(cur.strip()); cur = ""
        else:
            cur += ch
    return out + [cur.strip()]


ITEM = re.compile(r"^(\s*)([-*]|\d+\.)\s+(.*)$")


def list_html(items):
    """items: [inspringing, genummerd, tekst]; een diepere inspringing wordt een lijst in de lijst."""
    def build(i, indent):
        tag = "ol" if items[i][1] else "ul"
        out = "<%s>" % tag
        while i < len(items) and items[i][0] >= indent:
            if items[i][0] > indent:
                sub, i = build(i, items[i][0])
                out = out[:-len("</li>")] + sub + "</li>"
                continue
            out += "<li>%s</li>" % inline(items[i][2]); i += 1
        return out + "</%s>" % tag, i
    return build(0, items[0][0])[0]


def convert(md):
    """Geeft [titel, html, koppen]. Alleen de opmaak die in deze stukken voorkomt."""
    lines = md.split("\n")
    # de vaste voet van elk hoofdstuk hoort niet in de pagina
    while lines and (not lines[-1].strip() or lines[-1].startswith("[Terug naar") or lines[-1].strip() == "---"):
        lines.pop()
    out, heads, seen, title, i = [], [], set(), None, 0
    while i < len(lines):
        ln = lines[i]
        if not ln.strip():
            i += 1; continue
        if ln.startswith("```"):
            j = i + 1
            while j < len(lines) and not lines[j].startswith("```"):
                j += 1
            out.append("<pre>%s</pre>" % html.escape("\n".join(lines[i + 1:j]), quote=False)); i = j + 1; continue
        m = re.match(r"^(#{1,4})\s+(.*)$", ln)
        if m:
            level, text = len(m.group(1)), m.group(2)
            if level == 1 and title is None:
                title = text; out.append("<h1>%s</h1>" % inline(text))
            else:
                hid = slug(text, seen)
                if level == 2:
                    heads.append([hid, re.sub(r"[`*]", "", text)])
                out.append('<h%d id="%%PAGE%%-%s">%s</h%d>' % (level, hid, inline(text), level))
            i += 1; continue
        if ln.strip() == "---":
            out.append("<hr>"); i += 1; continue
        if ln.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append(cells(lines[i])); i += 1
            head = rows[0] if len(rows) > 1 and all(re.match(r"^:?-+:?$", c) for c in rows[1]) else None
            body = rows[2:] if head else rows
            t = "<table>"
            if head and any(head):
                t += "<tr>%s</tr>" % "".join("<th>%s</th>" % inline(c) for c in head)
            t += "".join("<tr>%s</tr>" % "".join("<td>%s</td>" % inline(c) for c in r) for r in body)
            out.append('<div class="tw">%s</table></div>' % t); continue
        if ITEM.match(ln):
            items = []
            while i < len(lines):
                m = ITEM.match(lines[i])
                if m:
                    items.append([len(m.group(1)), m.group(2) not in "-*", m.group(3)]); i += 1
                elif lines[i].strip() and lines[i].startswith(" "):
                    items[-1][2] += " " + lines[i].strip(); i += 1
                elif not lines[i].strip() and i + 1 < len(lines) and (ITEM.match(lines[i + 1]) or lines[i + 1].startswith("  ")) and lines[i + 1].strip():
                    i += 1
                else:
                    break
            out.append(list_html(items)); continue
        para = []
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#{1,4}\s|\||```)", lines[i]) and not ITEM.match(lines[i]) and lines[i].strip() != "---":
            para.append(lines[i].strip()); i += 1
        text = " ".join(para)
        out.append('<p class="fig">%s</p>' % inline(text) if text.startswith("![") else "<p>%s</p>" % inline(text))
    return title, "\n".join(out), heads


pages, articles = [], []
for f, _, group in PAGES:
    pid = ID[f]
    title, body, heads = convert((here / f).read_text(encoding="utf-8"))
    body = body.replace("%PAGE%", pid)
    pages.append({"id": pid, "title": title.replace("`", ""), "group": group, "heads": heads})
    articles.append('<article id="%s" hidden>\n%s\n</article>' % (pid, body))

page = (here / "bron" / "pagina.html").read_text(encoding="utf-8")
page = page.replace("/*STIJL*/", (here.parent / "api" / "bron" / "stijl.css").read_text(encoding="utf-8") + (here / "bron" / "stijl.css").read_text(encoding="utf-8"))
page = page.replace("<!--HOOFDSTUKKEN-->", "\n".join(articles))
page = page.replace("/*PAGINAS*/", "const PAGES = %s;" % json.dumps(pages, ensure_ascii=False))
page = page.replace("/*WEERGAVE*/", (here / "bron" / "weergave.js").read_text(encoding="utf-8"))
(here / "index.html").write_text(page, encoding="utf-8")
print("index.html: %d hoofdstukken, %d kB" % (len(pages), len(page) // 1024))
