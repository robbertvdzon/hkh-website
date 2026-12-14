#!/usr/bin/env python3
"""Zet de modules samen tot index.html: een enkel bestand dat zonder server opent.
De adressen en de tabellen komen uit de bron van de API (../api/bron), zodat ze niet uit de pas lopen.
Draaien: python3 bouw.py   (controle van de gegevens: node bron/controle.js)"""
import pathlib
here = pathlib.Path(__file__).parent
bron, api = here / "bron", here.parent / "api" / "bron"
gegevens = "\n".join(p.read_text(encoding="utf-8") for p in sorted(api.glob("[0-9][0-9]-*.js"))) + "\n" + (bron / "modules.js").read_text(encoding="utf-8")
html = (bron / "pagina.html").read_text(encoding="utf-8")
html = html.replace("/*STIJL*/", (api / "stijl.css").read_text(encoding="utf-8") + (bron / "stijl.css").read_text(encoding="utf-8"))
html = html.replace("/*GEGEVENS*/", gegevens)
html = html.replace("/*WEERGAVE*/", (bron / "weergave.js").read_text(encoding="utf-8"))
assert "</script>" not in gegevens
(here / "index.html").write_text(html, encoding="utf-8")
print("index.html:", len(html) // 1024, "kB")
