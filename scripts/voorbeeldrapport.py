# Maakt public/voorbeeldrapport-slimme-kascontrole.pdf (volledig fictieve gegevens).
# Totalen worden berekend; de controles stoppen het script als iets niet aansluit.
# Gebruik: python -X utf8 scripts/voorbeeldrapport.py
import pathlib, subprocess, tempfile
from decimal import Decimal

ROOT = pathlib.Path(__file__).resolve().parent.parent
D = lambda x: Decimal(str(x))

def eur(x, plus=False):
    s = f'{abs(x):,.2f}'.replace(',', '_').replace('.', ',').replace('_', '.')
    voor = '- ' if x < 0 else ('+ ' if plus and x > 0 else '')
    return f'{voor}€ {s}'

def pct(a, b):
    return f'{(a - b) / b * 100:+.1f}%'.replace('.', ',')

def tabel(kop, rijen):
    return '\n'.join(['| ' + ' | '.join(kop) + ' |', '|' + '---|' * len(kop)] + ['| ' + ' | '.join(str(c) for c in r) + ' |' for r in rijen])

# --- reservefonds ---
RES0, DOT = D('13480.25'), D(14000)
DV = [D('512.40'), D('2184.95'), D('1306.80'), D('2468.15')]
SB_MODEM, SB_HERSTEL = D('2795.50'), D('3910.25')
dv_res = sum(DV)
uit_res = dv_res + SB_MODEM + SB_HERSTEL
res1 = RES0 + DOT - uit_res

# --- exploitatie: post, werkelijk 2026, begroting 2026, werkelijk 2025 ---
BIJ, BIJ_B, BIJ25, RENTE25 = D('27195.60'), D(27195), D('27195.60'), D('312.75')
BEURT = D('568.40')
ko_dv, ko_groen, ko_smeets = D('5218.65'), 3 * BEURT, D('486.75')
kosten_alg = [('Bankkosten (11 nota\'s)', D('394.20')), ('eHerkenning', D('128.40')), ('Afboeken oud saldo', D('936.90'))]
tegen_alg = [('Bakkerij Het Anker', D(170)), ('Afboeken oud saldo', D('92.90')), ('Afboeken oud saldo', D('185.80')), ('Afboeken oud saldo', D('551.40')), ('Afboeken oud saldo "Kr beheer"', D(336))]
alg_bruto, alg_tegen = sum(b for _, b in kosten_alg), sum(b for _, b in tegen_alg)
P = {
    'dot': ('Dotatie reservefonds', DOT, DOT, DOT),
    'ko': ('Klein onderhoud', ko_dv + ko_groen + ko_smeets, D(1700), D('624.30')),
    'slag': ('Onderhoud slagboom (GatePro)', D('498.20'), D(475), D('482.05')),
    'stor': ('Storingskosten', D(0), D(450), D('254.10')),
    'schoon': ('Schoonmaak', 2 * BEURT, D(3900), D('433.80')),
    'elek': ('Elektra', D('286.00'), D(1100), D('803.40')),
    'net': ('Internet en telefonie', D('917.75'), D(1100), D('1178.55')),
    'beh': ('Administratie en beheer', D('3684.80'), D(3610), D('3558.40')),
    'alg': ('Algemene kosten (na tegenboekingen)', alg_bruto - alg_tegen, D(355), D('196.80')),
    'opst': ('Opstalverzekering', D('403.20'), D(420), D('364.10')),
    'wa': ('Aansprakelijkheidsverzekering', D(0), D(85), D('128.75')),
}
w = {k: v[1] for k, v in P.items()}; b = {k: v[2] for k, v in P.items()}; v25 = {k: v[3] for k, v in P.items()}
kosten, begroot, kosten25 = sum(w.values()), sum(b.values()), sum(v25.values())
res_w, res_25 = BIJ - kosten, BIJ25 + RENTE25 - kosten25

