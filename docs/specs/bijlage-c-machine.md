# Bijlage C. De keuze voor de machine

[Hoofdstuk 4](04-windows-server.md) beschrijft wat de opzet van de machine vraagt. Deze bijlage
werkt de keuze uit: de eisen, welke Windows, en wat het naar schatting kost.

## C1. De eisen

| Onderdeel | Eis | Waarom |
|---|---|---|
| Geheugen | 32 GB als 2 × 16 GB, met twee plekken vrij | uit te breiden tot 64 GB zonder iets weg te gooien |
| Processor | modern, ten minste 6 kernen | er draaien veel containers tegelijk; meer kernen helpt daar meer dan snellere kernen |
| | geschikt voor Windows 11 | daar hoort de beveiligingschip (TPM 2.0) bij, die ook voor BitLocker nodig is |
| | geschikt voor virtualisatie | nodig voor Podman of Docker |
| | met ingebouwde videokaart | minder onderdelen die kapot kunnen gaan |
| | bij voorkeur zuinig in rust | de pc staat dag en nacht aan en doet een groot deel van de tijd weinig |
| Opslag | één SSD van 1 TB, van een goed merk | ruim genoeg; de schatting komt uit op 100 tot 250 GB |
| | een vrije plek voor een tweede SSD | houdt uitbreiden of spiegelen later mogelijk |
| Windows | Windows 11 Pro, niet Home | zie C2 |
| Noodvoeding (UPS) | met usb-aansluiting naar de pc | de pc sluit zichzelf netjes af bij een lange stroomstoring |
| Instelling | vanzelf opstarten als de stroom terugkomt | anders blijft de server uit na een storing |

**Geheugen.** Er draaien zes containers: twee keer het programma, twee keer de database, de tunnel
en de bijwerker. De AI draait niet op de server: de modellen staan bij een aanbieder, en een
aanroep kost naar verwachting weinig geheugen ([hoofdstuk 10](10-zoeken-met-ai.md)). Dat wordt
gemeten voordat de server wordt gekocht; valt het mee, dan is minder geheugen ook genoeg.

**Eén SSD, geen spiegeling.** Twee SSD's in spiegeling zijn overwogen en afgevallen:

- de site blijft in de lucht als de server uitvalt, want die staat als bestanden op de hosting;
- een spiegeling is geen back-up: een fout of een verwijdering staat meteen op beide schijven;
- de schijf waar Windows zelf op staat, is alleen via het moederbord te spiegelen, en vervangen
  vraagt dan handwerk.

Gaat de SSD stuk, dan is het: een nieuwe SSD, Windows en Podman installeren, en de back-up van de
afgelopen nacht terugzetten. Dat terugzetten wordt één keer echt geoefend.

**De noodvoeding** is een los kastje met een accu, tussen het stopcontact en de pc. Bij een korte
storing draait de pc door; bij een lange meldt het kastje via de usb-kabel dat de accu leeg raakt,
en sluit Windows netjes af. De accu gaat drie tot vijf jaar mee en is los te vervangen.

## C2. Welke Windows

**Windows 11 Pro.** Home valt af; Windows Server is niet nodig.

| | Windows 11 Home | Windows 11 Pro | Windows Server Standard |
|---|---|---|---|
| Updates plannen op een vast tijdstip in de nacht | nee | ja | ja |
| De schijf versleutelen met BitLocker | nee | ja | ja |
| Op afstand inloggen, voor als er iets vastloopt | nee | ja | ja |
| Active Directory en veel gebruikers | nee | nee | ja, maar hier niet nodig |
| Prijs | | ongeveer 150 tot 175 euro | ongeveer 1.100 euro; via TechSoup ongeveer 620 |

Op de pc draait geen Active Directory, en er werkt niemand aan. Alleen de beheerder logt er op
afstand op in als het nodig is.

**Waar rekening mee te houden is.** Windows 11 Pro krijgt elk jaar of twee een grote vernieuwing.
Die duurt langer dan een gewone update en kan instellingen terugzetten. Na zo'n vernieuwing wordt
daarom nagekeken of de containers vanzelf zijn teruggekomen; het beheer meldt het ook als dat niet
zo is. Windows Server kent die vernieuwing niet, en dat was de reden om het eerder te overwegen.

Via TechSoup Nederland krijgen organisaties zonder winstoogmerk korting op software. Windows 11 Pro
kost daar ongeveer 65 euro. Of de HKH in aanmerking komt, is nog niet nagevraagd.

## C3. Geschatte kosten

Bedragen in euro's, met btw. De prijzen zijn op 12 december 2026 opgezocht bij Nederlandse winkels
en prijsvergelijkers. Het is geen offerte, en de onderdelen zijn voorbeelden, geen keuze.

| Onderdeel | Voorbeeld | Prijs |
|---|---|---|
| Processor, 6 kernen, met ingebouwde videokaart en koeler | AMD Ryzen 5 8600G | ongeveer 170 |
| Moederbord met vier plekken voor geheugen en twee voor een SSD | een B650-bord, micro-ATX | ongeveer 130 |
| Geheugen, 2 × 16 GB DDR5 | Corsair Vengeance | ongeveer 450 |
| SSD van 1 TB | Samsung 990 EVO Plus | ongeveer 200 |
| Kast en voeding | van een goed merk | ongeveer 130 (niet opgezocht) |
| Noodvoeding met usb | APC Back-UPS 700VA | ongeveer 100 |
| Bouwen en Windows installeren | door de winkel | ongeveer 100 (niet opgezocht) |
| **De computer, zonder Windows** | | **ongeveer 1.280** |
| Windows 11 Pro | | ongeveer 150, via TechSoup ongeveer 65 |
| **Samen** | | **ongeveer 1.350 tot 1.450** |

Wat opvalt:

- **Het geheugen is het duurste onderdeel**, ruim een derde van het geheel. Geheugen is in 2026
  sterk in prijs gestegen, en de prijzen lopen uiteen: dezelfde 32 GB staat bij winkels voor 430
  tot bijna 600 euro. Dit bedrag kan dus het meest afwijken.
- **De SSD** loopt van ongeveer 170 tot 210 euro, afhankelijk van de winkel.
- **Een zwaardere noodvoeding** (850VA) kost ongeveer 135 euro en houdt het langer vol.
- **Kan de HKH de btw terugvragen,** dan wordt alles ongeveer een zesde goedkoper.

## C4. Wat de winkel moet weten

- Er komt Windows 11 Pro op, niet Home.
- Geheugen als 2 × 16 GB, zodat er twee plekken vrij blijven.
- Een processor met ingebouwde videokaart; bij AMD hebben niet alle modellen dat.
- Een vrije plek voor een tweede SSD.
- De noodvoeding met usb-aansluiting, aangesloten op de pc.
- Vanzelf opstarten als de stroom terugkomt.

---

[Terug naar het overzicht](README.md)
