# 9. Verbinding naar buiten

De API op de Windows-server moet van buiten te bereiken zijn, voor bezoekers en voor de redactie
thuis. Het adres wordt `api.historischekringheemskerk.nl`; voor test `api-test.historischekringheemskerk.nl`.
Op hetzelfde adres staat het beheerscherm, onder `/beheer/`.

## Gekozen: een tunnel van Cloudflare

Op de server draait de tunnel als container. Die belt zelf naar Cloudflare; er gaat bij de HKH geen
poort open. Cloudflare neemt de aanroepen van buiten aan en geeft ze door de tunnel door.

Daarvoor verhuist het beheer van de regels van de domeinnaam (de DNS) naar Cloudflare. De
domeinnaam zelf blijft geregistreerd bij de huidige hoster, en de website, de mail en ftp blijven
daar draaien. Dit is het voorstel; het bestuur moet er nog over beslissen.

Zo wordt het ingericht:

1. **Een account bij Cloudflare op naam van de HKH**, met een gedeeld postvak, tweestapscontrole en
   twee beheerders.
2. **Alle bestaande regels worden overgenomen.** De lijst komt uit het beheer bij de hoster
   (DirectAdmin) en wordt regel voor regel naast die van Cloudflare gelegd. Alles staat op "alleen
   DNS": Cloudflare geeft dan alleen antwoord op de vraag waar iets staat, en het bezoek aan de
   site en de mail lopen precies als nu.
3. **De nameservers van de domeinnaam worden gewisseld**, bij de hoster.
4. **`api` en `api-test` komen erbij** en gaan wél door Cloudflare: die stuurt het verkeer door de
   tunnel naar `hkh-server`.

Wat het oplevert:

- **Er is geen tweede domein nodig**, en geen omweg waarbij Cloudflare een adres van een ander
  domein aanneemt. De tunnel aan een adres van het eigen domein is de gewone, veelgebruikte opzet.
- **De regels worden meteen nagelopen.** Een paar regels voor de mail staan nu niet goed; die
  worden bij het overnemen rechtgezet.
- **Nieuwsbrieven.** De HKH wil nieuwsbrieven naar alle leden gaan mailen. Ook daarvoor moeten
  regels van de domeinnaam worden aangepast; dat kan dan meteen mee.
- **Bescherming voor de site kan later aan**, per adres. Dat is een aparte beslissing, zie
  hieronder.

### De overstap

De overstap is één middag werk, maar de volgorde telt:

| Stap | Waarom |
|---|---|
| de volledige lijst van regels uit DirectAdmin halen | het overnemen door Cloudflare is een gok; de sleutel voor de mail (DKIM) en het IPv6-adres van de mail ontbreken vaak |
| de ondertekening van de domeinnaam (DNSSEC) uitzetten bij de hoster, en een dag wachten | staat die nog aan bij het wisselen, dan zijn de site en de mail onbereikbaar |
| de nameservers wisselen | vanaf dat moment geeft Cloudflare de antwoorden |
| controleren: site, mail verzenden en ontvangen, ftp, de subdomeinen | alles hoort te werken als ervoor |
| DNSSEC weer aanzetten, nu bij Cloudflare | met de nieuwe sleutel, die bij de hoster wordt ingevoerd |

De oude instellingen worden bewaard: ze blijven bij de hoster staan, en de lijst wordt vooraf
ook als bestand opgeslagen. Blijken er problemen te zijn, dan kan alles terug naar hoe het was
door de nameservers terug te zetten.

