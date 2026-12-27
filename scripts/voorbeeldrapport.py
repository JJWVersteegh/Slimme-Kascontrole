# Maakt public/voorbeeldrapport-slimme-kascontrole.pdf (fictieve gegevens).
# Alle totalen worden berekend; de controles onderaan stoppen het script als iets niet aansluit.
# Gebruik: python scripts/voorbeeldrapport.py  (Windows, met Microsoft Edge)
import pathlib, subprocess, tempfile
from decimal import Decimal as D

ROOT = pathlib.Path(__file__).resolve().parent.parent
UIT = ROOT / 'public' / 'voorbeeldrapport-slimme-kascontrole.pdf'

def eur(x, teken=False):
    s = f'{abs(x):,.2f}'.replace(',', '_').replace('.', ',').replace('_', '.')
    voor = '−' if x < 0 else ('+' if teken and x > 0 else '')
    return f'{voor}€ {s}'

# leverancier, omschrijving, aantal facturen, bedrag, kostenpost
FACTUREN = [
    ('Novaris VvE Diensten BV', 'Beheer, per kwartaal', 4, D('3357.84'), 'Administratie en beheer'),
    ('Delftvast Advies BV', 'Technisch beheer, per maand', 12, D('5040.00'), 'Technisch beheer'),
    ('Veldhuis Assuranties', 'Opstalverzekering', 1, D('298.60'), 'Opstalverzekering'),
    ('Veldhuis Assuranties', 'Aansprakelijkheid', 1, D('128.35'), 'Aansprakelijkheidsverzekering'),
    ('G.T. Smeets', 'Kleine reparaties', 2, D('484.20'), 'Klein onderhoud'),
    ('GatePro BV', 'Onderhoud toegangspoort', 3, D('396.48'), 'Toegangspoort'),
    ('SecureBase BV', 'Storing beveiliging', 1, D('214.70'), 'Storingskosten'),
    ('GroenActief Diensten', 'Tuinonderhoud september', 1, D('412.50'), 'Tuinonderhoud'),
    ('Energol BV', 'Gas, per maand', 12, D('843.60'), 'Gas'),
    ('NetConnect BV', 'Internet, per maand', 12, D('1118.40'), 'Internet en telefonie'),
    ('KredietInners NV', 'Incassokosten', 1, D('67.20'), 'Algemene kosten'),
    ('Stadshart Evenementen BV', 'Zaalhuur ALV', 1, D('95.40'), 'Algemene kosten'),
]
RESERVE_FACTUREN = [
    ('Dakwerken Van Leeuwen BV', 'Vervanging dakbedekking', 1, D('11708.61')),
    ('G.T. Smeets', 'Ophogen bestrating', 1, D('3947.00')),
]
BEGROTING = [
    ('Administratie en beheer', 3400), ('Technisch beheer', 5040), ('Opstalverzekering', 360),
    ('Aansprakelijkheidsverzekering', 90), ('Klein onderhoud', 1400), ('Toegangspoort', 390),
    ('Storingskosten', 380), ('Tuinonderhoud', 3200), ('Gas', 1100), ('Internet en telefonie', 1044),
    ('Algemene kosten', 316),
]
BIJDRAGEN, RENTE = D('26480.40'), D('312.75')
DOTATIE = D('8000.00')
BANK_BEGIN = (D('612.40'), D('13240.80'))
BANK_EIND = (D('584.17'), D('11087.55'))
DEB_BEGIN = D('608.60')                      # Eetcafé La Brisa
DEB = [('Deltashore B.V.', D('0'), D('1084.20'), D('0')),
       ('Eetcafé La Brisa', D('608.60'), D('701.95'), D('924.40'))]
CRED_BEGIN = CRED_EIND = D('420.00')         # Delftvast, factuur december
RESERVE_BEGIN = D('13000.00')

werkelijk = {}
for f in FACTUREN:
    werkelijk[f[4]] = werkelijk.get(f[4], D(0)) + f[3]
