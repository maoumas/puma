/* Factura sobre el diseño de LS Creations. Todo ocurre en el navegador. */
(()=>{
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem('factura_'+k)||'';localStorage.setItem('factura_'+k,v)}catch(e){return''}};
const cents=x=>Math.round((parseFloat(x)||0)*100),usd2=c=>'$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const hoy=()=>{const d=new Date();return[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const cv=$('hoja'),X=cv.getContext('2d'),bg=new Image();let its=[],lista=false;
// alturas en la plantilla (1024 x 1536): filas de 911 a 988 se repiten si hay más de 3 artículos
const Y0=912,FH=76,K=2,SANS='"Avenir Next",Avenir,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
const enC=n=>{const c=TIENDA.colores.find(c=>c[0]===n);return c?c[2]||c[0]:n};
function detalle(i){return i.p==='litofania'?[TAMN[i.tam][0]+(i.vert?' portrait':' landscape'),OPC[i.opc][0].replace(/^[WPC]/,c=>c.toLowerCase()),...(i.opc==='marco'?[enC(i.c1).toLowerCase()+' frame']:[])].join(', '):[i.text?'"'+i.text+'"':'No name',...(i.p==='caja'?[ALT[i.alto][0]+' height']:[]),enC(i.c1).toLowerCase()+' with '+enC(i.c2).toLowerCase()+' letters'].join(', ')}
function fit(t,x,y,w,size,o={}){let s=size;const f=()=>X.font=(o.b?'600 ':'')+s+'px '+SANS;f();while(X.measureText(t).width>w&&s>9){s-=.5;f()}X.textAlign=o.a||'left';X.fillStyle=o.c||'#1f2624';X.fillText(t,o.a==='center'?x+w/2:o.a==='right'?x+w:x,y)}
function lineasDe(t,w,max){const out=[];let l='';for(const p of t.split(/\s+/)){const n=l?l+' '+p:p;if(X.measureText(n).width<=w)l=n;else{if(l)out.push(l);l=p}}if(l)out.push(l);if(out.length>max){out.length=max;out[max-1]=out[max-1].replace(/[,.]?$/,'…')}return out}
function totales(){const sub=its.reduce((s,i)=>s+cents(i.precio)*(+i.qty||0),0),env=cents($('env').value);return{sub,env,tot:sub+env}}
function draw(){
  if(!lista)return;const ex=Math.max(0,its.length-3),off=ex*FH,H=1536+off;cv.width=1024*K;cv.height=H*K;X.setTransform(K,0,0,K,0,0);X.imageSmoothingQuality='high';const e=bg.naturalWidth/1024;
  X.drawImage(bg,0,0,1024*e,(Y0+FH)*e,0,0,1024,Y0+FH);for(let i=0;i<ex;i++)X.drawImage(bg,0,Y0*e,1024*e,FH*e,0,Y0+FH*(i+1),1024,FH);
  X.drawImage(bg,0,(Y0+FH)*e,1024*e,(1536-Y0-FH)*e,0,Y0+FH+off,1024,1536-Y0-FH);
  fit($('num').value,824,315,120,19,{a:'center'});const[a,m,d]=$('fecha').value.split('-');if(a)fit(m+'/'+d+'/'+a,764,366,180,19,{a:'center'});
  fit($('cli').value,90,655,460,22);fit($('para').value,158,723,392,19);
  its.forEach((i,k)=>{const y=835+k*FH+(k>0?1:0),q=+i.qty||0;let D=[];if(i.det){X.font='13.5px '+SANS;D=lineasDe(i.det,366,2)}
    const t0=y+44-D.length*8.5;fit(i.nom,70,t0,366,17,{b:1});X.font='13.5px '+SANS;X.textAlign='left';X.fillStyle='#4c5750';D.forEach((l,j)=>X.fillText(l,70,t0+19+j*17));
    fit(q?String(q):'',452,y+44,138,18,{a:'center'});if(i.precio!==''){fit(usd2(cents(i.precio)),600,y+44,186,18,{a:'center'});fit(usd2(cents(i.precio)*q),796,y+44,168,18,{a:'center'})}});
  const T=totales();fit(usd2(T.sub),815,1100+off,115,17,{a:'right'});fit(T.env?usd2(T.env):'Free',815,1142+off,115,17,{a:'right'});fit(usd2(T.tot),813,1195+off,102,20,{a:'right',b:1});
  fit($('zel').value,141,1362+off,231,18,{a:'center'});fit($('ig').value,254,1510+off,206,17,{a:'center'});
}
function filas(){$('its').replaceChildren(...its.map((i,k)=>{const inp=(c,t,o={})=>el('input',{value:i[c],oninput:e=>{i[c]=e.target.value;draw()},...o,type:t,className:'inp'});
  const lab=(t,x)=>el('label',{},t,x);
  return el('div',{className:'fi'},lab('Artículo',inp('nom','text',{maxLength:60})),lab('Detalle',inp('det','text',{maxLength:140})),el('div',{className:'n'},lab('Cant.',inp('qty','number',{min:1,step:1})),lab('Precio c/u ($)',inp('precio','number',{min:0,step:.01})),el('button',{type:'button',textContent:'Quitar',onclick:()=>{its.splice(k,1);if(!its.length)its.push(vacio());filas();draw()}})))}))}
