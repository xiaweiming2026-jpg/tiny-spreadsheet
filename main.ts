import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
const V='#VALUE!',N='#NUM!',D='#DIV/0!',A='#N/A',R='#REF!',C='#CIRC!';
function fail(e){throw e}
function num(v){
 if(typeof v!=='string')return +v;
 const m=/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(%?)$/i.exec(v.trim());
 return m?+m[1]/(m[2]?100:1):fail(V);
}
const fin=n=>Number.isFinite(n)?n:fail(N);
function bool(v){
 if(typeof v!=='string')return v!==null&&v!==false&&v!==0;
 v=v.toUpperCase();
 return v==='TRUE'||(v==='FALSE'?false:fail(V));
}
const tf=v=>v?'TRUE':'FALSE';
const text=v=>v===null?'':typeof v==='number'?''+ +v.toPrecision(15):typeof v==='boolean'?tf(v):v;
const rank=v=>typeof v==='number'?0:typeof v==='string'?1:2;
function compare(a,b){
 a??=[0,'',false][rank(b)];
 b??=[0,'',false][rank(a)];
 const d=rank(a)-rank(b);
 if(d)return sign(d);
 if(typeof a==='string'){a=a.toLowerCase();b=b.toLowerCase()}
 return a<b?-1:a>b?1:0;
}
const prec={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const addr=s=>[s.charCodeAt(0)-65,+s.slice(1)];
const key=(c,r)=>26*r+c;
const box=a=>Array.isArray(a)&&typeof a[0]==='number';
function parse(src,refs){
 const ts=[...src.matchAll(/\d+(?:\.\d+)?|"(?:[^"]|"")*"|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|[A-Za-z_][A-Za-z0-9_.]*|<>|[<>]=?|[-+*/^&=%(),]/g)];
 let i=0;
 function expr(lev=1){
  const [t,ref]=ts[i++];
  let a;
  if(/^\d/.test(t))a=+t;
  else if(t[0]==='"')a=t.slice(1,-1).replaceAll('""','"');
  else if(ref){
   const [p,q]=ref.replaceAll('$','').split(':');
   const [c,r]=addr(p),[x,y]=addr(q||p);
   a=[min(c,x),min(r,y),max(c,x),max(r,y),!!q];
   refs.push(a);
  }else if(/^\w/.test(t)){
   const w=t.toUpperCase();
   if(ts[i]?.[0]==='('){
    i++;
    a=[w];
    if(ts[i][0]!==')')do{a.push(expr())}while(ts[i][0]===','&&++i);
    i++;
   }else a=w==='TRUE'||w==='FALSE'?w==='TRUE':['?'];
  }else if(t==='('){a=expr();i++}
  else a=['u'+t,expr(7)];
  while(lev<=6&&ts[i]?.[0]==='%'){i++;a=['%',a]}
  while(prec[ts[i]?.[0]]>=lev){
   const p=ts[i++][0];
   a=[p,a,expr(prec[p]+1)];
  }
  return a;
 }
 return expr();
}
const {floor,min,max,trunc,sign}=Math;
const arity={IF:12,INDEX:12,MATCH:12,VLOOKUP:24,LEFT:6,RIGHT:6,LEN:2,DATE:8,YEAR:2,MONTH:2,DAY:2};
function date(y,m,d){
 if(y<1900||y>9999)fail(N);
 const months=y*12+(m-1);
 y=floor(months/12);
 m=months-y*12+1;
 y-=+(m<=2);
 const era=floor(y/400), z=y-era*400;
 return day(era*146097+(z*365+floor(z/4)-floor(z/100)+floor((153*(m+(m>2?-3:9))+2)/5))-719468+(d-1)+25569);
}
const day=n=>n<61||n>2958465?fail(N):n;
function* cells([c,r,C,R]){
 for(;r<=R;r++)for(let x=c;x<=C;x++)yield key(x,r);
}
function ev(a,read,vals){
 if(!Array.isArray(a))return a;
 if(typeof a[0]==='number')return a[4]?fail(V):read(key(...a));
 const op=a[0],len=a.length-1;
 const v=i=>ev(a[i+1],read,vals),n=i=>trunc(num(v(i)));
 if(arity[op]&&(len>4||!(arity[op]&1<<len)))fail(V);
 if(op==='&')return text(v(0))+text(v(1));
 if(prec[op]===1)return !!({'=':2,'<>':5,'<':1,'>':4,'<=':3,'>=':6}[op]&1<<(compare(v(0),v(1))+1));
 if(prec[op]){
  const x=num(v(0)),y=num(v(1));
  if(op==='^'&&x===0&&y<=0)fail(y?D:N);
  if(op==='/'&&y===0)fail(D);
  return fin(op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:op==='/'?x/y:x**y);
 }
 switch(op){
 case 'u+':return v(0);
 case 'u-':return -num(v(0))+0;
 case '%':return num(v(0))/100;
 case 'IF':return bool(v(0))?v(1):len===3?v(2):false;
 case 'DATE':return date(n(0),n(1),n(2));
 case 'YEAR':case 'MONTH':case 'DAY':{
  const d=new Date((day(floor(num(v(0))))-25569)*864e5);
  return (op==='YEAR'?d.getUTCFullYear():op==='DAY'?d.getUTCDate():d.getUTCMonth()+1)||fail(V);
 }
 case 'LEN':return text(v(0)).length;
 case 'LEFT':case 'RIGHT':{
  const s=text(v(0)),m=len===2?n(1):1;
  if(m<0)fail(V);
  return op==='LEFT'?s.slice(0,m):s.slice(m===0?s.length:-m);
 }
 case 'INDEX':case 'VLOOKUP':case 'MATCH':{
  const idx=op==='INDEX',match=op==='MATCH';
  const q=idx?0:v(0),b=a[idx?1:2];
  if(q===null||!box(b))fail(q===null?A:V);
  const [c,r,e,l]=b,w=e-c+1,h=l-r+1;
  if(idx){
   let y=n(1), x=len===3?n(2):1;
   if(len===2&&h===1&&w>1)[x,y]=[y,1];
   if(x<1||y<1||x>w||y>h)fail(x<1||y<1?V:R);
   return read(key(c+x-1,r+y-1));
  }
  const x=match?1:n(2);
  const t=match?(len===3?sign(n(2)):1):+(len===3||bool(v(3)));
  if(match&&h>1&&w>1)fail(A);
  if(x<1||x>w)fail(x<1?V:R);
  let pos=0,hit=0;
  for(const k of cells([c,r,match?e:c,l])){
   pos++;
   const x=vals[k];
   if(x==null||typeof x!==typeof q)continue;
   const d=compare(x,q);
   if(t===0){if(!d){hit=pos;break}}
   else if(t===1?d>0:d<0)break;
   else hit=pos;
  }
  return hit?(match?hit:read(key(c+x-1,r+hit-1))):fail(A);
 }
 default:{
  if(!/^(SUM|AVERAGE|MIN|MAX|COUNT|CONCAT)$/.test(op))fail('#NAME?');
  let cnt=0,sum=op==='CONCAT'?'':0;
  for(const arg of a.slice(1)){
   const ref=box(arg);
   for(const k of ref?cells(arg):[0])try{
    const x=ref?read(k):ev(arg,read,vals);
    if(op==='CONCAT')sum+=text(x);
    else if(ref?typeof x==='number':x!==null||op!=='COUNT'){
     const y=num(x);
     if(op==='MIN'||op==='MAX')sum=!cnt||(op==='MIN'?y<sum:y>sum)?y:sum;
     else sum+=y;
     cnt++;
    }
   }catch(e){if(op!=='COUNT'||typeof e!=='string')throw e}
  }
  if(op==='COUNT')return cnt;
  if(op==='AVERAGE')return cnt?fin(sum/cnt):fail(D);
  return op==='SUM'?fin(sum):sum;
 }
 }
}
function workbook(src:string){
 const vals=[],errs=[],trees=[],refs=[],labels=[];
 for(const line of src.split('\n')){
  if(!line)continue;
  const [r,s]=line.split('\t'),k=key(...addr(r));
  if(s.startsWith('=')){
   trees[k]=parse(s.slice(1),refs[k]=[]);
   labels.push([k,r]);
  } else vals[k]=s.startsWith("'")?s.slice(1):s==='TRUE'||s==='FALSE'?s==='TRUE':/^-?\d+(\.\d+)?$/.test(s)?+s:s;
 }
 const read=k=>errs[k]?fail(errs[k]):vals[k]??null;
 // Tarjan SCCs.
 const idx=[],low=[],stack=[];
 let seq=0;
 function* visit(k){
  stack.push(k);
  idx[k]=low[k]=++seq;
  for(const b of refs[k])for(const j of cells(b)){
   if(!trees[j])continue;
   if(j===k)errs[k]=C;
   const i=idx[j];
   if(!i)yield j;
   low[k]=min(low[k],i||low[j]);
  }
  if(low[k]!==idx[k])return;
  if(stack.at(-1)===k&&!errs[k]){
   idx[stack.pop()]=Infinity;
   try{vals[k]=ev(trees[k],read,vals)??0}catch(e){if(typeof e!=='string')throw e;errs[k]=e}
  }else{
   let m;
   do{m=stack.pop();idx[m]=Infinity;errs[m]=C}while(m!==k);
  }
 }
 for(const [k] of labels){
  if(idx[k])continue;
  const path=[visit(k)];
  while(path.length){
   const {done,value}=path.at(-1).next();
   if(done)path.pop();
   else path.push(visit(value));
  }
 }
 const fmt=v=>typeof v==='string'?JSON.stringify(v):typeof v==='number'?''+v:tf(v);
 return labels.map(([k,r])=>r+'\t'+(errs[k]??fmt(vals[k]))+'\n').join('');
}
const {MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
for(const id of readdirSync(I)){
 const dir='/'+id;
 mkdirSync(O+dir,{recursive:true});
 writeFileSync(O+dir+'/values.txt',workbook(readFileSync(I+dir+'/workbook.txt','utf8')));
}