kosten = sum(werkelijk.values())
groot = sum(f[3] for f in RESERVE_FACTUREN)
aantal = sum(f[2] for f in FACTUREN) + sum(f[2] for f in RESERVE_FACTUREN)
inkomsten = BIJDRAGEN + RENTE
lasten = kosten + DOTATIE
resultaat = inkomsten - lasten
beg_lasten = sum(D(b) for _, b in BEGROTING) + DOTATIE
beg_inkomsten = D('26480.00')
beg_resultaat = beg_inkomsten - beg_lasten
deb_eind = sum(o + n - b for _, o, n, b in DEB)
overig_nieuw = BIJDRAGEN - sum(n for _, _, n, _ in DEB)
ontvangen_leden = DEB_BEGIN + BIJDRAGEN - deb_eind
betaald = CRED_BEGIN + kosten + groot - CRED_EIND
kas_begin, kas_eind = sum(BANK_BEGIN), sum(BANK_EIND)
reserve_eind = RESERVE_BEGIN + DOTATIE - groot
algemeen = kas_begin + DEB_BEGIN - CRED_BEGIN - RESERVE_BEGIN

assert set(werkelijk) == {n for n, _ in BEGROTING}
assert kas_begin + ontvangen_leden + RENTE - betaald == kas_eind, 'kasstroom sluit niet aan'
assert kas_eind + deb_eind == CRED_EIND + reserve_eind + algemeen + resultaat, 'balans niet in evenwicht'

def tabel(kop, rijen, getal=(), totaal=()):
    h = '<table><thead><tr>' + ''.join(f'<th class="{"r" if i in getal else ""}">{k}</th>' for i, k in enumerate(kop)) + '</tr></thead><tbody>'
    for n, rij in enumerate(rijen):
        kl = ' class="tot"' if (n - len(rijen)) in totaal else ''
        h += f'<tr{kl}>' + ''.join(f'<td class="{"r" if i in getal else ""}">{c}</td>' for i, c in enumerate(rij)) + '</tr>'
    return h + '</tbody></table>'

t_bank = tabel(['Rekening', '1 januari', '31 december', 'Mutatie'], [
    ['Betaalrekening (1130)', eur(BANK_BEGIN[0]), eur(BANK_EIND[0]), eur(BANK_EIND[0] - BANK_BEGIN[0], True)],
    ['Spaarrekening (1134)', eur(BANK_BEGIN[1]), eur(BANK_EIND[1]), eur(BANK_EIND[1] - BANK_BEGIN[1], True)],
    ['Totaal', eur(kas_begin), eur(kas_eind), eur(kas_eind - kas_begin, True)]], (1, 2, 3), (-1,))
t_kas = tabel(['Aansluiting van het banksaldo', 'Bedrag'], [
    ['Banksaldo 1 januari', eur(kas_begin)],
    ['Ontvangen van leden', eur(ontvangen_leden, True)],
    ['Ontvangen rente', eur(RENTE, True)],
    ['Betaald aan leveranciers', eur(-betaald)],
    ['Banksaldo 31 december', eur(kas_eind)]], (1,), (-1,))
t_balans = tabel(['Balans', '1 januari', '31 december'], [
    ['Banksaldi', eur(kas_begin), eur(kas_eind)],
    ['Te ontvangen van leden', eur(DEB_BEGIN), eur(deb_eind)],
    ['Totaal bezittingen', eur(kas_begin + DEB_BEGIN), eur(kas_eind + deb_eind)],
    ['Reservefonds groot onderhoud', eur(RESERVE_BEGIN), eur(reserve_eind)],
    ['Algemene reserve', eur(algemeen), eur(algemeen)],
    ['Resultaat boekjaar', '—', eur(resultaat)],
    ['Te betalen aan leveranciers', eur(CRED_BEGIN), eur(CRED_EIND)],
    ['Totaal vermogen en schulden', eur(kas_begin + DEB_BEGIN), eur(kas_eind + deb_eind)]], (1, 2), (-6, -1))
