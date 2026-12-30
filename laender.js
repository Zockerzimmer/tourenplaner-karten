// Alle Laenderkarten an einer Stelle. z: Landesnummer, q: Datei bei Geofabrik, bb: Westen, Sueden, Osten, Norden, nb: Verbindung zur Grundkarte ueber eines dieser Laender
const SARD=(a,o)=>o<10.3&&a>38.5;
// Frankreich und Spanien sind geteilt wie Italien. q darf mehrere Dateien nennen, g ist der Name der gemeinsamen Grenze
const KORS=(a,o)=>o>8.2&&a<43.3,FR={z:5,iso:'FR',g:'frankreich',e:'fr.elev',bb:[-5.3,41.2,9.7,51.2],voll:true,f:6},ES={z:8,q:'spain',iso:'ES',e:'ib.elev',bb:[-9.7,35.8,4.5,43.95],voll:true,f:6};
const BAL=(a,o)=>o>.9&&a<40.3,ESN=(a,o)=>!BAL(a,o)&&(a>=41.3&&o>=-2.5||a>=40.5&&o>=0);
module.exports={
at:{z:0,n:'Österreich',t:'Osten und Süden',q:'austria',iso:'AT',e:'elev',bb:[12.7,45.38,17.2,49.08],f:5,nb:[]},
ch:{z:2,n:'Schweiz',t:'fehlender Teil um Genf',q:'switzerland',iso:'CH',e:'ch.elev',bb:[5.85,45.75,8.0,47.6],f:5,nb:[]},
// Italien ist geteilt, damit es am Handy nicht zu schwer wird: Schnitt bei 43,75 und 41,5 Grad Nord, Sardinien fuer sich
itn:{z:3,n:'Italien Nord',q:'italy',iso:'IT',e:'it.elev',bb:[6.55,35.4,18.65,47.15],voll:true,f:5,nb:[],t:'bis Florenz',teil:(a,o)=>a>=43.75},
itm:{z:3,n:'Italien Mitte',q:'italy',iso:'IT',e:'it.elev',bb:[6.55,35.4,18.65,47.15],voll:true,f:5,nb:['itn'],t:'Toskana bis Rom',teil:(a,o)=>a<43.75&&a>=41.5},
its:{z:3,n:'Italien Süd',q:'italy',iso:'IT',e:'it.elev',bb:[6.55,35.4,18.65,47.15],voll:true,f:6,nb:['itm'],t:'Neapel bis Sizilien',teil:(a,o)=>a<41.5&&!SARD(a,o)},
sar:{z:3,n:'Sardinien',q:'italy',iso:'IT',e:'it.elev',bb:[6.55,35.4,18.65,47.15],voll:true,f:5,nb:[],t:'Insel, Anreise mit der Fähre',teil:(a,o)=>a<41.5&&SARD(a,o)},
si:{z:6,n:'Slowenien',q:'slovenia',iso:'SI',e:'elev',bb:[12.7,45.38,17.2,49.08],f:5,nb:['at','itn']},
hr:{z:7,n:'Kroatien',q:'croatia',iso:'HR',e:'hr.elev',bb:[13.3,42.3,19.6,46.65],f:6,nb:['si']},
frs:{...FR,n:'Frankreich Südost',t:'Alpen, Provence, Côte d’Azur',q:['rhone-alpes','provence-alpes-cote-d-azur','languedoc-roussillon','auvergne','bourgogne','franche-comte'],nb:['ch','itn','fro'],teil:(a,o)=>o>=4.2&&a<46.5&&!KORS(a,o)},
fro:{...FR,n:'Frankreich Nordost',t:'Elsass, Vogesen, Jura, Burgund',q:['alsace','lorraine','franche-comte','champagne-ardenne','bourgogne','rhone-alpes','picardie'],nb:[],teil:(a,o)=>o>=4.2&&a>=46.5},
frw:{...FR,n:'Frankreich Südwest',t:'Pyrenäen, Cevennen, Bordeaux Süd',q:['aquitaine','midi-pyrenees','languedoc-roussillon','auvergne','limousin','rhone-alpes'],nb:['frs','frm'],teil:(a,o)=>o<4.2&&a<45},
frm:{...FR,n:'Frankreich Mitte',t:'Auvergne, Limousin, Atlantik',q:['aquitaine','midi-pyrenees','limousin','auvergne','poitou-charentes','centre','bourgogne','pays-de-la-loire','rhone-alpes'],nb:['frs','fro','frw'],teil:(a,o)=>o<4.2&&a>=45&&a<47.2},
frn:{...FR,n:'Frankreich Nordwest',t:'Bretagne, Normandie, Loire',q:['bretagne','basse-normandie','haute-normandie','pays-de-la-loire','centre','picardie','nord-pas-de-calais'],nb:['frm','frp'],teil:(a,o)=>o<1.6&&a>=47.2},
frp:{...FR,n:'Frankreich Nord',t:'Paris bis Lille',q:['ile-de-france','centre','haute-normandie','picardie','nord-pas-de-calais','bourgogne','champagne-ardenne'],nb:['fro','frm'],teil:(a,o)=>o>=1.6&&o<4.2&&a>=47.2},
kor:{...FR,n:'Korsika',t:'Insel, Anreise mit der Fähre',q:['corse'],nb:[],teil:KORS},
esn:{...ES,n:'Spanien Nordost',t:'Pyrenäen, Katalonien, Baskenland Ost',nb:['frw'],teil:ESN},
esw:{...ES,n:'Spanien Nordwest',t:'Picos de Europa, Galicien',nb:['esn'],teil:(a,o)=>a>=41.3&&o<-2.5},
esm:{...ES,n:'Spanien Mitte',t:'Madrid bis Valencia',nb:['esn','esw'],teil:(a,o)=>a>=38.7&&a<41.3&&!ESN(a,o)&&!BAL(a,o)},
ess:{...ES,n:'Spanien Süd',t:'Andalusien, Murcia',nb:['esm','pt'],teil:(a,o)=>a<38.7&&!BAL(a,o)},
bal:{...ES,n:'Balearen',t:'Mallorca, Ibiza, Menorca',f:5,nb:[],teil:BAL},
pt:{z:9,n:'Portugal',t:'Festland',q:'portugal',iso:'PT',e:'ib.elev',bb:ES.bb,voll:true,f:6,nb:['esw','esm','ess'],teil:(a,o)=>o>-10&&a>36}};
for(const p of Object.values(module.exports)){p.g=p.g||p.q;p.Q=[].concat(p.q)}
