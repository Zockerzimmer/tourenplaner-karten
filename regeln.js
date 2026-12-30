// Auswertung zeitweiser Sperren (OSM "conditional"). Ergebnis je Regel: true / false / null (unklar)
const REG=(()=>{const MO={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12},WD={su:0,mo:1,tu:2,we:3,th:4,fr:5,sa:6};
const easter=y=>{const a=y%19,b=y/100|0,c=y%100,d=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,e=(32+2*(b%4)+2*(c/4|0)-d-c%4)%7,f=d+e-7*((a+11*d+22*e)/451|0)+114;return new Date(y,(f/31|0)-1,f%31+1)};
const ph=d=>{const y=d.getFullYear(),k=(d.getMonth()+1)*100+d.getDate(),o=Math.round((new Date(y,d.getMonth(),d.getDate())-easter(y))/864e5);return[101,106,501,815,1101,1208,1225,1226].includes(k)||[1,39,50,60].includes(o)};
const min=s=>{const[a,b]=s.split(':');return a*60+ +b};
function teil(s,d,M){ // ein UND-Glied
 s=s.trim().replace(/^\(|\)$/g,'').trim();const l=s.toLowerCase().replace(/,(\d)(?!\d*:)/g,'.$1');let m;
 if(/^(stationary_noise ?)?>=? ?95 ?(db.*)?$/.test(l))return M.laut==null?null:M.laut>95;
 if(m=l.match(/^displacement ?([<>]=?) ?(\d+)/))return cmp(M.ccm,m[1],+m[2]);
 if(m=l.match(/^(?:weight|maxweight|weightrating|gross_weight) ?([<>]=?) ?([\d.]+)/))return cmp(M.t,m[1],+m[2]);
 if(m=l.match(/^(length|width|height|axleload|wheels|axles|trailers|occupants) ?([<>]=?|=)/))return m[2][0]==='>'?false:null;
 if(/^(fuel ?!?=|emissions ?[<>=]|hazmat)/.test(l))return false;
 if(l==='winter')return[12,1,2,3].includes(d.getMonth()+1)?true:false;
 if(/^(destination|agricultural|forestry|delivery|residents?|permit|emergency|disabled|hgv|bus|psv|taxi|school|employees|customers|private)$/.test(l))return false;
 if(/snow|ice|wet|sign|avalanche|reserv|"/.test(l))return null;
 return zeit(l,d)}
const cmp=(a,o,b)=>o==='<'?a<b:o==='<='?a<=b:o==='>'?a>b:a>=b;
function zeit(l,d){ // Teilmenge der opening_hours-Syntax
 l=l.replace(/\bmo-su\b/g,'').replace(/–/g,'-').replace(/\b(jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)(uary|ruary|ch|il|e|y|ust|tember|ober|ember)\b/g,'$1').replace(/\b(\d{4})-(\d\d)-(\d\d)\b/g,(q,a,b,c)=>a+' '+Object.keys(MO)[b-1]+' '+ +c).replace(/\b(\d{1,2}) ([a-z]{3}) (\d{4})\b/g,(q,a,b,c)=>MO[b]?c+' '+b+' '+a:q).replace(/^\(?([a-z]{3}) (\d{1,2}) (\d{4}) ?- ?([a-z]{3}) (\d{1,2}) (\d{4})/,(q,a,b,c,e,f,g)=>MO[a]&&MO[e]?c+' '+a+' '+b+'-'+g+' '+e+' '+f:q).replace(/^(\d{1,2}) ([a-z]{3}) ?- ?(\d{1,2}) ([a-z]{3})\b(?! ?\d)/,(q,a,b,c,e)=>MO[b]&&MO[e]?b+' '+a+'-'+e+' '+c:q);const y=d.getFullYear(),now=d.getHours()*60+d.getMinutes(),md=(d.getMonth()+1)*100+d.getDate();let day=null,any=false,s=l;
 const off=/\b(ph|sh)\s+off\b/;if(off.test(s))s=s.replace(/;?\s*(ph|sh)\s+off/g,'');
 let m,dates=[],rest=s;
 // Datum mit Jahr
 rest=rest.replace(/(\d{4}) ([a-z]{3})\s*-\s*(\d{4}) ([a-z]{3})(?! ?\d)/g,(q,y1,m1,y2,m2)=>{if(!MO[m1]||!MO[m2])return q;const c=y*100+d.getMonth()+1;dates.push(c>=+y1*100+MO[m1]&&c<=+y2*100+MO[m2]);return' '});
 rest=rest.replace(/(\d{4}) ([a-z]{3}) (\d{1,2})(?: \d\d:\d\d)?\s*-\s*(?:(\d{4}) )?(?:([a-z]{3}) )?(\d{1,2})(?!\d*:)(?: \d\d:\d\d(?!-))?/g,(q,y1,m1,d1,y2,m2,d2)=>{if(!MO[m1])return q;const a=+y1*1e4+MO[m1]*100+ +d1,b=(+(y2||y1))*1e4+(MO[m2]||MO[m1])*100+ +d2,c=y*1e4+md;dates.push(c>=a&&c<=b);return' '});
 rest=rest.replace(/(\d{4}) ([a-z]{3}) (\d{1,2})(?!\d*:)/g,(q,y1,m1,d1)=>{dates.push(+y1===y&&md===MO[m1]*100+ +d1);return' '});
 // Datum ohne Jahr, auch ueber den Jahreswechsel
 rest=rest.replace(/\b([a-z]{3}) (\d{1,2})\s*-\s*(?:([a-z]{3}) )?(\d{1,2})(?!\d*:)/g,(q,m1,d1,m2,d2)=>{if(!MO[m1])return q;const a=MO[m1]*100+ +d1,b=(MO[m2]||MO[m1])*100+ +d2;dates.push(a<=b?md>=a&&md<=b:md>=a||md<=b);return' '});
 rest=rest.replace(/\b([a-z]{3})\s*-\s*([a-z]{3})\b/g,(q,m1,m2)=>{if(!MO[m1]||!MO[m2])return q;const a=MO[m1],b=MO[m2],c=d.getMonth()+1;dates.push(a<=b?c>=a&&c<=b:c>=a||c<=b);return' '});
 rest=rest.replace(/\bweek (\d+)\s*-\s*(\d+)/g,(q,a,b)=>{const t=new Date(y,d.getMonth(),d.getDate()+4-(d.getDay()||7)),w=Math.ceil(((t-new Date(t.getFullYear(),0,1))/864e5+1)/7);dates.push(+a<=+b?w>=a&&w<=b:w>=a||w<=b);return' '});
 rest=rest.replace(/\b([a-z]{3})\b/g,(q,m1)=>{if(!MO[m1])return q;dates.push(d.getMonth()+1===MO[m1]);return' '});
 // Uhrzeiten
 const T=[];rest=rest.replace(/(\d{1,2}:\d\d)\s*-\s*(\d{1,2}:\d\d)/g,(q,a,b)=>{T.push([min(a),min(b)]);return' '});
 // Wochentage und Feiertage
 let wd=null;const W=(q)=>{wd=wd||q};rest=rest.replace(/\b(su|mo|tu|we|th|fr|sa)\s*-\s*(su|mo|tu|we|th|fr|sa)\b/g,(q,a,b)=>{const c=d.getDay(),i=WD[a],j=WD[b];wd=wd||(i<=j?c>=i&&c<=j:c>=i||c<=j);return' '});
 rest=rest.replace(/\b(su|mo|tu|we|th|fr|sa|ph)\b/g,(q,a)=>{wd=wd||(a==='ph'?ph(d):d.getDay()===WD[a]);return' '});
 if(/[a-z0-9]/.test(rest))return null;
 if(!dates.length&&!T.length&&wd===null)return null;
 if(dates.length&&!dates.some(Boolean))return false;if(wd===false)return false;
 if(T.length)return T.some(([a,b])=>a<b?now>=a&&now<b:now>=a||now<b);return true}
const bed=(s,d,M)=>{s=s.replace(/sundays and (public )?holidays/i,'Su,PH');const R=s.split(/\s+and\s+/i).flatMap(p=>[/^\s*\(?[^;]*$/.test(p)?teil(p,d,M):p.split(';').map(q=>q.trim()).filter(Boolean).map(q=>teil(q,d,M)).reduce((a,b)=>a===true||b===true?true:a===null||b===null?null:false,false)]);return R.includes(false)?false:R.includes(null)?null:true};
// Liste "wert @ (bedingung); wert @ bedingung" zerlegen
function zerlege(v){const out=[];let t=0,q='';for(const c of v+';'){if(c==='(')t++;if(c===')')t--;if(c===';'&&t<=0){out.push(q);q=''}else q+=c}const R=[];for(const p of out){const i=p.indexOf('@');if(i<0){if(R.length&&p.trim())R.at(-1)[1]+=';'+p;continue}R.push([p.slice(0,i).trim().toLowerCase(),p.slice(i+1).trim().replace(/^\((.*)\)$/s,'$1')])}return R}
// Liefert 'zu' | 'anlieger' | 'unklar' | 'offen' | null(keine Regel greift)
function wert(v,d,M){let r=null;for(const [w,b] of zerlege(v)){const e=bed(b,d,M);if(e===false)continue;const k=/^(yes|designated|permissive|official)$/.test(w)?'offen':/^(destination|residents?)$/.test(w)?'anlieger':'zu';if(e===null){if(k!=='offen'&&!r)r='unklar'}else r=k}return r}
return{wert,zerlege,bed,ph}})();
if(typeof module!=='undefined')module.exports=REG;
