// Prueft ein gebautes Gebiet und legt die Dateien mit Pruefsumme im Namen nach aus/
const fs=require('fs'),z=require('zlib'),K=process.argv[2],B=K==='basis',L=require('./laender.js')[K],EN=require('./engine.js'),R=f=>fs.readFileSync(f);
// Dieselbe Pruefsumme wie in der App
const fp=u=>{let a=0x811c9dc5,b=u.length>>>0;for(let i=0;i<u.length;i++){a=Math.imul(a^u[i],0x01000193);b=(Math.imul(b,31)+u[i])|0}return(a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')};
const netz=B?'tag/netz.bin.gz':'pak/'+K+'.bin.gz',o=B?'grund':K,u=z.gunzipSync(R(netz)),D=EN.Netz(u.buffer.slice(u.byteOffset,u.byteOffset+u.length)),km=Math.round(D.l.reduce((a,b)=>a+b,0)/1000);
const muss=(b,t)=>{if(!b)throw Error(K+': '+t)};muss(D.N>1000&&km>300,'zu wenige Strassen ('+D.N+', '+km+' km)');muss(D.orte.length>20,'zu wenige Orte');muss(D.tank.length>5,'zu wenige Tankstellen');muss(D.spur&&D.schild&&D.zonen,'Spuren oder Schilder fehlen');if(!B)muss(D.land===K&&D.rn.length>0&&D.berg&&D.extra,'Beilagen oder Anschluesse fehlen');
let kern=R(netz);if(B){const l=[kern,R('tag/extra.json.gz'),R('tag/relief.png')],k=Buffer.from(JSON.stringify({box:JSON.parse(R('tag/relief.json')),l:l.map(b=>b.length)})),q=Buffer.alloc(4);q.writeUInt32LE(k.length);kern=Buffer.concat([q,k,...l])}
const E={k:o,km,abschnitte:D.N,orte:D.orte.length,tank:D.tank.length};fs.mkdirSync('aus',{recursive:true});for(const[n,p,b]of[['karte',B?'grund':'land-'+K,kern],['ort','orte-'+o,R('orte/'+o+'.bin.gz')],['hoehe','hoehe-'+o,R('hoehe/'+o+'.bin.gz')]]){const v=fp(b);E[n]={b:b.length,v,d:p+'-'+v+'.bin'};fs.writeFileSync('aus/'+E[n].d,b)}
if(L)Object.assign(E,{n:L.n,t:L.t,nb:L.nb});fs.writeFileSync('aus/'+o+'.json',JSON.stringify(E));console.log('gut',K,km,'km',D.N,'Abschnitte',(kern.length/1e6).toFixed(2),'MB');