De hoster (Vimexx) heeft er zelf een handleiding voor:
[Hoe kan ik mijn domein aan Cloudflare koppelen?](https://www.vimexx.nl/help/hoe-kan-ik-mijn-domein-aan-cloudflare-koppelen)
Die beschrijft het overnemen van de regels en het wisselen van de nameservers. DNSSEC staat er niet
in; dat komt erbij, zoals in de tabel hierboven.

### Wat er daarna anders is

- **Nieuwe regels komen bij Cloudflare.** De hosting maakt ze niet meer vanzelf aan: een nieuw
  subdomein (`new`, `test`, `dev`, zie [hoofdstuk 3](03-hosting.md)) of een nieuwe sleutel voor de
  mail moet met de hand worden toegevoegd.
- **Cloudflare ziet de naamvragen voor het hele domein**, en het verkeer van de API. Het bezoek aan
  de site en de mail niet.

### Later, apart te beslissen: de site door Cloudflare

Cloudflare kan ook de site zelf afschermen (tegen overbelasting en misbruik), door `www` door
Cloudflare te laten lopen. Dat is gratis, maar het is meer dan een schakelaar: al het bezoek loopt
dan via Cloudflare, ftp en mail moeten erbuiten blijven, de certificaten van de hosting en de
bezoekcijfers moeten worden nagelopen, en na een publicatie moet de bewaarde kopie worden ververst.
Dit hoort niet bij de eerste stap.

Waarom Cloudflare, waar rekening mee te houden is, en welke andere mogelijkheden zijn bekeken
(waaronder een apart domein voor de tunnel en het Duitse NetBird), staat in
[bijlage D](bijlage-d-verbinding.md).

## Het voorstel aan de beheerder

Deze tekst staat klaar om naar de beheerder van de HKH te sturen. Hij loopt tot aan de volgende kop.

**Onderwerp: Voorstel: de DNS van de HKH naar Cloudflare**

Voor de nieuwe site moet de server bij de HKH van buiten bereikbaar zijn, zonder dat we bij de
HKH een poort openzetten. Dat wil ik doen met een tunnel van Cloudflare. Het eenvoudigst werkt
dat als de DNS van `historischekringheemskerk.nl` bij Cloudflare staat. Ik wil daarom voorstellen
de DNS daarheen te verhuizen.

**Wat er verandert**

Alleen de plek waar de regels van de domeinnaam worden beheerd. De domeinnaam zelf blijft bij
Vimexx geregistreerd, en de website, de mail en ftp blijven daar gewoon draaien. Bezoekers en
leden merken er niets van.

**Waarom ik dit wil**

- We kunnen `api.historischekringheemskerk.nl` dan rechtstreeks via de tunnel naar onze server
  laten lopen. Zonder de verhuizing is er een tweede domein nodig en een omweg die nog niet is
  uitgeprobeerd.
- Een paar regels voor de mail staan nu niet goed. Dat trekken we bij de verhuizing meteen recht.
- We willen nieuwsbrieven naar alle leden gaan mailen. Ook daarvoor moeten regels in de DNS worden
  aangepast; dat kan dan meteen mee.
- Cloudflare heeft gratis diensten om een website te beschermen tegen overbelasting en misbruik.
  Die kunnen we later aanzetten als we dat willen; het hoeft niet meteen.
- Cloudflare is een van de grootste DNS-aanbieders ter wereld, en het is gratis.

**Wat de keerzijde is**

- Cloudflare is een Amerikaans bedrijf. Ik had liever een Europese partij gehad, maar die biedt
  deze combinatie van DNS en tunnel nu nog niet. Cloudflare ziet de naamvragen voor ons domein en
  het verkeer naar de nieuwe server, niet het bezoek aan de huidige site en niet de mail.
- Een nieuw subdomein of een nieuwe mailinstelling moet daarna bij Cloudflare worden ingevoerd,
  niet meer in DirectAdmin.

**Hoe het gaat**

Vimexx heeft er zelf een handleiding voor:
[Hoe kan ik mijn domein aan Cloudflare koppelen?](https://www.vimexx.nl/help/hoe-kan-ik-mijn-domein-aan-cloudflare-koppelen)

In het kort: een account bij Cloudflare op naam van de HKH (met twee beheerders), alle bestaande
regels overnemen en controleren, en dan de nameservers wisselen. Eén ding staat niet in de
handleiding: de ondertekening van het domein (DNSSEC) staat bij ons aan en moet eerst uit, anders
zijn de site en de mail tijdelijk onbereikbaar. Dat nemen we mee in de volgorde.

Het is ongeveer een middag werk. De oude instellingen bewaren we. Blijken er problemen te zijn,
dan kunnen we helemaal terug naar hoe het was, door de nameservers terug te zetten.

Wat vind je ervan? Ik licht het graag toe.

## Wat dit voor de site betekent

De site (`www`) en de API (`api`) zijn voor de browser twee adressen. De server moet daarom
toestaan dat pagina's van de site hem aanroepen (CORS). Dat is één instelling, en de site is er al
op gebouwd: `assets/api-config.js` zegt waar de API staat, en de server heeft een instelling voor
de adressen die hem mogen aanroepen. Inloggen gaat met een code die bij elke aanroep meegaat.

Er worden geen cookies gebruikt. Een bezoeker die niet is ingelogd, wordt alleen herkend aan de
code van zijn eigen vraag, die de pagina bewaart.

---

[Terug naar het overzicht](README.md)
