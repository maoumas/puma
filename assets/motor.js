/* Motor geométrico: piñones con letras, impresos en su sitio (sin dependencias) */
const Engine=(()=>{
const Z=13, PA=25*Math.PI/180, SL=1.2; // dientes, ángulo de presión, pendiente del voladizo (50° desde la vertical)
const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const area=p=>{let s=0;for(let i=0,j=p.length-1;i<p.length;j=i++)s+=p[j][0]*p[i][1]-p[i][0]*p[j][1];return s/2};
const inside=(p,c)=>{let r=false;for(let i=0,j=c.length-1;i<c.length;j=i++){const a=c[i],b=c[j];
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
// segmento a-b toca c-d (sin contar extremos compartidos)
function hits(a,b,c,d){
  const on=p=>!same(p,a)&&!same(p,b)&&Math.abs(cr(a,b,p))<1e-9&&(p[0]-a[0])*(p[0]-b[0])+(p[1]-a[1])*(p[1]-b[1])<0;
  if(on(c)||on(d))return true;
  if(same(a,c)||same(a,d)||same(b,c)||same(b,d))return false;
  return cr(a,b,c)*cr(a,b,d)<0&&cr(c,d,a)*cr(c,d,b)<0;
}
// Triangulación: exterior antihorario, huecos horarios
function triangulate(outer,holes){
  let poly=outer.slice(), rest=holes.map(h=>h.slice());
  while(rest.length){
    let best=null;
    rest.forEach((h,k)=>{let m=0;h.forEach((p,i)=>{if(p[0]<h[m][0])m=i});if(!best||h[m][0]<best.h[best.m][0])best={h,k,m}});
    const {h,k,m}=best,M=h[m],n=poly.length;
    const ord=poly.map((p,i)=>[(p[0]-M[0])**2+(p[1]-M[1])**2,i]).sort((a,b)=>a[0]-b[0]);
    let at=-1;
    for(const [,i] of ord){
      const P=poly[i],A=poly[(i+n-1)%n],B=poly[(i+1)%n];
      const l=cr(A,P,M)>1e-12,r=cr(P,B,M)>1e-12;
      if(!(cr(A,P,B)>=0?(l&&r):(l||r)))continue;
      let bad=false;
      for(let j=0;j<n&&!bad;j++)bad=hits(M,P,poly[j],poly[(j+1)%n]);
      for(const g of rest){for(let j=0;j<g.length&&!bad;j++)bad=hits(M,P,g[j],g[(j+1)%g.length]);if(bad)break}
      if(!bad){at=i;break}
    }
    if(at<0)throw Error('No se pudo unir un hueco');
    poly=[...poly.slice(0,at+1),...h.slice(m),...h.slice(0,m+1),...poly.slice(at)];
    rest.splice(k,1);
  }
  const N=poly.length,nx=[],pv=[],out=[];
  for(let i=0;i<N;i++){nx[i]=(i+1)%N;pv[i]=(i+N-1)%N}
  const ear=i=>{
    const a=poly[pv[i]],b=poly[i],c=poly[nx[i]];
    if(cr(a,b,c)<=1e-12)return false;
    const x0=Math.min(a[0],b[0],c[0]),x1=Math.max(a[0],b[0],c[0]),y0=Math.min(a[1],b[1],c[1]),y1=Math.max(a[1],b[1],c[1]);
    for(let j=nx[nx[i]];j!==pv[i];j=nx[j]){const p=poly[j];
      if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1||same(p,a)||same(p,b)||same(p,c))continue;
      if(cr(a,b,p)>=0&&cr(b,c,p)>=0&&cr(c,a,p)>=0)return false}
    return true};
  let left=N,i=0,miss=0;
  while(left>3){
    if(ear(i)||(miss>left&&Math.abs(cr(poly[pv[i]],poly[i],poly[nx[i]]))<=1e-9)){
      out.push([poly[pv[i]],poly[i],poly[nx[i]]]);
      nx[pv[i]]=nx[i];pv[nx[i]]=pv[i];left--;miss=0;i=nx[nx[i]];
    }else{i=nx[i];if(++miss>2*left+2)throw Error('No se pudo triangular')}
  }
  out.push([poly[pv[i]],poly[i],poly[nx[i]]]);
  return out;
}
class Mesh{constructor(){this.v=[]}
  tri(a,b,c){this.v.push(...a,...b,...c)}
  cap(tris,z,up){for(const [a,b,c] of tris)up?this.tri([...a,z],[...b,z],[...c,z]):this.tri([...a,z],[...c,z],[...b,z])}
  wall(r0,z0,r1,z1){ // anillos con el material a la izquierda
    for(let i=0,n=r0.length;i<n;i++){const j=(i+1)%n,a=[...r0[i],z0],b=[...r0[j],z0],c=[...r1[j],z1],d=[...r1[i],z1];
      this.tri(a,b,c);this.tri(a,c,d)}}
}
function params(o){
  const S=o.diam/23.36,c=o.clear,m=1.6*S,rp=m*Z/2,ha=.8*m,ra=rp+ha,rd=rp-ha-2*c-.1;
  const T=3.6*S,rb=7.3*S,q=x=>Math.round(x*5)/5;
  const zc=T+(ra-rb)/SL,top=q(zc+2.5*S);
  return {S,c,m,rp,ra,rd,T,rb,zc,top,hw:rb+c+1.9*S,pitch:2*rp,relief:o.relief,total:top+o.relief,hole:(o.hole||0)/2,hx:-(ra+1.5+(o.hole||0)/2)};
}
// Perfil del piñón en polares, ángulo creciente, con un diente centrado en 0°
function profile(p){
  const Rb=p.rp*Math.cos(PA),inv=a=>Math.tan(a)-a,d=(p.c+.1)/2; // d: rebaje por flanco
  const psi=r=>Math.PI/(2*Z)-d/Rb+inv(PA)-(r>Rb?inv(Math.acos(Rb/r)):0);
  let ra=p.ra;while(psi(ra)*ra*2<.5)ra-=.02;
  const half=[],f=.9*p.S,fw=.55*p.S/p.rd; // [ángulo, radio] desde la punta hasta el fondo
  half.push([psi(ra)*.5,ra]);
  for(let i=0;i<=6;i++){const r=ra+(Rb*1.002-ra)*i/6;half.push([psi(r),r])}
  const b=psi(Rb),r1=Math.min(p.rd+f,Rb*.995);
  half.push([b+.002,r1]);
  for(let i=1;i<=4;i++){const t=i/4*Math.PI/2;half.push([b+.002+fw*(1-Math.cos(t)),r1-(r1-p.rd)*Math.sin(t)])}
  const out=[];
  for(let k=0;k<Z;k++){const t=k*2*Math.PI/Z;
    for(let i=half.length-1;i>=0;i--)out.push([t-half[i][0],half[i][1]]);
    for(const h of half)out.push([t+h[0],h[1]]);
    out.push([t+Math.PI/Z,p.rd]);}
  return out;
}
function glyph(font,ch,p){ // contornos centrados y escalados
  const g=font[ch];if(!g)return [];
  const cs=g.map(c=>{const r=[];for(let i=0;i<c.length;i+=2)r.push([c[i],c[i+1]]);return r});
  const all=cs.flat(),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]);
  const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  const R=Math.max(...all.map(q=>Math.hypot(q[0]-cx,q[1]-cy))),fit=p.rd-.35*p.S;
  const k=Math.min(fit/R,1.45*fit/700);
  return cs.map(c=>c.map(q=>[(q[0]-cx)*k,(q[1]-cy)*k]));
}
function gear(p,prof){
  const M=new Mesh(),hub=z=>p.rb-(z<=.4?.4:z<p.T/2?z:z<p.T?p.T-z:0);
  const ring=r=>prof.map(([t,q])=>{const s=Math.min(q,r);return [s*Math.cos(t),s*Math.sin(t)]});
  const lv=[[0,hub(0)],[.4,hub(.4)],[p.T/2,hub(p.T/2)],[p.T,p.rb]];
  for(let i=1;i<=14;i++)lv.push([p.T+(p.zc-p.T)*i/14,p.rb+(p.ra-p.rb)*i/14]);
  lv.push([p.top,p.ra+1]);
  const rs=lv.map(l=>ring(l[1]));
  for(let i=0,n=prof.length;i<n;i++)M.tri([0,0,0],[...rs[0][(i+1)%n],0],[...rs[0][i],0]);
  for(let i=1;i<lv.length;i++)M.wall(rs[i-1],lv[i-1][0],rs[i],lv[i][0]);
  M.cap(triangulate(rs[rs.length-1],[]),p.top,true);
  return M.v;
}
// Letra: cuerpo cerrado e independiente, apoyado sobre la cara del piñón
function letter(p,cs){
  const M=new Mesh(),outs=cs.filter(c=>area(c)>0),ins=cs.filter(c=>area(c)<0),zt=p.top+p.relief;
  for(const c of cs)M.wall(c,p.top,c,zt);
  for(const o of outs){const t=triangulate(o,ins.filter(h=>inside(h[0],o)));M.cap(t,zt,true);M.cap(t,p.top,false)}
  return M.v;
}
function base(p,n){
  const M=new Mesh(),o=[],L=(n-1)*p.pitch,K=48,H=96;
  for(let i=0;i<=K;i++){const t=-Math.PI/2+Math.PI*i/K;o.push([L+p.hw*Math.cos(t),p.hw*Math.sin(t)])}
  for(let i=0;i<=K;i++){const t=Math.PI/2+Math.PI*i/K;o.push([(p.hole?p.hx:0)+p.hw*Math.cos(t),p.hw*Math.sin(t)])}
  const circ=(x,r)=>{const a=[];for(let i=0;i<H;i++){const t=-2*Math.PI*i/H;a.push([x+r*Math.cos(t),r*Math.sin(t)])}return a};
  const R=p.rb+p.c,hs=[...Array(n).keys()].map(i=>circ(i*p.pitch,R)),q=.5,eye=p.hole?[circ(p.hx,p.hole+q)]:[],t=triangulate(o,[...hs,...eye]);
  M.cap(t,0,false);M.cap(t,p.T,true);M.wall(o,0,o,p.T);
  hs.forEach((h,i)=>{const w=circ(i*p.pitch,R-p.T/2);M.wall(h,0,w,p.T/2);M.wall(w,p.T/2,h,p.T)});
  for(const h of eye){const w=circ(p.hx,p.hole);M.wall(h,0,w,q);M.wall(w,q,w,p.T-q);M.wall(w,p.T-q,h,p.T)} // agujero con bordes suavizados
  return M.v;
}
function build(text,font,o){
  const p=params(o),chars=[...text],prof=profile(p);
  const g=gear(p,prof),memo={},parts=[{x:0,i:-1,v:base(p,chars.length)}];
  chars.forEach((ch,i)=>parts.push({x:i*p.pitch,i,v:g}));
  chars.forEach((ch,i)=>{const v=memo[ch]||(memo[ch]=letter(p,glyph(font,ch,p)));if(v.length)parts.push({x:i*p.pitch,i,v,letter:true})});
  const x0=p.hole?p.hx-p.hw:-p.ra,x1=(chars.length-1)*p.pitch+p.ra;
  return {p,parts,x0,x1,size:[x1-x0,2*p.ra,p.total]};
}
function stl(b,only){ // only: 'letras' | 'base' | nada = todo; STL binario, en mm, apoyado en Z=0
  const parts=b.parts.filter(q=>!only||(only==='letras')===!!q.letter);
  let n=0;for(const q of parts)n+=q.v.length/9;
  const buf=new ArrayBuffer(84+50*n),d=new DataView(buf);
  'Pinones con nombre - unidades: mm'.split('').forEach((c,i)=>d.setUint8(i,c.charCodeAt(0)));
  d.setUint32(80,n,true);let k=84;
  for(const {x,v} of parts)for(let i=0;i<v.length;i+=9){
    const t=[];for(let j=0;j<9;j++)t.push(v[i+j]+(j%3?0:x));
    const ux=t[3]-t[0],uy=t[4]-t[1],uz=t[5]-t[2],wx=t[6]-t[0],wy=t[7]-t[1],wz=t[8]-t[2];
    const N=[uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx],l=Math.hypot(...N)||1;
    for(const q of N){d.setFloat32(k,q/l,true);k+=4}
    for(const q of t){d.setFloat32(k,q,true);k+=4}
    k+=2;
  }
  return buf;
}
// ZIP mínimo (deflate si el navegador lo permite)
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=u=>{let c=~0;for(const x of u)c=crcT[(c^x)&255]^(c>>>8);return ~c>>>0};
async function zip(files){
  const out=[],dir=[],E=new TextEncoder();let off=0,cd=0;
  for(const [name,text] of files){
    const N=E.encode(name),raw=E.encode(text);let d=raw,m=0;
    try{d=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());m=8}catch(e){d=raw;m=0}
    const core=v=>{v.u16(20);v.u16(0x800);v.u16(m);v.u16(0);v.u16(0x5c21);v.u32(crc(raw));v.u32(d.length);v.u32(raw.length);v.u16(N.length);v.u16(0)};
    const W=n=>{const a=new Uint8Array(n),q=new DataView(a.buffer);let k=0;return{a,u16(x){q.setUint16(k,x,true);k+=2},u32(x){q.setUint32(k,x,true);k+=4}}};
    const h=W(30);h.u32(0x04034b50);core(h);out.push(h.a,N,d);
    const c=W(46);c.u32(0x02014b50);c.u16(20);core(c);c.u16(0);c.u16(0);c.u16(0);c.u32(0);c.u32(off);dir.push(c.a,N);
    off+=30+N.length+d.length;cd+=46+N.length;
  }
  const e=new Uint8Array(22),q=new DataView(e.buffer);q.setUint32(0,0x06054b50,true);q.setUint16(8,files.length,true);q.setUint16(10,files.length,true);q.setUint32(12,cd,true);q.setUint32(16,off,true);
  return new Blob([...out,...dir,e],{type:'model/3mf'});
}
// 3MF general. items: [{name,x,y,parts:[{name,letter,chunks:[{v,dx}]}]}]
function pack3mf(title,items,col){
  const f=x=>+x.toFixed(4),X='<?xml version="1.0" encoding="UTF-8"?>\n';let id=2,res='',bld='';
  for(const it of items){const ids=[];
    for(const p of it.parts){const ix=new Map(),V=[],T=[];
      p.chunks.forEach((q,ci)=>{for(let i=0;i<q.v.length;i+=9){const t=[0,3,6].map(j=>{const s=f(q.v[i+j]+(q.dx||0))+'" y="'+f(q.v[i+j+1])+'" z="'+f(q.v[i+j+2]),k=ci+'|'+s;
        let n=ix.get(k);if(n===undefined){n=V.length;ix.set(k,n);V.push('<vertex x="'+s+'"/>')}return n});
        if(t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])T.push('<triangle v1="'+t[0]+'" v2="'+t[1]+'" v3="'+t[2]+'"/>')}});
      if(!T.length)continue;ids.push(id);
      res+='<object id="'+(id++)+'" name="'+p.name+'" type="model" pid="1" pindex="'+(p.letter?1:0)+'"><mesh><vertices>'+V.join('')+'</vertices><triangles>'+T.join('')+'</triangles></mesh></object>'}
    let r=ids[0];if(ids.length>1){r=id++;res+='<object id="'+r+'" name="'+it.name+'" type="model"><components>'+ids.map(i=>'<component objectid="'+i+'"/>').join('')+'</components></object>'}
    bld+='<item objectid="'+r+'" transform="1 0 0 0 1 0 0 0 1 '+f(it.x)+' '+f(it.y)+' 0"/>'}
  const model=X+'<model unit="millimeter" xml:lang="es" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">'+title+'</metadata><resources><basematerials id="1">'+col.map(c=>'<base name="'+c[0]+'" displaycolor="'+c[1].toUpperCase()+'FF"/>').join('')+'</basematerials>'+res+'</resources><build>'+bld+'</build></model>';
  return zip([['[Content_Types].xml',X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'],
   ['_rels/.rels',X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'],['3D/3dmodel.model',model]]);
}
const itemsStl=(items,letter)=>stl({parts:items.flatMap(it=>it.parts.filter(p=>!!p.letter===letter).flatMap(p=>p.chunks.map(q=>({x:0,v:shift(q.v,it.x+(q.dx||0),it.y,0)}))))});
const shift=(v,x,y,z)=>v.map((q,i)=>q+(i%3===0?x:i%3===1?y:z));
const circ=(x,y,r,n=96)=>Array.from({length:n},(_,i)=>{const t=2*Math.PI*i/n;return[x+r*Math.cos(t),y+r*Math.sin(t)]});
const rev=c=>c.slice().reverse();
// Línea de texto centrada en 0,0 que cabe en W x H
function textLine(font,adv,txt,W,H,cap){
  let x=0,last=-1e9;const out=[];
  for(const ch of txt){const g=font[ch];
    if(g&&g.length){const cs=g.map(c=>{const r=[];for(let i=0;i<c.length;i+=2)r.push([c[i],c[i+1]]);return r}),mn=Math.min(...cs.flat().map(p=>p[0]));
      x=Math.max(x,last+45-mn);for(const c of cs)out.push(c.map(p=>[p[0]+x,p[1]]));last=Math.max(...cs.flat().map(p=>p[0]))+x}
    x+=(adv[ch]||300)+15}
  if(!out.length)return[];
  const q=out.flat(),b=k=>[Math.min(...q.map(p=>p[k])),Math.max(...q.map(p=>p[k]))],[x0,x1]=b(0),[y0,y1]=b(1),s=Math.min(W/(x1-x0),H/(y1-y0),cap/700);
  return out.map(c=>c.map(p=>[(p[0]-(x0+x1)/2)*s,(p[1]-(y0+y1)/2)*s]));
}
function raised(cs,z0,z1){const L=new Mesh(),ins=cs.filter(c=>area(c)<0);
  for(const c of cs)L.wall(c,z0,c,z1);
  for(const o of cs.filter(c=>area(c)>0)){const t=triangulate(o,ins.filter(h=>inside(h[0],o)));L.cap(t,z1,true);L.cap(t,z0,false)}return L.v}
/* ---------- Productos: cada uno devuelve lo que se ve (show) y lo que se imprime (items) ---------- */
const PROD={
pinones(o,F,A){
  const b=build(o.text,F,{diam:23.4,clear:.42,relief:1.2,hole:8}),h=b.size;
  return{size:h,view:{c:[(b.x0+b.x1)/2,0,h[2]/2],e:[h[0]/2,h[1]/2,h[2]/2],pitch:.62},
    show:b.parts.map(q=>({v:q.v,L:q.letter,o:[q.x,0,0],a:t=>q.i<0?0:(q.i%2?-1:1)*2*Math.PI*t})),
    items:[{name:'Piñones con nombre',x:128-(b.x0+b.x1)/2,y:128,parts:[{name:'Piñones y base',chunks:b.parts.filter(q=>!q.letter).map(q=>({v:q.v,dx:q.x}))},{name:'Letras',letter:true,chunks:b.parts.filter(q=>q.letter).map(q=>({v:q.v,dx:q.x}))}]}],
    note:'Letras hacia arriba, sin soportes ni borde. Cambio de color en Z = '+b.p.top+' mm.'}},
caja(o,F,A){ // tapa giratoria con pivote e imanes de 5,03 x 1,6 mm
  const R=31,ri=21.5,rp=26,H=o.alto,t=4.4,mr=5.25/2,md=1.8,ph=12,d=.6;
  const cu=()=>{const M=new Mesh(),a=circ(0,0,R,160),b=circ(0,0,R-.6,160),cv=circ(0,0,ri,120),pv=circ(0,rp,2.6),im=circ(0,-rp,mr);
    M.cap(triangulate(b,[]),0,false);M.wall(b,0,a,.6);M.wall(a,.6,a,H);M.cap(triangulate(a,[cv,pv,im].map(rev)),H,true);
    for(const[c,z]of[[cv,2],[pv,H-ph],[im,H-md]]){M.wall(rev(c),z,rev(c),H);M.cap(triangulate(c,[]),z,true)}return M.v};
  const cs=textLine(F,A,o.text,44,18,12).map(q=>rev(q.map(([x,y])=>[-x,y]))),outs=cs.filter(q=>area(q)>0),ins=cs.filter(q=>area(q)<0);
  const M=new Mesh(),a=circ(0,0,R,160),b=circ(0,0,R-.6,160),im=circ(0,-rp,mr),h=[[0,3.9],[.4,3.9],[1.55,2.75],[t,2.75]].map(([z,r])=>[z,rev(circ(0,rp,r))]);
  M.cap(triangulate(b,[h[0][1],...outs.map(rev)]),0,false);for(const q of ins)M.cap(triangulate(rev(q),[]),0,false);
  M.wall(b,0,a,.6);M.wall(a,.6,a,t);for(let i=1;i<4;i++)M.wall(h[i-1][1],h[i-1][0],h[i][1],h[i][0]);
  M.cap(triangulate(a,[h[3][1],rev(im)]),t,true);M.wall(rev(im),t-md,rev(im),t);M.cap(triangulate(im,[]),t-md,true);
  for(const q of cs)M.wall(rev(q),0,rev(q),d);for(const q of outs)M.cap(triangulate(q,ins.filter(k=>inside(k[0],q))),d,false);
  const P=new Mesh(),l=t-.1+ph,s=[[0,3.6],[.3,3.6],[1.4,2.5],[l-.5,2.5],[l,2]].map(([z,r])=>[z,circ(0,0,r)]);
  P.cap(triangulate(s[0][1],[]),0,false);for(let i=1;i<5;i++)P.wall(s[i-1][1],s[i-1][0],s[i][1],s[i][0]);P.cap(triangulate(s[4][1],[]),l,true);
  const B=cu(),T=M.v,L=raised(cs,0,d),flip=(v,y,z)=>v.map((q,i)=>i%3===0?-q:i%3===1?q-y:z-q),ang=x=>1.35*Math.sin(Math.PI*x);
  return{size:[62,62,H+t],view:{c:[8,0,(H+t)/2],e:[40,31,(H+t)/2],pitch:.85},
    show:[{v:B,o:[0,0,0]},{v:flip(T,rp,t),o:[0,rp,H],a:ang},{v:flip(L,rp,t+.02),L:true,o:[0,rp,H],a:ang},{v:flip(P.v,0,l),o:[0,rp,H-ph],a:()=>0}],
    items:[{name:'Cuerpo',x:90,y:128,parts:[{name:'Cuerpo',chunks:[{v:B}]}]},{name:'Tapa con letras',x:160,y:128,parts:[{name:'Tapa',chunks:[{v:T}]},{name:'Letras',letter:true,chunks:[{v:L}]}]},{name:'Pasador',x:125,y:170,parts:[{name:'Pasador',chunks:[{v:P.v}]}]}],
    note:'Tapa con las letras contra la cama, sin soportes, capas de 0,2 mm. Borde (brim) y relleno de 100 % solo en el pasador. Lleva 2 imanes de 5 × 1,6 mm.'}},
llavero(o,F,A){
  const cs=textLine(F,A,o.text,72,11,11),X=cs.flat().map(p=>p[0]),w=X.length?Math.max(...X)-Math.min(...X):10,hy=9,r=6,T=3,x1=w/2+5,x0=-w/2-13,hx=x0+7;
  const out=[];for(const[cx,cy,a]of[[x1-r,-hy+r,-90],[x1-r,hy-r,0],[x0+r,hy-r,90],[x0+r,-hy+r,180]])for(let i=0;i<=16;i++){const t=(a+i*90/16)*Math.PI/180;out.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}
  const M=new Mesh(),big=rev(circ(hx,0,3)),sm=rev(circ(hx,0,2.6)),t=triangulate(out,[big]);
  M.cap(t,0,false);M.cap(t,T,true);M.wall(out,0,out,T);M.wall(big,0,sm,.4);M.wall(sm,.4,sm,T-.4);M.wall(sm,T-.4,big,T);
  const L=raised(cs,T,T+1.2),c=(x0+x1)/2;
  return{size:[x1-x0,18,4.2],view:{c:[c,0,2],e:[(x1-x0)/2,9,2],pitch:.5},show:[{v:M.v,o:[0,0,0]},{v:L,L:true,o:[0,0,0]}],
    items:[{name:'Llavero',x:128-c,y:128,parts:[{name:'Placa',chunks:[{v:M.v}]},{name:'Letras',letter:true,chunks:[{v:L}]}]}],
    note:'Letras hacia arriba, sin soportes. Cambio de color en Z = 3 mm.'}}
};
// Marco simple con esquineros y base con dos ranuras (marco y panel de luz). W x H = medida de la placa
function marco(W,H){
  const rr=(w,h,r)=>{const o=[];for(const[x,y,a]of[[w/2-r,-h/2+r,-90],[w/2-r,h/2-r,0],[-w/2+r,h/2-r,90],[-w/2+r,-h/2+r,180]])for(let i=0;i<=8;i++){const t=(a+i*90/8)*Math.PI/180;o.push([x+r*Math.cos(t),y+r*Math.sin(t)])}return o};
  const F=new Mesh(),R=new Mesh(),S=new Mesh(),D=8,l=2,O=rr(W+16,H+16,4),Oc=rr(W+15,H+15,3.5),V=rr(W-4,H-4,1),K=rr(W+.8,H+.8,.4);
  F.cap(triangulate(Oc,[rev(V)]),0,false);F.wall(Oc,0,O,.5);F.wall(O,.5,O,D);F.wall(rev(V),0,rev(V),l);F.cap(triangulate(K,[rev(V)]),l,true);F.wall(rev(K),l,rev(K),D);F.cap(triangulate(O,[rev(K)]),D,true);
  const E=[[.6,0],[18,0],[18,2.1],[2.1,2.1],[2.1,18],[0,18],[0,.6]],eq=triangulate(E,[]);R.cap(eq,0,false);R.cap(eq,2.4,true);R.wall(E,0,E,2.4);
  // perfil (fondo, alto): ranura de 8,5 mm para el marco y de 5 mm, 20 mm detrás, para el panel de luz
  const P=[[0,0],[62,0],[62,14],[47,14],[47,5],[42,5],[42,14],[22.5,14],[22.5,4],[14,4],[14,14],[0,14]],lar=Math.min(110,W*.8),q=triangulate(P,[]);S.cap(q,0,false);S.cap(q,lar,true);S.wall(P,0,P,lar);
  const v=S.v.slice();for(let i=0;i<v.length;i+=3){const[x,y,z]=[S.v[i],S.v[i+1],S.v[i+2]];v[i]=z-lar/2;v[i+1]=x-31;v[i+2]=y}
  // todo cabe en una placa: base y esquineros van dentro del hueco del marco
  const pieza=(name,x,y,v)=>({name,x,y,parts:[{name,chunks:[{v}]}]}),bx=128,by=128,top=by+(H-4)/2;
  return{items:[pieza('Marco',bx,by,F.v),pieza('Base',bx,by-(H-4)/2+36,v),...[0,1,2,3].map(i=>pieza('Esquinero '+(i+1),bx-42+i*22,top-23,R.v))],
    note:'Todo sale en una placa, sin soportes, tal como viene. Mete la litofanía por detrás y pega los cuatro esquineros al marco para sujetarla. El marco entra en la ranura ancha de la base; la ranura de atrás sostiene un panel de luz delgado.'};
}
// Litofanía: g = luminancia 0..1 (nx x ny, fila 0 arriba), medidas en mm. Sale de pie, lista para imprimir en vertical.
function litho(g,nx,ny,W,H,tmin=.8,tmax=3,border=2){
  const n=nx*ny,d=(i,j)=>{const x=i*W/(nx-1),y=j*H/(ny-1);return x<border||y<border||W-x<border||H-y<border?tmax:tmin+(1-g[(ny-1-j)*nx+i])*(tmax-tmin)};
  const ring=[];for(let i=0;i<nx-1;i++)ring.push([i,0]);for(let j=0;j<ny-1;j++)ring.push([nx-1,j]);for(let i=nx-1;i>0;i--)ring.push([i,ny-1]);for(let j=ny-1;j>0;j--)ring.push([0,j]);
  const nt=2*(nx-1)*(ny-1)+3*ring.length,buf=new ArrayBuffer(84+50*nt),D=new DataView(buf);D.setUint32(80,nt,true);let k=84;
  const F=(i,j)=>[i*W/(nx-1),-d(i,j),j*H/(ny-1)],Bk=(i,j)=>[i*W/(nx-1),0,j*H/(ny-1)];
  const tri=(a,b,c)=>{k+=12;for(const p of[a,b,c])for(const q of p){D.setFloat32(k,q,true);k+=4}k+=2};
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=F(i,j),b=F(i+1,j),c=F(i+1,j+1),e=F(i,j+1);tri(a,b,c);tri(a,c,e)}
  const m=[W/2,0,H/2];ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length],a=F(...p),b=F(...q),c=Bk(...p),e=Bk(...q);tri(b,a,c);tri(b,c,e);tri(e,c,m)});
  return buf;
}
return {PROD,marco,pack3mf,itemsStl,litho,build,stl,params,profile,Z};
})();
if(typeof module!=='undefined')module.exports=Engine;