# --- leveranciers ---
novaris_kw, novaris_kw25 = D('921.20'), D('889.60')
brandwijk_fact, brandwijk_bet = D('231.80'), D('574.55')
LEV = [  # naam, gefactureerd, betaald, eind 2025
    ('NetConnect', D('591.05'), D('552.55'), None),
    ('Linkwave', D('326.70'), D('435.60'), D(0)),
    ('Novaris VvE Diensten (oud adres)', D(0), D('126.40'), D('-126.40')),
    ('Brandwijk Techniek', brandwijk_fact, brandwijk_bet, D(0)),
    ('Novaris VvE Diensten', w['beh'], w['beh'] + novaris_kw, -novaris_kw25),
]
cred1 = sum(f - p for _, f, p, _ in LEV)
cred0 = sum(e or D(0) for *_, e in LEV)

# --- leden ---
DEB = [('Praktijk Duinzicht', D('520.00'), 'Factuur van 24-11-2026'), ('R. Yildiz', D('468.50'), 'Factuur van 09-12-2026'),
       ('Eetcafé La Brisa', D('402.15'), 'Stond eind 2025 al open'), ('Deltashore B.V.', D('371.60'), 'Factuur van 09-12-2026'),
       ('M. Bakker', D('92.90'), 'Status: laatste herinnering')]
deb1, deb0 = sum(x[1] for x in DEB), D('402.15')
DOOR = [D(280), D(220), D(160), D(160), D(520), D(300)]
door = sum(DOOR)
voor = D('108.90'); ontv0, ontv1 = D('295.40'), brandwijk_fact

# --- bank: volgt uit de balans ---
liq0 = RES0 + cred0 - deb0 - voor - ontv0
liq1 = res1 + cred1 + res_w - deb1 - voor - ontv1 + door
spaar0, spaar1 = D('11248.60'), D('10318.40')
betaal0, betaal1 = liq0 - spaar0, liq1 - spaar1
bez0 = deb0 + voor + ontv0 + liq0
bez1 = deb1 + voor + ontv1 - door + liq1

assert betaal0 > 0 and betaal1 > 0 and liq1 < res1
assert bez0 == RES0 + cred0 and bez1 == res1 + cred1 + res_w
assert begroot == BIJ_B
assert w['net'] == LEV[0][1] + LEV[1][1]
assert LEV[0][2] == 6 * D('38.50') + D('321.55')

dv_totaal, dv_25 = dv_res + ko_dv, D('9540.30')
sb_totaal = SB_MODEM + SB_HERSTEL
groen_totaal = ko_groen + w['schoon']
onderhoud = lambda x: x['ko'] + x['slag'] + x['stor']
veren = lambda x: x['beh'] + x['alg']
nuts = lambda x: x['elek'] + x['net']
verz = lambda x: x['opst'] + x['wa']
diff = lambda x, y: eur(x - y, True)
of_streep = lambda x: '–' if x == 0 else eur(x)

expl = [['Ledenbijdrage', eur(BIJ), eur(BIJ_B), diff(BIJ, BIJ_B), eur(BIJ25), diff(BIJ, BIJ25)],
        ['Rente', eur(D(0)), '–', '–', eur(RENTE25), diff(D(0), RENTE25)]]
expl += [[n, of_streep(x), eur(y), diff(x, y), eur(z), diff(x, z)] for n, x, y, z in P.values()]
expl += [['**Totaal kosten**', eur(kosten), eur(begroot), diff(kosten, begroot), eur(kosten25), diff(kosten, kosten25)],
         ['**Resultaat**', eur(res_w), eur(D(0)), '', eur(res_25), diff(res_w, res_25)]]

alg_rijen = []
for i in range(max(len(kosten_alg), len(tegen_alg))):
    k = kosten_alg[i] if i < len(kosten_alg) else ('', None)
    t = tegen_alg[i]
    alg_rijen.append([k[0], eur(k[1]) if k[1] is not None else '', t[0], eur(t[1])])
alg_rijen.append(['**Totaal**', eur(alg_bruto), '**Totaal**', eur(alg_tegen)])

groepen = [('Dotatie reserve', w['dot'], b['dot']), ('Onderhoud', onderhoud(w), onderhoud(b)), ('Verzekeringen', verz(w), verz(b)),
           ('Verenigingskosten', veren(w), veren(b)), ('Exploitatie (schoonmaak)', w['schoon'], b['schoon']), ('Nutsvoorzieningen', nuts(w), nuts(b))]
assert sum(g[2] for g in groepen) == BIJ_B

