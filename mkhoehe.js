// node mkhoehe.js grund|<land>: Hoehe je Zelle (0,002 x 0,003 Grad), nur wo Strassen sind -> hoehe/<k>.bin.gz
const fs=require('fs'),z=require('zlib'),K=process.argv[2],LAE=require('./laender.js'),L=LAE[K],e=L?'pak/'+L.e:'tag/elev';
const EN=require('./engine.js'),zb=z.gunzipSync(fs.readFileSync(L?'pak/'+K+'.bin.gz':'tag/netz.bin.gz')),D=EN.Netz(zb.buffer.slice(zb.byteOffset,zb.byteOffset+zb.length));
const E=JSON.parse(fs.readFileSync(e+'.json')),fd=fs.openSync(e+'.bin','r'),Hz=fs.fstatSync(fd).size/2/E.W,R=new Map(),N=2**E.Z;
const reihe=y=>{let r=R.get(y);if(!r){r=new Int16Array(E.W);fs.readSync(fd,new Uint8Array(r.buffer),0,E.W*2,y*E.W*2);R.set(y,r)}return r};
const h=(a,o)=>{const X=((o+180)/360*N-E.x0)*256,Y=((1-Math.asinh(Math.tan(a*Math.PI/180))/Math.PI)/2*N-E.y0)*256,x=Math.floor(X),y=Math.floor(Y),u=X-x,v=Y-y;if(x<0||y<0||x>=E.W-1||y>=Hz-1)return null;const p=reihe(y),q=reihe(y+1);return(p[x]*(1-u)+p[x+1]*u)*(1-v)+(q[x]*(1-u)+q[x+1]*u)*v};
// Raster wie in hoehe.js
const hoeKey=(a,o)=>{const r=Math.floor((a-34)/.002),c=Math.floor((o+11)/.003);return c<0?(r+40000)*12000+c+12000:c<12000?r*12000+c:(r+20000)*12000+c-12000};
const m=new Map();let fehlt=0;const punkt=(a,o)=>{const t=h(a,o);if(t===null){fehlt++;return}const k=hoeKey(a,o),c=m.get(k);if(c){c[0]+=t;c[1]++}else m.set(k,[t,1])};
for(let i=0;i<D.N;i++)for(let j=D.go[i];j<D.go[i+1];j++){const a=D.la[j]/1e5,o=D.lo[j]/1e5;punkt(a,o);if(j>D.go[i]){const b=D.la[j-1]/1e5,c=D.lo[j-1]/1e5,n=Math.floor(Math.hypot(a-b,(o-c)*.7)*111195/90);for(let s=1;s<=n;s++)punkt(b+(a-b)*s/(n+1),c+(o-c)*s/(n+1))}}
const S=[...m].sort((a,b)=>a[0]-b[0]),k=[],w=[],vi=(A,v)=>{while(v>127){A.push(v&127|128);v>>>=7}A.push(v)};let a=0,b=0;for(const[q,[s,n]]of S){vi(k,q-a);a=q;const v=Math.round(Math.max(0,s/n)/3);const d=v-b;vi(w,d<0?-2*d-1:2*d);b=v}
const kopf=Buffer.alloc(8);kopf.writeUInt32LE(S.length);kopf.writeUInt32LE(k.length,4);const g=z.gzipSync(Buffer.concat([kopf,Buffer.from(k),Buffer.from(w)]),{level:9});fs.writeFileSync('hoehe/'+K+'.bin.gz',g);console.log(K,S.length,'Zellen',(g.length/1e6).toFixed(2),'MB ohne Hoehe',fehlt);
