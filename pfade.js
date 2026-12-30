// Welche Rohdateien braucht ein Gebiet, und wo liegen sie bei Geofabrik?  node pfade.js <datei>  |  node pfade.js --quellen <gebiet>
const L=require('./laender.js'),BASIS=['liechtenstein','austria','switzerland','baden-wuerttemberg','bayern','alsace','lorraine','franche-comte','nord-est','nord-ovest'];
const DE=new Set(Object.values(L).filter(l=>l.iso==='DE').flatMap(l=>l.Q)),GB=['england','scotland','wales'];
const FR=new Set(Object.values(L).filter(l=>l.iso==='FR').flatMap(l=>l.Q).filter(q=>q!=='monaco')),pfad=n=>FR.has(n)?'europe/france/'+n:GB.includes(n)?'europe/united-kingdom/'+n:DE.has(n)?'europe/germany/'+n:n.startsWith('nord-')&&!FR.has(n)?'europe/italy/'+n:'europe/'+n;
const[a,b]=process.argv.slice(2);if(a==='--quellen'){const q=b==='basis'?BASIS:L[b]&&L[b].Q;if(!q)throw Error('Unbekanntes Gebiet '+b);console.log(q.join(' '))}else console.log(pfad(a));