trend = [['Ledenbijdrage', eur(D(24900)), eur(BIJ25), eur(BIJ), 'Gelijk in 2026'],
    ['Onderhoudskosten', eur(D('2512.70')), eur(onderhoud(v25)), eur(onderhoud(w)), pct(onderhoud(w), onderhoud(v25))],
    ['Exploitatiekosten (schoonmaak)', eur(D('6512.30')), eur(v25['schoon']), eur(w['schoon']), pct(w['schoon'], v25['schoon'])],
    ['Verenigingskosten', eur(D('3902.15')), eur(veren(v25)), eur(veren(w)), 'Stabiel'],
    ['Nutsvoorzieningen', eur(D('2281.90')), eur(nuts(v25)), eur(nuts(w)), pct(nuts(w), nuts(v25))],
    ['Verzekeringen', eur(D('415.30')), eur(verz(v25)), eur(verz(w)), 'Lager'],
    ['Resultaat', eur(D('-4063.20')), eur(res_25), eur(res_w), 'Wisselend'],
    ['Onderhoudsreserve', eur(D('13664.10')), eur(RES0), eur(res1), 'Licht hoger'],
    ['Liquide middelen', eur(D('13905.75')), eur(liq0), eur(liq1), 'Dalend']]

HERB = D(127500)
kort_alg = alg_bruto - b['alg']

