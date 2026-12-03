import fs from'node:fs';
const[$V,$D,$R,$N,$A,$U,$C]='VALUE! DIV/0! REF! NAME? N/A NUM! CIRC!'.split(' ').map(s=>'\x01#'+s);
function e(x){throw x}
const E=v=>v?.[0]=='\x01';
const D0=-2209161600000;
const sr=(y,m,d)=>y<1900|y>9999?e($U):(Date.UTC(y,m-1,d)-D0)/864e5;
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
let G;
const V=x=>x?.call?x():x;
const vl=x=>{x=V(x);if(!Array.isArray(x))return x;return x[1]==x[3]&x[2]==x[4]?G(x[1],x[2]):e($V)};
const N=v=>{v=vl(v);let m;return typeof v=='number'?v:v===null?0:typeof v=='boolean'?v?1:0:(m=NT.exec(v))?+m[1]/(m[2]?100:1):e($V)};
const T=v=>{v=vl(v);return typeof v=='string'?v:v===null?'':typeof v=='boolean'?(v?'TRUE':'FALSE'):v==0?'0':''+(+v.toPrecision(15))};
const L=v=>{v=vl(v);return typeof v=='boolean'?v:v===null?false:typeof v=='number'?v!=0:(v=v.toUpperCase())=='TRUE'?true:v=='FALSE'?false:e($V)};
const K=v=>v===+v?0:v.charAt?1:2;
const z=(a,b)=>a===null?b===+b?0:b&&b.charAt?'':false:a;
const O=(a,b)=>{a=z(a,b);b=z(b,a);const x=K(a),y=K(b);if(x!=y)return(x>y)-(x<y);if(x==1){a=a.toLowerCase(),b=b.toLowerCase();return(a>b)-(a<b)}return(a>b)-(a<b)};
const fi=x=>isFinite(x)?x:e($U);
const tr=Math.trunc;
const tg=(c,r)=>{try{return G(c,r)}catch(x){return x}};
const cs=(q,s)=>{let o=[],[,a,b,c,d]=q;for(let r=b;r<=d;r++)for(let x=a;x<=c;x++)o.push(s?tg(x,r):G(x,r));return o};
const nm=a=>{let o=[];for(const x of a){let v=V(x);if(Array.isArray(v))o.push(...cs(v).filter(w=>typeof w=='number'));else o.push(N(v))}return o};
const sm=a=>{let x=nm(a);return[x.reduce((s,v)=>s+v,0),x.length]};
const mm=(a,c)=>{let x=nm(a);return x.reduce((m,v)=>c?v<m?v:m:v>m?v:m,x[0]||0)};
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){let x=l[k];if(x===null|v===null|E(x)|E(v)|K(x)!=K(v))continue;let o=O(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const sd=(a,l)=>{if(a.length<1|a.length>2)e($V);const t=T(a[0]);const n=a.length>1?tr(N(a[1])):1;if(n<0)e($V);return l?t.slice(0,n):t.slice(-n||t.length)};
const l1=a=>{if(a.length!=1)e($V);return a[0]};
const rg=n=>n>=61&n<=2958465?n:e($U);
const pt=(a,k)=>{let s=new Date(D0+rg(tr(N(l1(a))))*864e5).toISOString();return[+s.slice(0,4),+s.slice(5,7),+s.slice(8,10)][k]};
const LU=(a,n)=>{if(a.length<n|a.length>n+1)e($V);let v=vl(a[0]),q=V(a[1]);if(v===null)e($A);if(!Array.isArray(q))e($V);return[v,q]};
const F={
SUM:a=>fi(sm(a)[0]),
AVERAGE:a=>{let r=sm(a);if(!r[1])e($D);return fi(r[0]/r[1])},
MIN:a=>mm(a,1),
MAX:a=>mm(a,0),
COUNT(a){let n=0;for(const x of a){let v=V(x);if(Array.isArray(v))for(const w of cs(v,1))typeof w=='number'&&n++;else(typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&NT.test(v))&&n++}return n},
IF(a){if(a.length<2|a.length>3)e($V);return L(a[0])?V(a[1]):a.length>2?V(a[2]):false},
VLOOKUP(a){const[v,q]=LU(a,3);const c=tr(N(a[2]));const p=a.length>3?L(a[3]):true;if(c<1)e($V);if(c>q[3]-q[1]+1)e($R);const k=lk(v,cs([0,q[1],q[2],q[1],q[4]],1),p?1:0);if(k<0)e($A);return G(q[1]+c-1,q[2]+k)},
INDEX(a){if(a.length<2|a.length>3)e($V);const q=V(a[0]);if(!Array.isArray(q))e($V);let r=tr(N(a[1])),c=a.length>2?tr(N(a[2])):1;if(a.length<3&q[2]==q[4]&q[3]>q[1]){c=r;r=1}if(r<1|c<1)e($V);if(r>q[4]-q[2]+1|c>q[3]-q[1]+1)e($R);return G(q[1]+c-1,q[2]+r-1)},
MATCH(a){const[v,q]=LU(a,2);let t=a.length>2?Math.sign(tr(N(a[2]))):1;if(q[2]!=q[4]&q[1]!=q[3])e($A);const k=lk(v,cs(q,1),t);if(k<0)e($A);return k+1},
CONCAT:a=>a.map(x=>{let v=V(x);return Array.isArray(v)?cs(v).map(T).join(''):T(v)}).join(''),
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:a=>T(l1(a)).length,
DATE(a){if(a.length!=3)e($V);return rg(sr(...a.map(x=>tr(N(x)))))},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2),
};
const ap=(op,a,b)=>{
if(op=='&')return T(a)+T(b);
if('<=>'.includes(op[0])){a=vl(a);b=vl(b);const o=O(a,b);return{'=':!o,'<>':!!o,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
const x=N(a),y=N(b);
if(op=='^'){if(x==0&&y<=0)e(y==0?$U:$D);return fi(x**y)}
return fi({'+':x+y,'-':x-y,'*':x*y,'/':y?x/y:e($D)}[op])};
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const rf=p=>{let q=p.replaceAll('$','').split(':'),a=q[0].charCodeAt(0)-64,b=+q[0].slice(1);if(q.length<2)return['g',a,b,a,b];let c=q[1].charCodeAt(0)-64,d=+q[1].slice(1);return['g',Math.min(a,c),Math.min(b,d),Math.max(a,c),Math.max(b,d)]};
const tk=s=>{let o=[],a=0;TR.lastIndex=0;while(a<s.length){let m=TR.exec(s);if(!m){if(!s.slice(a).trim())break;e($V)}a=TR.lastIndex;o.push(m[1]?['n',+m[1]]:m[2]?['n',m[2].slice(1,-1).replaceAll('""','"')]:m[3]?rf(m[3]):m[4]?['w',m[4].toUpperCase()]:['o',m[5]])}return o};
const ps=s=>{
const t=tk(s);
let i=0;
const S=v=>t[i]?.[0]=='o'&&t[i][1]==v;
const X=v=>{if(!S(v))e($V);i++};
const PR={'^':4,'*':3,'/':3,'+':2,'-':2,'&':1,'=':0,'<>':0,'<':0,'>':0,'<=':0,'>=':0};
const C=(m=0)=>{let a=Q();while(t[i]&&t[i][0]=='o'&&PR[t[i][1]]>=m){let p=t[i++][1],b=C(PR[p]+1),q=a;a=()=>ap(p,q,b)}return a};
const P=()=>{let x=t[i++];if(!x)e($V);if(x[0]=='o'){if(x[1]!='(')e($V);const v=C();X(')');return v}if(x[0]=='n')return()=>x[1];if(x[0]=='g')return x;if(S('(')){if(!F[x[1]])e($N);i++;const a=[];if(!S(')')){a.push(C());while(S(',')){i++;a.push(C())}}X(')');return()=>F[x[1]](a)}return()=>x[1]=='TRUE'?true:x[1]=='FALSE'?false:e($N)};
const U=()=>{if(S('-')|S('+')){const op=t[i++][1],a=U();return()=>{const v=V(a);return op=='+'?vl(v):-N(v)||0}}return P()};
const Q=()=>{let a=U();while(S('%')){i++;const q=a;a=()=>N(q)/100}return a};
const r=C();
if(t[i])e($V);
return r};
const cf=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
const bs=c=>{
const at=[];
for(const[,a,b,s]of c){let f=s[0]=='=';at[b*32+a]={c:a,r:b,f,s:f?s.slice(1):null,v:f?undefined:cf(s)}}
const fs=at.filter(x=>x.f);
const dp=new Map();
for(const x of fs){const s=new Set();for(const t of tk(x.s))if(t[0]=='g')for(const y of fs)if(y.c>=t[1]&y.c<=t[3]&y.r>=t[2]&y.r<=t[4])s.add(y);dp.set(x,s)}
const cy=new Set();
for(const x of fs){let sn=new Set([x]),st=[...dp.get(x)],w;while(w=st.pop()){if(w==x){cy.add(x);break}if(!sn.has(w)){sn.add(w);st.push(...dp.get(w))}}}
const gv=(c,r)=>{
let x=at[r*32+c];
if(x===undefined)return null;
if(!x.f)return x.v;
if(cy.has(x))e($C);
if(x.v!==undefined)return E(x.v)?e(x.v):x.v;
try{x.v=vl(ps(x.s))??0}catch(q){throw x.v=q}
return x.v};
G=gv;
return gv};
const fm=v=>E(v)?v.slice(1):v===true?'TRUE':v===false?'FALSE':typeof v=='string'?JSON.stringify(v):v===null?0:v;
const{MAKEFUN_INPUT_DIR:A='/input',MAKEFUN_OUTPUT_DIR:B='/output'}=process.env;
for(const id of fs.readdirSync(A).sort()){
const t=fs.readFileSync(A+'/'+id+'/workbook.txt','utf8'),c=[];
for(const l of t.split('\n')){if(l){const[n,s]=l.split('\t');c.push([n,n.charCodeAt(0)-64,+n.slice(1),s])}}
const g=bs(c);fs.mkdirSync(B+'/'+id,{recursive:true});let o='';
for(const[n,a,b,s]of c)if(s[0]=='='){let v;try{v=g(a,b)}catch(q){v=q}o+=n+'\t'+fm(v)+'\n'}
fs.writeFileSync(B+'/'+id+'/values.txt',o)}
