# HKH – korte antwoorden via OpenRouter

**Van Zoeklab naar de HKH-site** · [Lees het uitvoeringsplan als PDF](output/pdf/HKH-archiefonderzoek.pdf) · [Bewerk de Markdown-bron](HKH-archiefonderzoek.md)

Python 3.11+ met de standaardbibliotheek. Open lokaal/rapport.html voor de metingen van 13 december 2026.
De map lokaal valt buiten Git. Voor een andere checkout is de lokale momentopname lokaal/hkh.json nodig.
Die bevat per sessie id, question, answer, seconds, job en docs. De bronvelden staan in benchmark.py.
De vier sessie-ID’s staan in QUESTIONS. De module heeft geen databaseverbinding nodig.

Met OPENROUTER_TOKEN in de omgeving start je een nieuwe betaalde reeks vanuit deze map met

    export HKH_RUN=proef-02
    python3 benchmark.py --run
    python3 rapport.py

Gebruik een nieuwe mapnaam per reeks. Bestaande resultaten met gelijke invoer worden overgeslagen.
Zonder HKH_RUN gebruik je de eerste reeks. Het rapport bevat bij die reeks ook handmatige beoordelingen.
De proef stuurt per vraag de gebruikte bronnen en de previewtreffers mee, met per stuk maximaal
11.000 tekens documenttekst en 1.800 tekens beschrijving. De originele antwoorden blijven lokaal.
De instructies en het JSON-schema komen uit ResearchPipelineService in hkh.

Bij de eerste reeks zijn afgebroken pogingen bewaard als .first.json en .second.json.
Nieuwe reeksen starten de Gemini-modellen met lage redeneerinspanning en de Qwen-modellen met
reasoning.enabled=false. De module doet geen automatische betaalde herhalingen.

Het overzicht leest kwaliteit.json uit de meetmap. Per model bevat dit bestand scores
in de volgorde ADO, oorlog, kermis en Kerklaan, een korte beoordeling (note) en een
SHA-256-hash van de vier weergegeven antwoorden. Nieuwe antwoorden krijgen pas een
cijfer na een nieuwe inhoudelijke beoordeling. Gebruik python3 rapport.py om het
overzicht opnieuw te maken zonder API-aanroepen.

## Streaming

Met python3 streaming.py --run voer je de aparte streamingproef uit. Deze bevat betaalde
Gemini-aanroepen en gratis varianten. python3 rapport.py voegt de resultaten toe aan
het rapport. De eerste tijd meet 20 leesbare tekens in answerHtml vanaf de API-aanroep.
De proef bewaart ook mislukte pogingen. Gebruik een nieuwe meetmap voor een nieuwe reeks.