tekst = f"""# Kascommissierapport boekjaar 2026
**VVE De Zonnehoek** (fictief) · KvK 00000000
**Kascommissielid**: Pieter-Jan de Vries · p.devries@example.nl
**INHOUDSOPGAVE**
1. Opdracht en werkzaamheden
2. Samenvatting bevindingen
3. Bevindingen boekjaar 2026
4. Advies aan de Algemene Ledenvergadering
5. Aannames, berekeningen en niet-geverifeerde punten

## 1. OPDRACHT EN WERKZAAMHEDEN
Gecontroleerd is de administratie over 2026, met cijfers tot en met 22 december 2026 (grootboekkaarten opgehaald op 27 december 2026). De jaren 2024 en 2025 dienen ter vergelijking.
- **Jaarrekeningen:** balans en resultatenrekening 2024, 2025 en 2026
- **Administratie:** grootboeksaldi, grootboekkaarten reservefonds en algemene kosten, in- en verkoopfacturen, debiteuren, crediteuren, banksaldi, begroting 2026 en 2027 (2027 alleen per hoofdgroep)
- **Facturen als document:** 36 bestanden van leveranciers, waarvan twee dezelfde factuur bevatten (zie 3.2)
- **Brieven en polissen:** verzekeringspolis en premienota, opdrachtbon G.T. Smeets, herinnering aan SecureBase
- **Niet aangeleverd:** bankafschriften, overige grootboekkaarten, contracten met beheerder en Delftvast Advies, notulen, meerjarenonderhoudsplan (MJOP)

## 2. SAMENVATTING BEVINDINGEN
[KRITISCH] Uit het reservefonds is {eur(dv_res)} aan maandfacturen van Delftvast Advies betaald. Deze uren lijken grotendeels dagelijks beheer. Waren ze als gewone kosten geboekt, dan was het tekort {eur(dv_res - res_w)} in plaats van {eur(-res_w)} (3.3).
[KRITISCH] Het reservefonds ({eur(res1)}) is niet volledig gedekt door geld op de bank: op de spaarrekening staat {eur(spaar1)}, op beide rekeningen samen {eur(liq1)} (3.1).
[AANDACHTSPUNT: Onderhoud boven begroting] Klein onderhoud is {eur(w['ko'])} tegen {eur(b['ko'])} begroot (overschrijding {eur(w['ko'] - b['ko'])}) en {eur(v25['ko'])} in 2025. De begroting 2027 verhoogt het onderhoudsbudget niet (3.3).
[AANDACHTSPUNT: Overige grote afwijkingen] Lager dan begroot: schoonmaak ({eur(b['schoon'] - w['schoon'])}), elektra ({eur(b['elek'] - w['elek'])}), storingskosten ({eur(b['stor'])}), algemene kosten ({eur(b['alg'] - w['alg'])}) en aansprakelijkheidsverzekering ({eur(b['wa'])}, premie op een andere rekening geboekt). Zonder tegenboekingen zijn de algemene kosten juist {eur(kort_alg)} hoger dan begroot. De rente daalde van {eur(RENTE25)} naar {eur(D(0))} (3.3).
[AANDACHTSPUNT: Dubbele boeking en internetkosten] De NetConnect-factuur van 26 oktober 2026 ({eur(D('38.50'))}) is twee keer geboekt. Ook bij Linkwave lijkt de boeking niet te kloppen (3.2).
[AANDACHTSPUNT: Afboekingen en doorbelastingen] Oude saldi zijn zonder toelichting afgeboekt, waaronder een kostenboeking van {eur(D('936.90'))}. Daarnaast staat {eur(door)} aan doorbelastingen nog op een tussenrekening (3.3 en 3.4).
[AANDACHTSPUNT: Openstaande posten en SecureBase] Leden moeten nog {eur(deb1)} betalen en bij leveranciers staat per saldo {eur(-cred1)} tegoed. De factuur van SecureBase van {eur(SB_HERSTEL)} en een latere herinnering spreken elkaar tegen (3.4).
[AKKOORD] De balans is in evenwicht ({eur(bez1)}), de banksaldi in het grootboek sluiten aan op het bankoverzicht en de ledenbijdrage ({eur(BIJ)}) komt overeen met de begroting.

## 3. BEVINDINGEN BOEKJAAR 2026
### 3.1 Balans en aansluiting banksaldi
{tabel(['Bankrekening', 'Type', 'Beginsaldo 1 jan 2026', 'Laatst bekende saldo', 'Mutatie'], [
    ['NL00BANK0123456789', 'Betaalrekening', eur(betaal0), eur(betaal1), diff(betaal1, betaal0)],
    ['NL00BANK0987654321', 'Spaarrekening', eur(spaar0), eur(spaar1), diff(spaar1, spaar0)],
    ['**Totaal**', '', eur(liq0), eur(liq1), diff(liq1, liq0)]])}

{tabel(['Balanspost', '31-12-2025', '22-12-2026'], [
    ['Debiteuren (nog te ontvangen van leden)', eur(deb0), eur(deb1)],
    ['Vooruitbetaalde bedragen (rekening 1410)', eur(voor), eur(voor)],
    ['Nog te ontvangen bedragen (rekening 1420)', eur(ontv0), eur(ontv1)],
    ['Doorbelastingen (tussenrekening 2120)', eur(D(0)), eur(-door)],
    ['Liquide middelen', eur(liq0), eur(liq1)],
    ['**Totaal bezittingen**', eur(bez0), eur(bez1)],
    ['Onderhoudsreserve', eur(RES0), eur(res1)],
    ['Crediteuren', eur(cred0), eur(cred1)],
    ['Exploitatieresultaat', eur(D(0)), eur(res_w)],
    ['**Totaal schulden en vermogen**', eur(bez0), eur(bez1)]])}

Een negatief bedrag bij crediteuren betekent dat er meer is betaald dan gefactureerd (zie 3.4). Een negatief bedrag bij doorbelastingen betekent dat dit bedrag al in rekening is gebracht, maar nog niet als opbrengst of als vermindering van kosten is verwerkt.
Aanname: het bedrag op rekening 1410 is de internetfactuur van Linkwave voor januari 2026 ({eur(voor)}), omdat bedrag en periode overeenkomen. Die moet dan nog naar de kosten van 2026.

**Reservefonds**
Beginstand {eur(RES0)}, plus vier stortingen van {eur(DOT / 4)} ({eur(DOT)}), min onderstaande afboekingen, geeft {eur(res1)}. Dit sluit aan op de balans.
{tabel(['Datum', 'Leverancier en omschrijving', 'Bedrag'], [
    ['31-01-2026', 'Delftvast Advies, werkzaamheden januari', eur(DV[0])],
    ['31-03-2026', 'Delftvast Advies, werkzaamheden maart', eur(DV[1])],
    ['31-05-2026', 'Delftvast Advies, werkzaamheden mei', eur(DV[2])],
    ['12-06-2026', 'SecureBase, omzetting internetmodem', eur(SB_MODEM)],
    ['30-06-2026', 'Delftvast Advies, werkzaamheden juni', eur(DV[3])],
    ['20-11-2026', 'SecureBase, "Herstel camerabeveiliging"', eur(SB_HERSTEL)],
    ['**Totaal**', '', eur(uit_res)]])}

**Vragen aan het bestuur:**
- Waarom zijn juist deze vier maanden uit de reserve betaald en de andere niet?
- Is hiervoor een besluit genomen?
- Horen de modemomzetting en het herstelwerk niet bij dagelijks onderhoud?

### 3.2 Inkoopfacturen en uitgaven
{tabel(['Leverancier', 'Totaalbedrag 2026', 'Categorie'], [
    ['Delftvast Advies (januari t/m november)', eur(dv_totaal), 'Technisch beheer op uurbasis'],
    ['SecureBase', eur(sb_totaal), 'Techniek en beveiliging'],
    ['Novaris VvE Diensten', eur(w['beh']), 'Administratie en beheer'],
    ['GroenActief Diensten', eur(groen_totaal), 'Terreinonderhoud'],
    ['NetConnect (inclusief dubbele boeking)', eur(LEV[0][1]), 'Internet'],
    ['G.T. Smeets', eur(ko_smeets), 'Herstel bestrating'],
    ['GatePro', eur(w['slag']), 'Onderhoud slagboom'],
    ['Veldhuis Assuranties', eur(w['opst']), 'Verzekering'],
    ['Linkwave (na creditnota)', eur(LEV[1][1]), 'Internet'],
    ['ID Poort', eur(D('128.40')), 'eHerkenning']])}

**Delftvast Advies** is de grootste leverancier. Over januari t/m november steeg het bedrag van {eur(dv_25)} (2025) naar {eur(dv_totaal)} (2026): {eur(dv_totaal - dv_25)} of {pct(dv_totaal, dv_25)[1:]} meer. Het uurtarief in 2026 is € 105,00 exclusief btw. De factuur over december 2026 zit nog niet in de cijfers.
**NetConnect:** dezelfde factuur is twee keer geboekt. Beide boekingen hebben de status "betaald", maar volgens het crediteurenoverzicht staat nog {eur(D('38.50'))} open. Advies: de tweede boeking terugdraaien, niet betalen en dit op het bankafschrift controleren.
**Linkwave:** de factuur voor juni ({eur(voor)}) is geannuleerd, maar de creditnota daarvoor is ook geboekt. Hierdoor ontstaat een tegoed van {eur(voor)}.
Aanname: de correctie is dubbel verwerkt en het tegoed bestaat niet echt. Dit moet de beheerder nagaan.

### 3.3 Exploitatieresultaat
{tabel(['Post', 'Werkelijk 2026', 'Begroting 2026', 'Afwijking', 'Werkelijk 2025', 'Verschil'], expl)}
De cijfers over 2026 lopen tot en met 22 december, die over 2025 over het hele jaar.

**Toelichting op de afwijkingen**
- **Klein onderhoud:** Aanname: deze post bestaat uit zeven facturen van Delftvast Advies ({eur(ko_dv)}), drie beurten van GroenActief ({eur(ko_groen)}) en G.T. Smeets ({eur(ko_smeets)}). Samen is dat precies {eur(w['ko'])}.
- **Schoonmaak:** de lagere uitgave is geen aantoonbare besparing, omdat terreinonderhoud waarschijnlijk onder klein onderhoud is geboekt.
- **Storingskosten:** ook dit is niet zonder meer een besparing, omdat SecureBase-kosten uit de reserve zijn betaald.
- **Elektra:** de opbouw van {eur(w['elek'])} is niet vast te stellen uit de stukken.
- **Rente:** Aanname: de rente over 2026 wordt mogelijk pas bij de jaarafsluiting geboekt.

**Algemene kosten (grootboekkaart)**
{tabel(['Kosten', 'Bedrag', 'Tegenboekingen', 'Bedrag'], alg_rijen)}
Zonder tegenboekingen zijn de kosten {eur(alg_bruto)} tegen {eur(b['alg'])} begroot.

**Vragen aan het bestuur:**
- Waaruit bestaat de {eur(D('936.90'))}?
- Op welke grond zijn de oude saldi afgeboekt en wie heeft dat goedgekeurd? Als het tegoeden van leden zijn, moet duidelijk zijn waarom die vervallen.
- Waar hoort de ontvangst van {eur(D(170))} bij?

**Begroting 2027**
De begroting 2027 is per hoofdgroep gelijk aan die van 2026. De totale ledenbijdrage blijft {eur(BIJ_B)}.
{tabel(['Hoofdgroep', 'Werkelijk 2026', 'Begroting 2027', 'Werkelijk min begroting'], [[n, eur(x), eur(y), diff(x, y)] for n, x, y in groepen])}

### 3.4 Openstaande posten en bijzonderheden
**Nog te ontvangen van leden**
{tabel(['Debiteur', 'Openstaand', 'Opmerking'], [[n, eur(x), o] for n, x, o in DEB] + [['**Totaal**', eur(deb1), '']])}

**Leveranciers**
Een negatief verschil betekent dat er meer is betaald dan gefactureerd: een tegoed.
{tabel(['Leverancier', 'Gefactureerd', 'Betaald', 'Verschil', 'Eind 2025'], [[n, eur(f), eur(p), eur(f - p), '–' if e is None else eur(e)] for n, f, p, e in LEV])}
- **Novaris ({eur(novaris_kw)}):** Aanname: dit is een jaarlijks terugkerende vooruitbetaling van het eerste kwartaal. Eerst navragen, niet direct terugvorderen.
- **Novaris oud adres ({eur(D('126.40'))}):** dit staat al sinds 2024 open. Laten terugbetalen of verrekenen.
- **Brandwijk Techniek ({eur(brandwijk_bet - brandwijk_fact)}):** opheldering en zo nodig terugbetaling vragen.

**Doorbelastingen ({eur(door)})**
Aanname: dit zijn de verkoopfacturen van {', '.join(eur(x) for x in DOOR)}, die samen precies dit bedrag zijn. Vraag de beheerder dit bij de jaarafsluiting te verwerken.

**SecureBase ({eur(SB_HERSTEL)})**
- **Factuur van 20 november 2026:** beschrijft herstel van de terreinverlichting, uitgevoerd van 10 t/m 20 november.
- **Herinnering van 22 november 2026:** de opdracht is volgens de beheerder nog niet (volledig) uitgevoerd.
- **Boeking:** de factuur is geboekt als "Herstel camerabeveiliging", terwijl het werk de verlichting betreft. Laat de omschrijving corrigeren en de afronding van het werk bevestigen.

### 3.5 Contracten en abonnementen
{tabel(['Contract/Abonnement', 'Leverancier', 'Kosten', 'Beoordeling'], [
    ['Administratief beheer', 'Novaris VvE Diensten', eur(w['beh']) + ' per jaar', eur(novaris_kw) + ' per kwartaal (2025: ' + eur(novaris_kw25) + ')'],
    ['Technisch beheer op uurbasis', 'Delftvast Advies', eur(dv_totaal) + ' (11 maanden)', 'Contract opvragen'],
    ['Pakketverzekering', 'Veldhuis Assuranties', eur(w['opst']) + ' (2027: € 408,70)', 'Opstal en aansprakelijkheid'],
    ['Onderhoud slagboom', 'GatePro', eur(w['slag']) + ' per jaar', 'Eén beurt per jaar'],
    ['Terreinonderhoud', 'GroenActief Diensten', eur(BEURT) + ' per beurt, 6 per jaar', 'Komt neer op ' + eur(6 * BEURT) + ' per jaar'],
    ['5G internet', 'NetConnect', '€ 38,50 per maand', 'Vervangt Linkwave'],
    ['Internet (oud)', 'Linkwave', eur(LEV[1][1]), 'Opgezegd; afrekening controleren'],
    ['eHerkenning', 'ID Poort', eur(D('128.40')), 'Meerjarig']])}

### 3.6 MJOP — Meerjarenonderhoudsplan
Er zijn geen kosten voor het opstellen of actualiseren van een MJOP gezien. De dotatie aan de reserve is {eur(DOT)}.
Advies: stel een MJOP op of voeg het bestaande plan bij de vergaderstukken. De verdeling per eigenaar hangt af van de breukdelen uit de splitsingsakte.
**Aandachtspunt bestrating:** G.T. Smeets meldt dat zand onder de bestrating wegspoelt door plasvorming. Zonder maatregel kan verzakking terugkomen.

### 3.7 Wettelijke verplichtingen en voorzieningen
{tabel(['Verplichting', 'Status', 'Toelichting'], [
    ['Reservefonds: hoogte storting', 'In orde (onder aanname)', eur(DOT) + ' tegenover ' + eur(HERB * D('0.005')) + ' (0,5% van ' + eur(HERB) + ')'],
    ['Reservefonds: geld apart en aanwezig', 'Let op', 'Spaarsaldo lager dan de reserve'],
    ['MJOP', 'Niet aangeleverd', 'Niet vereist als de 0,5% wordt gehaald'],
    ['Opstalverzekering', 'Verzekering aanwezig', 'Herbouwwaarde periodiek laten toetsen'],
    ['WA-verzekering', 'Aantoonbaar geregeld', 'Dekking € 2.500.000,00 per aanspraak'],
    ['Brandveiligheid, lift, rookgasafvoer, asbest', 'Niet aangeleverd', 'Bij het bestuur navragen of dit van toepassing is']])}
Aanname: het verzekerd bedrag van {eur(HERB)} is gelijk aan de herbouwwaarde.

### 3.8 Trendanalyse 2024 – 2025 – 2026
{tabel(['Post', '2024', '2025', '2026', 'Trend'], trend)}

## 4. ADVIES AAN DE ALGEMENE LEDENVERGADERING
De kascommissie adviseert de jaarrekening 2026 **voorwaardelijk** goed te keuren en pas decharge te verlenen nadat het bestuur de betalingen uit het reservefonds en de afboekingen van oude saldi heeft toegelicht. Laat daarnaast de NetConnect- en Linkwave-boekingen, de doorbelastingen en de tegoeden vóór de definitieve afsluiting verwerken. Maak een plan om de reserve weer volledig op de spaarrekening te dekken. Herzie de begroting 2027 voor onderhoud en schoonmaak. De juistheid van de betalingen is zonder bankafschriften niet vastgesteld.

## 5. AANNAMES, BEREKENINGEN EN NIET-GEVERIFIEERDE PUNTEN
**Aannames**
- 3.1: het bedrag op rekening 1410 is de Linkwave-factuur voor januari 2026.
- 3.2: de Linkwave-correctie is dubbel verwerkt.
- 3.3: de opbouw van klein onderhoud en het later boeken van de rente.
- 3.4: het Novaris-tegoed is een terugkerende vooruitbetaling.
- 3.4: de samenstelling van de doorbelastingen.
- 3.7: het verzekerd bedrag is gelijk aan de herbouwwaarde.

**Berekende bedragen**
- Reservefonds: {eur(RES0)} + {eur(DOT)} - {eur(uit_res)} = {eur(res1)}.
- Delftvast uit de reserve: {' + '.join(eur(x) for x in DV)} = {eur(dv_res)}.
- Resultaat als die uren gewone kosten waren: {eur(res_w)} - {eur(dv_res)} = {eur(res_w - dv_res)}.
- Reserve min spaarsaldo: {eur(res1)} - {eur(spaar1)} = {eur(res1 - spaar1)}.
- Klein onderhoud: {eur(ko_dv)} + {eur(ko_groen)} + {eur(ko_smeets)} = {eur(w['ko'])}.
- Norm reservefonds: 0,5% × {eur(HERB)} = {eur(HERB * D('0.005'))}.

**Nog op te vragen of na te kijken**
- Bankafschriften, inclusief de eindstand per 31 december 2026.
- Grootboekkaarten 1410, 1420 en 2120 en de crediteurenkaarten van Novaris en Brandwijk Techniek.
- Contracten met Novaris, Delftvast Advies en GroenActief.
- Notulen met besluiten over de reserve en de begroting.
- MJOP en splitsingsakte.

*De kascommissie, VVE De Zonnehoek, december 2026*
*Dit is een voorbeeld. Alle namen, nummers en bedragen zijn verzonnen.*
"""

with tempfile.TemporaryDirectory() as tmp:
    bron = pathlib.Path(tmp) / 'rapport.md'
    bron.write_text(tekst, encoding='utf-8')
    subprocess.run(['node', str(ROOT / 'scripts' / 'voorbeeldrapport-pdf.js'), str(bron), str(ROOT / 'public' / 'voorbeeldrapport-slimme-kascontrole.pdf')], check=True)
print('resultaat', res_w, 'reserve', res1, 'betaal', betaal0, betaal1, 'liq', liq0, liq1, 'deb', deb1, 'cred', cred0, cred1)