t_fact = tabel(['Leverancier', 'Omschrijving', 'Aantal', 'Bedrag'],
    [[f[0], f[1], f[2], eur(f[3])] for f in FACTUREN]
    + [['Totaal exploitatie', '', sum(f[2] for f in FACTUREN), eur(kosten)]]
    + [[f[0], f[1] + ' (reservefonds)', f[2], eur(f[3])] for f in RESERVE_FACTUREN]
    + [['Totaal alle facturen', '', aantal, eur(kosten + groot)]], (2, 3), (-1, -4))
rijen = [['Bijdragen leden', eur(BIJDRAGEN), eur(beg_inkomsten), eur(BIJDRAGEN - beg_inkomsten, True)],
         ['Rente', eur(RENTE), '—', eur(RENTE, True)],
         ['Totaal inkomsten', eur(inkomsten), eur(beg_inkomsten), eur(inkomsten - beg_inkomsten, True)]]
rijen += [[n, eur(werkelijk[n]), eur(D(b)), eur(werkelijk[n] - D(b), True)] for n, b in BEGROTING]
rijen += [['Dotatie reservefonds', eur(DOTATIE), eur(DOTATIE), eur(D(0))],
          ['Totaal uitgaven', eur(lasten), eur(beg_lasten), eur(lasten - beg_lasten, True)],
          ['Resultaat', eur(resultaat), eur(beg_resultaat), eur(resultaat - beg_resultaat, True)]]
t_expl = tabel(['Post', 'Werkelijk 2025', 'Begroting 2025', 'Verschil'], rijen, (1, 2, 3), (-1, -2, -len(rijen) + 2))
t_deb = tabel(['Debiteur', 'Open op 1 jan', 'Gefactureerd', 'Betaald', 'Open op 31 dec'],
    [[n, eur(o), eur(g), eur(b), eur(o + g - b)] for n, o, g, b in DEB]
    + [['Overige leden', eur(D(0)), eur(overig_nieuw), eur(overig_nieuw), eur(D(0))],
       ['Totaal', eur(DEB_BEGIN), eur(BIJDRAGEN), eur(ontvangen_leden), eur(deb_eind)]], (1, 2, 3, 4), (-1,))

def trend(naam, a, b):
    return [naam, eur(a), eur(b), eur(b - a, True) + f' ({(b - a) / a * 100:+.1f}%)'.replace('.', ',')]
t_trend = tabel(['Post', '2024', '2025', 'Verschil'], [
    trend('Bijdragen leden', D('24100.00'), BIJDRAGEN), trend('Rente', D('328.40'), RENTE),
    trend('Administratie en beheer', D('3182.24'), werkelijk['Administratie en beheer']),
    trend('Tuinonderhoud', D('6120.45'), werkelijk['Tuinonderhoud']),
    trend('Klein onderhoud', D('1624.50'), werkelijk['Klein onderhoud'])], (1, 2, 3))

def blok(titel, kleur, punten):
    return f'<div class="blok {kleur}"><h4>{titel}</h4><ul>' + ''.join(f'<li>{p}</li>' for p in punten) + '</ul></div>'

