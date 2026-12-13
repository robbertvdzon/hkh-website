# Bijlage D. De keuze voor de verbinding naar buiten

[Hoofdstuk 9](09-verbinding-naar-buiten.md) beschrijft de gekozen opzet: een tunnel van Cloudflare, met de
regels van de domeinnaam (de DNS) bij Cloudflare. Deze bijlage geeft de afweging.

## D1. Cloudflare: waarom, en waar op te letten

Waar rekening mee te houden is:

- **Cloudflare is een Amerikaans bedrijf.** Alle aanroepen van de API lopen erdoorheen, en het ziet
  de naamvragen voor het hele domein. De site zelf (de bestanden op de hosting) en de mail lopen er
  niet doorheen.
- **De regels van de domeinnaam staan op een andere plek dan de hosting.** Wie een subdomein of een
  postvak aanmaakt, moet weten dat de regel bij Cloudflare moet komen.
- **De overstap moet in de goede volgorde**, vooral rond DNSSEC; zie hoofdstuk 9.
- **Het account moet van de HKH zijn**, niet van één persoon, met twee beheerders.

Waarom Cloudflare: de tunnel is daar een product dat al jaren door veel sites wordt gebruikt, het
is gratis en het vraagt geen onderhoud. Cloudflare is ook een van de grootste aanbieders van DNS
ter wereld. Europese diensten die DNS aanbieden, zijn er wel; een Europese dienst met een volwassen
tunnel erbij is niet gevonden.

## D2. Een Europese optie: NetBird

NetBird is een Duits bedrijf met een dienst die hetzelfde doet. De regels van de domeinnaam kunnen
dan bij de hoster blijven: er komt alleen een verwijzing voor `api` bij.

De functie is nog in beta. Hij bestaat sinds februari 2026, en er zijn nog weinig ervaringen van
anderen te vinden. Daarom is het nu niet de keuze. Het blijft een optie om later te proberen:
overstappen is de regel `api` aanpassen en een andere tunnel starten, zonder dat de site of
`hkh-server` verandert.

## D3. Andere Europese diensten

Er is gezocht naar andere Europese diensten die hetzelfde doen. Een volwassen dienst is niet
gevonden. Wat er is, is gemaakt voor ontwikkelaars die tijdelijk iets willen laten zien, niet voor
een site die dag en nacht bereikbaar moet zijn. De reden: weinig organisaties hebben een tunnel
nodig, en Cloudflare geeft hem gratis weg. Wie het zonder Amerikaans bedrijf wil, huurt meestal zelf
een kleine server in Europa als doorgeefluik; dat is hier afgevallen vanwege het onderhoud.

## D4. Tweede keus: een apart domein voor de tunnel

Wil het bestuur de regels van de domeinnaam niet verhuizen, dan kan het zo:

1. De HKH vraagt een tweede domein aan (ongeveer tien euro per jaar) en zet dat bij Cloudflare. De
   tunnel hangt daaraan.
2. Bij de hoster komt een verwijzing voor `api` naar dat domein, met een controleregel.
3. Cloudflare neemt het adres `api.historischekringheemskerk.nl` aan en stuurt het door de tunnel.

Bezoekers zien het tweede domein niet. De nadelen: het moet elk jaar verlengd worden (verloopt het,
dan werkt `api` niet meer), en het aannemen van een adres van een ander domein is nog niet
geprobeerd. Volgens de documentatie zit het in het gratis pakket.

Een tussenvorm, alleen `api` bij Cloudflare en de rest bij de hoster, zit alleen in een duur pakket.

## D5. Afgevallen

| Mogelijkheid | Waarom niet |
|---|---|
| Een php-script op de hosting dat aanroepen doorstuurt | tijdslimieten en grenzen aan uploads van de hosting; elke aanroep bezet daar een proces; en de tunnel heeft dan nog steeds een adres nodig |
| Een tijdelijk adres van Cloudflare zonder domein | verandert bij elke herstart en is alleen bedoeld om te proberen |
| De API op een heel ander domein | bezoekers zouden een vreemd adres zien |
| Een domein van de ontwikkelaar onder de tunnel | de HKH moet niet van de ontwikkelaar afhangen |
| Een huurserver als doorgeefluik | een tweede server om te onderhouden en te beveiligen |
| Een poort openzetten bij de HKH | het netwerk van de HKH komt dan aan internet te hangen |
| Alles onder `www`, met `/api` naar de server | al het verkeer van de site zou dan via Cloudflare moeten |

---

[Terug naar het overzicht](README.md)