const vacio=()=>({nom:'',det:'',qty:1,precio:''});
function llenar(t){
  const a=leer(t);$('om').hidden=!!a.length;if(!a.length){$('om').textContent='No encuentro artículos en ese mensaje. Pega el texto completo del pedido.';return}
  its=a.map(i=>({nom:NOM[i.p][0],det:detalle(i),qty:i.qty,precio:valor(i)||''}));const c=t.match(/^.*?(?:Cliente|Customer):[ \t]*(.+)$/mi);$('cli').value=c?c[1].trim():'';
  const s=totales().sub/100;$('env').value=TIENDA.envioGratisDesde&&s>=TIENDA.envioGratisDesde?0:TIENDA.envio;$('para').value='Personalized 3D printed gifts';$('pg').open=false;filas();draw()}
function limpia(){its=[vacio()];$('num').value=mem('sig')||'1001';$('fecha').value=hoy();$('cli').value='';$('para').value='Personalized gifts';$('env').value=TIENDA.envio;$('ord').value='';$('om').hidden=$('falta').hidden=true;$('pg').open=true;filas();draw()}
async function hacerPdf(){
  const f=[];if(!$('num').value.trim())f.push('número');if(!$('fecha').value)f.push('fecha');if(!$('cli').value.trim())f.push('cliente');if(!$('zel').value.trim())f.push('Zelle');if(its.some(i=>!i.nom.trim()||i.precio===''||!(+i.qty>0)))f.push('nombre, cantidad y precio de cada artículo');
  $('falta').hidden=!f.length;if(f.length){$('falta').textContent='Falta: '+f.join(', ')+'.';return null}
  draw();const j=new Uint8Array(await(await new Promise(r=>cv.toBlob(r,'image/jpeg',.9))).arrayBuffer()),E=new TextEncoder(),out=[],pos=[];let n=0;const put=x=>{const b=typeof x==='string'?E.encode(x):x;out.push(b);n+=b.length};
  const s=Math.min(612/cv.width,792/cv.height),w=cv.width*s,h=cv.height*s,c='0.992 0.973 0.945 rg 0 0 612 792 re f q '+[w,0,0,h,(612-w)/2,(792-h)/2].map(v=>v.toFixed(2)).join(' ')+' cm /I Do Q';
  put('%PDF-1.4\n');const ob=(...b)=>{pos.push(n);put(pos.length+' 0 obj\n');b.forEach(put);put('\nendobj\n')};
  ob('<</Type/Catalog/Pages 2 0 R>>');ob('<</Type/Pages/Kids[3 0 R]/Count 1>>');ob('<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
  ob('<</Type/XObject/Subtype/Image/Width '+cv.width+'/Height '+cv.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+j.length+'>>\nstream\n',j,'\nendstream');ob('<</Length '+c.length+'>>\nstream\n'+c+'\nendstream');
  const x=n;put('xref\n0 6\n0000000000 65535 f \n'+pos.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF');
  const m=$('num').value.trim().match(/^(.*?)(\d+)$/);if(m)mem('sig',m[1]+String(+m[2]+1).padStart(m[2].length,'0'));
  const lim=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_|_$/g,'');return new File(out,'Invoice_'+lim($('num').value)+'_'+lim($('cli').value)+'.pdf',{type:'application/pdf'})}
$('pdf').onclick=async()=>{const f=await hacerPdf();if(f)save(f,f.name)};
try{if(navigator.canShare&&navigator.canShare({files:[new File(['x'],'a.pdf',{type:'application/pdf'})]}))$('comp').hidden=false}catch(e){}
$('comp').onclick=async()=>{const f=await hacerPdf();if(!f)return;try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')save(f,f.name)}};
$('load').onclick=()=>llenar($('ord').value);$('nueva').onclick=()=>{limpia();scrollTo(0,0)};$('mas').onclick=()=>{its.push(vacio());filas();draw()};
for(const i of['num','fecha','cli','para','env'])$(i).addEventListener('input',draw);
for(const i of['zel','ig']){$(i).value=mem(i);$(i).addEventListener('input',()=>{mem(i,$(i).value);draw()})}
limpia();if(location.search==='?pedido'){const t=mem('pedido');if(t){$('ord').value=t;llenar(t)}}
bg.onload=()=>{lista=true;draw()};bg.src='../assets/factura.jpg';
})();