tuin, tuin_beg = werkelijk['Tuinonderhoud'], D(dict(BEGROTING)['Tuinonderhoud'])
html = f'''<!doctype html><html lang="nl"><head><meta charset="utf-8"><title>Voorbeeldrapport kascommissie</title>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
@page {{ size: A4; margin: 18mm 16mm 18mm; @bottom-left {{ content: "Voorbeeldrapport met fictieve gegevens — VvE De Zonnehoek"; font: 8pt Outfit, sans-serif; color: #7b86a3; }} @bottom-right {{ content: "Pagina " counter(page); font: 8pt Outfit, sans-serif; color: #7b86a3; }} }}
body {{ font-family: Outfit, Arial, sans-serif; color: #10204D; font-size: 10pt; line-height: 1.55; margin: 0; }}
h1 {{ font-size: 21pt; margin: 14px 0 2px; letter-spacing: -.02em; }}
h2 {{ font-size: 13pt; color: #2F5BFF; margin: 22px 0 8px; break-after: avoid; }}
h3 {{ font-size: 10.5pt; margin: 16px 0 6px; break-after: avoid; }}
.merk {{ color: #2F5BFF; font-weight: 700; font-size: 11pt; }}
.sub {{ color: #475578; margin: 0 0 4px; }}
table {{ width: 100%; border-collapse: collapse; margin: 6px 0 10px; font-size: 9pt; }}
th {{ text-align: left; background: #EAF1FF; padding: 6px 8px; font-weight: 600; }}
td {{ padding: 4.5px 8px; border-bottom: 1px solid #dbe3f5; }}
tr {{ break-inside: avoid; }}
.r {{ text-align: right; white-space: nowrap; }}
tr.tot td {{ font-weight: 700; border-top: 1.5px solid #10204D; }}
.blok {{ border: 1px solid #dbe3f5; border-left: 4px solid #2F5BFF; border-radius: 8px; padding: 8px 14px; margin: 8px 0; break-inside: avoid; }}
.blok h4 {{ margin: 0 0 4px; font-size: 10pt; }}
.blok ul {{ margin: 0; padding-left: 16px; }}
.let {{ border-left-color: #d97706; }} .goed {{ border-left-color: #15803d; }}
.hand {{ margin-top: 40px; border-top: 1px solid #10204D; width: 260px; padding-top: 6px; }}
</style></head><body>
<div class="merk">slimmekascontrole.nl</div>
<h1>Kascommissierapport</h1>
<p class="sub">VvE De Zonnehoek · Boekjaar 2025 · Peildatum 10 mei 2026</p>
<p class="sub">Kascommissielid: Pieter-Jan de Vries. Opgesteld voor de Algemene Ledenvergadering.</p>

<h2>1. Opdracht en werkzaamheden</h2>
<p>Beoordeeld zijn de bankafschriften, het grootboek, {aantal} inkoopfacturen, de bijdragefacturen aan leden, de debiteuren en crediteuren, de begroting 2025, de cijfers over 2024 en de contractgegevens. Een meerjarenonderhoudsplan (MJOP) is niet aangeleverd.</p>

<h2>2. Samenvatting</h2>
{blok('Ter bespreking in de vergadering', 'let', [
    f'<b>Reservefonds gedaald</b> van {eur(RESERVE_BEGIN)} naar {eur(reserve_eind)}: er is {eur(groot)} aan groot onderhoud uitgegeven en {eur(DOTATIE)} toegevoegd.',
    f'<b>Tuinonderhoud:</b> {eur(tuin)} uitgegeven tegen {eur(tuin_beg)} begroot. Het bestuur wordt om toelichting gevraagd.',
    f'<b>Openstaande vorderingen:</b> {eur(deb_eind)}, waarvan {eur(D("1084.20"))} bij Deltashore B.V.'])}
{blok('Akkoord', 'goed', [
    'De banksaldi sluiten aan op de boekhouding en op de ontvangsten en betalingen.',
    'De balans is in evenwicht.',
    'Bij de beoordeelde facturen zijn geen onregelmatigheden gevonden.',
    f'Het resultaat is {eur(resultaat)} positief, tegen {eur(beg_resultaat)} begroot.'])}

<h2>3. Bevindingen boekjaar 2025</h2>
<h3>3.1 Banksaldi en balans</h3>
{t_bank}{t_kas}{t_balans}
<h3>3.2 Facturen en uitgaven</h3>
{t_fact}
<p>De twee facturen voor groot onderhoud zijn niet als kosten geboekt, maar ten laste van het reservefonds gebracht.</p>
<h3>3.3 Exploitatie tegenover begroting</h3>
{t_expl}
<p>Het verschil met de begroting komt vooral door het tuinonderhoud ({eur(tuin - tuin_beg, True)}) en klein onderhoud ({eur(werkelijk['Klein onderhoud'] - 1400, True)}). Dit zijn mogelijk uitgestelde kosten; het overschot is daarom niet vanzelf blijvend.</p>
<h3>3.4 Openstaande posten</h3>
{t_deb}
<p><b>Eetcafé La Brisa</b> is failliet; het restant van {eur(D("386.15"))} is waarschijnlijk niet te innen. <b>Deltashore B.V.</b> heeft nog niets betaald op de bijdrage van 2025.</p>
<p><b>Crediteuren:</b> op 31 december stond alleen de decemberfactuur van Delftvast Advies BV open ({eur(CRED_EIND)}).</p>
<h3>3.5 Contracten</h3>
{tabel(['Contract', 'Leverancier', 'Looptijd', 'Aandachtspunt'], [
    ['VvE-beheer', 'Novaris VvE Diensten BV', 'Per kwartaal', 'Geen'],
    ['Technisch beheer', 'Delftvast Advies BV', 'Per maand', 'Jaarlijks toetsen aan de offerte'],
    ['Toegangspoort', 'GatePro BV', 'Jaarlijks', 'Vervalt januari 2026'],
    ['Verzekeringen', 'Veldhuis Assuranties', 'Jaarlijks', 'Controleer de herbouwwaarde'],
    ['Tuinonderhoud', 'GroenActief Diensten', 'Onbekend', 'Geen overeenkomst aangeleverd'],
    ['Gas en internet', 'Energol BV, NetConnect BV', 'Per maand', 'Geen']])}
<h3>3.6 Reservefonds en onderhoud</h3>
<p>Na de dakvervanging resteert {eur(reserve_eind)}. Zonder MJOP is niet vast te stellen of de jaarlijkse toevoeging voldoende is. Een VvE reserveert op basis van een MJOP, of anders jaarlijks ten minste 0,5% van de herbouwwaarde (artikel 5:126 BW). Advies: laat het MJOP actualiseren en toets de toevoeging daaraan.</p>

<h2>4. Vergelijking 2024 – 2025</h2>
{t_trend}

<h2>5. Advies aan de Algemene Ledenvergadering</h2>
{blok('Jaarrekening en bestuur', 'goed', [
    'De kascommissie adviseert de jaarrekening 2025 goed te keuren.',
    'De kascommissie adviseert het bestuur decharge te verlenen voor het beleid in 2025.'])}
{blok('Besluiten en toezeggingen', 'let', [
    f'Voeg (een deel van) het overschot van {eur(resultaat)} toe aan het reservefonds en laat het MJOP actualiseren.',
    'Vraag het bestuur om toelichting op het tuinonderhoud en de planning voor 2026.',
    f'Besluit over afboeking van {eur(D("386.15"))} (La Brisa) en over de aanmaning van Deltashore B.V.'])}
<div class="hand">Pieter-Jan de Vries<br>Kascommissielid</div>
</body></html>'''

with tempfile.TemporaryDirectory() as tmp:
    bron = pathlib.Path(tmp) / 'rapport.html'
    bron.write_text(html, encoding='utf-8')
    edge = next(p for p in [pathlib.Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'),
                            pathlib.Path(r'C:\Program Files\Microsoft\Edge\Application\msedge.exe')] if p.exists())
    subprocess.run([str(edge), '--headless', '--disable-gpu', '--no-pdf-header-footer',
                    '--virtual-time-budget=10000', f'--user-data-dir={tmp}\\profiel',
                    f'--print-to-pdf={UIT}', bron.as_uri()], check=True, capture_output=True, timeout=120)
print('resultaat', resultaat, 'reserve', reserve_eind, 'facturen', aantal)
