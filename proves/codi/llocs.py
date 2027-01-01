# Genera proves/llocs.js (llibreries i biblioteques). Ús: python3 llocs.py CARPETA, amb els JSON de dades obertes de la Generalitat:
#   lli.json = analisi.transparenciacatalunya.cat/resource/kgek-zg4b (llibreries acreditades)
#   pub.json = .../48s6-82h2 amb tipus='Biblioteques' i subtipus 'Pública%'   ·   bib.json = .../8gmd-gz7i, categoria Biblioteques (contactes al dia)
import json,re,sys,os
d=sys.argv[1];J=lambda f:json.load(open(os.path.join(d,f)))
n=lambda s:re.sub(r'\W+','',(s or '').lower())
def tel(t):
    t=re.sub(r'\D','',t or '');return f'{t[:3]} {t[3:6]} {t[6:]}' if len(t)==9 else ''
def art(s): # «Vendrell, el» -> «el Vendrell»
    m=re.match(r"(.+), (el|la|els|les|l'|l’)$",(s or '').strip(),re.I)
    return s.strip() if not m else m[2].lower()+('' if m[2][-1] in"'’" else ' ')+m[1]
MIN={'de','del','dels','la','les','el','els','i','a','al','d','l','en','s','n','per','y'}
def cap(s):
    if s!=s.upper():return s.strip()
    out=[];first=True
    for w in re.split(r"([\s'’\-.\"(),/@·]+)",s.lower()):
        if re.match(r"\w",w):
            if re.fullmatch(r'[ivx]{2,}',w):w=w.upper()
            elif first or w not in MIN:w=w[0].upper()+w[1:]
            first=False
        out.append(w)
    return re.sub(r"Biblio@Ccés",'Biblio@ccés',''.join(out)).replace('L·L','l·l').strip()
def web(u):
    u=(u or {}).get('url','') if isinstance(u,dict) else (u or '')
    return u if re.match(r'https?://[^\s]+$',u) else ''
def mail(m):
    m=(m or '').strip();return m if re.fullmatch(r'[^\s@;,]+@[^\s@;,]+\.\w+',m) else ''
R=[]
def add(*r):R.append([re.sub(r'\s+',' ',str(x or '')).replace('\x92','’').replace("'",'’') for x in r])
for x in J('lli.json'):
    add('L',x['llibreria'],art(x['municipi']),x['comarca'],x.get('adreca'),tel(x.get('telefon')),mail(x.get('adreca_electronica')),web(x.get('web')),'')
# Llibreries afegides a mà, només amb dades d'una font pròpia o institucional. Consultades l'1 de gener de 2027.
AP,G,BP='Alt Penedès','Garraf','Baix Penedès';VF,VG='Vilafranca del Penedès','Vilanova i la Geltrú'
for r in [
 ("Llibreria L'Odissea",VF,AP,'C/ de la Font, 26','938 181 473','llibreria@lodissea.com','https://www.lodissea.com/'), # web pròpia
 ('La Cultural',VF,AP,'C/ de Sant Joan, 12','938 920 848','info@llibrerialacultural.cat','https://www.llibrerialacultural.com/'), # web pròpia
 ('Abacus Vilafranca',VF,AP,'C/ de la Parellada, 18 B','','vilafranca@abacus.coop','https://www.abacus.coop/'), # web pròpia; telèfon contradictori entre fonts
 ('Llibreria Sellarès',VF,AP,'','','',''), # consta al directori de l'Ajuntament; contacte no confirmat
 ('Llibreria Montse',VF,AP,'','','',''), # ídem
 ('Llibreria Jepi',"Sant Sadurní d'Anoia",AP,'Pl. de Pau Casals, 16','938 912 357','jepi@llibreriajepi.com','https://www.llibreriajepi.com/'), # web pròpia i CPNL
 ('Abacus Vilanova',VG,G,'Pl. de la Mediterrània, 8','938 106 720','','https://www.abacus.coop/'), # directori de l'Ajuntament
 ('Re-Read Vilanova',VG,G,'C/ de la Llibertat, 1 B','932 221 621','',''), # ídem
 ('Pow! Còmics',VG,G,'C/ dels Caputxins, 42','937 098 306','',''), # ídem
 ('La Guarida del Otaku',VG,G,'C/ de Sant Pau, 20','936 777 389','',''), # ídem
 ('Llibreria Mitjans','el Vendrell',BP,'','977 660 825','jmitjansllibres@telefonica.net',''), # directori de CEGAL; adreça contradictòria
 ('Llibreria Papiol','Calafell',BP,'Pg. Marítim Sant Joan de Déu, 40','977 692 540','','')]: # CPNL
    add('L',*r,'')
viu={(n(x['nom']),n(x['poblacio'])):x for x in J('bib.json')};sense=0
for x in J('pub.json'):
    v=viu.get((n(x['nom']),n(x['municipi'])));sense+=not v;v=v or {}
    add('B',cap(x['nom']),art(x['municipi']),x['comarca'],v.get('via') or x.get('adre_a'),tel(v.get('telefon1') or x.get('tel_fon')),mail(v.get('email') or x.get('adre_a_electr_nica')),web(v.get('web')) or web(x.get('adre_a_web')),'1' if x['id_prov_ncia']=='08' else '')
R.sort(key=lambda r:(r[0]!='L',n(r[2]),n(r[1])))
t='\n'.join('\t'.join(r) for r in R);assert '`' not in t and '\\' not in t and '${' not in t
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','llocs.js'),'w').write('window.LLOCS=`'+t+'`;\n')
print(len(R),sum(r[0]=='L' for r in R),'sense contacte viu',sense,len(t))
