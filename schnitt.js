// Zuschnitt der Grundkarte „Alpen und Bodensee“, eine Stelle fuer alle Bauteile. Sued, Nord, West, Ost in Grad
const R=[45.3,49.05,7.2,13.2],F=[46.6,47.9,9,13],K=[46.5,48.2,8.5,13.2];
const drin=(b,a,o,km=0)=>a>=b[0]-km/111.2&&a<=b[1]+km/111.2&&o>=b[2]-km/75.6&&o<=b[3]+km/75.6;
// grund: gehoert zur Grundkarte (km: Rand dazu). wohn: mit Wohnstrassen. klein: alle kleinen Strassen, auch gerade
module.exports={grund:(a,o,km)=>drin(R,a,o,km),wohn:(a,o)=>drin(F,a,o),klein:(a,o)=>drin(K,a,o),R};
