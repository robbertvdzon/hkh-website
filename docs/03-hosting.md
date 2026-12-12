# 3. De hosting

Op de hosting komen drie subdomeinen bij, elk met een eigen map. Op de hosting staat alleen de
publieke site. Het beheer staat er niet: dat levert `hkh-server` zelf uit (zie hieronder).

| Adres | Map | Inhoud | Wie schrijft erin |
|---|---|---|---|
| `www` | hoofdmap | nu WordPress en ZCBS | niemand van ons, tot de wissel |
| `new` | eigen map | de nieuwe site, met de echte inhoud | hkh-server productie |
| `test` | eigen map | de testsite | hkh-server test |
| `dev` | eigen map | proefinhoud tijdens het bouwen | de ontwikkelaar, vanaf de eigen computer |

Een subdomein en geen submap, omdat alle links in de site bij de hoofdmap beginnen (`/assets/…`,
`/nieuws/…`). `test` krijgt een wachtwoord via de hosting. Alle subdomeinen zeggen tegen
zoekmachines dat ze niet geïndexeerd mogen worden, tot de wissel.

Bij de wissel wordt `new` de site op `www`.

## Het beheer staat niet op de hosting

Het beheerscherm wordt uitgeleverd door `hkh-server` zelf, via de verbinding naar buiten
([hoofdstuk 9](09-verbinding-naar-buiten.md)): `api.historischekringheemskerk.nl/beheer/` voor productie en
`api-test.historischekringheemskerk.nl/beheer/` voor test. Tijdens het bouwen draait het op de
computer van de ontwikkelaar.

De reden is beveiliging. Op de hosting draait ook het oude WordPress, en bestanden gaan er met ftp
heen. Wie op de hosting een bestand van het beheerscherm zou kunnen wijzigen, kan de inlog van de
beheerder opvangen en daarmee de Windows-server bedienen. Staat het scherm op de server, dan kan de
hosting hooguit de publieke site raken.

- **De site en het beheer zitten voor de browser in aparte hokjes.** De inlog wordt bewaard bij het
  adres van de server. Een fout in een pagina van de site kan daar niet bij.
- **Scherm en server passen altijd bij elkaar.** Het scherm zit in dezelfde image als de server en
  wordt dus tegelijk bijgewerkt.
- **Als de server uit staat, is er geen beheer.** Dat is geen verlies: zonder server valt er ook
  niets te beheren. Terugzetten kan dan via het beheer van de andere omgeving
  ([hoofdstuk 4](04-windows-server.md)).

Het beheer heeft twee delen, op hetzelfde adres:

| Deel | Voor wie | Wat |
|---|---|---|
| Functioneel | wie een recht voor de inhoud heeft | agenda, nieuws, foto's, inschrijvingen en wachtlijsten, publiceren |
| Technisch | de beheerder | het logboek, de containers bijwerken, de site opnieuw naar de hosting sturen, back-up, het archief inlezen, en alles van hkh-workflow: doorlopen, logregels, opdrachten op afstand, bestanden opvragen |

Wie geen beheerder is, ziet het technische deel niet. Het deel voor hkh-workflow krijgt geen eigen
adres: het is één onderdeel van het technische beheer, voor dezelfde persoon.

## Drie ftp-accounts, elk met een eigen map

Elke omgeving krijgt een eigen ftp-account dat alleen in zijn eigen map kan:

| Account | Kan alleen in | Wie gebruikt het |
|---|---|---|
| `new` | de map van productie | hkh-server productie |
| `test` | de map van test | hkh-server test |
| `dev` | de map van ontwikkelen | de ontwikkelaar, vanaf de eigen computer |

Zo kan geen omgeving een andere raken. Een fout op test of tijdens het bouwen kan de echte site
niet overschrijven, en geen van de drie accounts kan bij `www` of bij ZCBS.

De hosting zet een ftp-account vast op één map; elk subdomein wijst naar de map van zijn omgeving.

**De bestanden van ZCBS** vallen buiten deze drie accounts. Om het archief in te lezen moet
`hkh-server` productie die bestanden kunnen ophalen. Daarvoor gebruikt het een tweede account: het
bestaande account voor ZCBS, waarmee het alleen leest. Een alleen-lezen account kan de hosting niet
maken; dat het bij lezen blijft, zit dus in het programma. Test en ontwikkelen krijgen dit account
niet: zij werken met een kopie van de ingelezen gegevens.

## Een eigen map voor het ontwikkelen

Tijdens het bouwen wordt meteen de echte hosting van de HKH gebruikt, zodat er niets is dat pas bij
de overgang voor het eerst wordt geprobeerd. Daarvoor komt er een derde plek bij, naast `new` en
`test`: een subdomein `dev` met een eigen map.

- **Niemand ziet het zomaar.** Er is geen link naartoe en zoekmachines krijgen te horen dat ze het
  niet mogen opnemen. Een wachtwoord is niet nodig: er staat alleen proefinhoud, en wie het adres
  niet kent, komt er niet.
- **Het eigen ftp-account `dev`,** dat alleen in de map van ontwikkelen kan. De computer van de
  ontwikkelaar krijgt alleen dat account. Een fout tijdens het bouwen
  kan dan `www`, `new`, `test` en ZCBS niet raken.
- **Het archief inlezen** gebeurt uit de bestanden van ZCBS, en daar kan dit account niet bij. Voor
  het ontwikkelen wordt daarom één keer een kopie van die bestanden in de eigen map gezet, of
  lokaal bewaard.

Het wachtwoord van dit account staat alleen in een instellingenbestand op de computer van de
ontwikkelaar, niet in de repository.

## De wissel van `www`

De nieuwe site is geen los startbestand maar honderden bestanden in mappen. De wissel gaat daarom
met een regel in de serverinstelling van de hoofdmap (`.htaccess`):

- alles wat van ZCBS is (cgi-bin en zijn eigen mappen) blijft uit de hoofdmap komen;
- al het andere komt voortaan uit de map van de nieuwe site;
- oude adressen van WordPress worden doorgestuurd naar de nieuwe pagina (de tabel oud → nieuw
  staat al in `docs/website-vernieuwing/03-voorstel-nieuwe-structuur.md`).

**Adressen die in drukwerk staan, moeten blijven werken.** Een verwijzing op de site is aan te
passen, een affiche niet. Deze adressen worden bij de wissel doorgestuurd en na de wissel getest:

| Oud adres | Waar het staat | Gaat naar |
|---|---|---|
| `/contact-en-links/lid-worden/` | de QR-code "Meteen lid worden" op affiches en in vitrines | de pagina Lid worden, met het formulier |

Komt er nog drukwerk met een adres of QR-code boven water, dan komt het in deze tabel.

Terugdraaien is de oude `.htaccess` terugzetten. WordPress en zijn database blijven onaangeroerd
staan.

**Eén naam botste.** Het onderdeel Archief zou het adres `/archief/` krijgen, maar op de hosting bestaat al een
map met die naam (het adres geeft nu 403). De andere namen van de nieuwe site zijn vrij: `agenda`,
`assets`, `educatie`, `geheugen`, `media`, `ontdek` en `vereniging` bestaan niet; `nieuws` en
`exposities` zijn nu alleen doorverwijzingen van WordPress. Het onderdeel heeft daarom het
adres `/collectie/`. In het menu heet het gewoon Archief.

---

[Terug naar het overzicht](README.md)
