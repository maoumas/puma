/* Pedido compartido por todas las páginas */
const $=i=>document.getElementById(i);
const ES=document.documentElement.lang==='es',L=(en,es)=>ES?es:en;
const NOM={pinones:['Spinning gear name','Piñones con nombre'],caja:['Jewelry box','Cajita para joyas'],llavero:['Name keychain','Llavero con nombre'],litofania:['Photo lithophane','Litofanía con tu foto']};
const INFO=Object.fromEntries(Object.entries(NOM).map(([k,v])=>[k,L(...v)]));
const FNT={slab:['Slab','Con remates'],sans:['Plain','Lisa']},ALT={20:['Low','Baja'],30:['Medium','Mediana'],45:['Tall','Alta']};
const TAM={'4x6':[101,152],'5x7':[126,177]},TAMN={'4x6':['4 × 6 in','10 × 15 cm (4 × 6 in)'],'5x7':['5 × 7 in','13 × 18 cm (5 × 7 in)']};
const OPC={placa:['Panel only','Solo la placa'],marco:['With frame and stand, no light','Con marco y base, sin luz'],completa:['Complete: frame, light box and LED panel','Completa: marco, caja y panel LED']};
const colorN=n=>{const c=TIENDA.colores.find(c=>c[0]===n);return c?L(c[2]||c[0],c[0]):n};
const Cart={
  get(){try{return JSON.parse(localStorage.getItem('pedido')||'[]').filter(i=>INFO[i.p]).map(i=>i.p==='litofania'&&!TAM[i.tam]?{...i,tam:/13/.test(i.tam)?'5x7':'4x6'}:i).map(i=>i.p==='litofania'&&!OPC[i.opc]?{...i,opc:'placa'}:i)}catch(e){return Cart.mem||[]}},
  set(a){Cart.mem=a;try{localStorage.setItem('pedido',JSON.stringify(a));return true}catch(e){return false}finally{badge()}},
  add(i){return Cart.set([...Cart.get(),i])}
};
function badge(){const n=Cart.get().reduce((s,i)=>s+i.qty,0);document.querySelectorAll('.cartlink b').forEach(b=>b.textContent=n)}
const usd=n=>'$'+(Number.isInteger(n)?n:n.toFixed(2));
const valor=i=>{const v=TIENDA.productos[i.p].precio;return typeof v==='object'?(v[i.tam]||{})[i.opc]||0:v||0};
const ACONF=L('Price to be confirmed','Precio a confirmar');
const precio=(p,it)=>{const v=TIENDA.productos[p].precio;if(typeof v==='object'&&!it){const m=Math.min(...Object.values(v).flatMap(o=>Object.values(o)));return m?L('From ','Desde ')+usd(m):ACONF}const n=valor({...it,p});return n?usd(n):ACONF};
function cuenta(items){const sub=items.reduce((s,i)=>s+valor(i)*i.qty,0),falta=items.some(i=>!valor(i)),env=TIENDA.envioGratisDesde&&sub>=TIENDA.envioGratisDesde?0:TIENDA.envio;
  return[[L('Subtotal','Subtotal'),usd(sub)+(falta?' + '+L('items to be confirmed','artículos por confirmar'):'')],[L('Shipping & handling (US)','Manejo y envío (EE. UU.)'),env?usd(env):L('Free','Gratis')],[L('Total before tax','Total antes de impuestos'),falta?ACONF:usd(Math.round((sub+env)*100)/100)]]}
// Líneas de un artículo; el taller lee este mismo texto, en inglés o en español
function lineas(i){
  const q=L('Quantity: ','Cantidad: ')+i.qty;
  if(i.p==='litofania')return[L('Size: ','Tamaño: ')+L(...TAMN[i.tam])+' '+(i.vert?L('portrait','vertical'):L('landscape','horizontal')),L('Option: ','Opción: ')+L(...OPC[i.opc]),...(i.opc==='marco'?[L('Frame color: ','Color del marco: ')+colorN(i.c1)]:[]),q];
  return[L('Name: ','Nombre: ')+(i.text||L('(no name)','(sin nombre)')),L('Lettering: ','Tipo de letra: ')+L(...FNT[i.font]),...(i.p==='caja'?[L('Height: ','Altura: ')+L(...ALT[i.alto])]:[]),L('Main color: ','Color principal: ')+colorN(i.c1),L('Letter color: ','Color de letras: ')+colorN(i.c2),q];
}
function mensaje(items,quien,nota){
  return[L('Order ','Pedido ')+TIENDA.nombre,L('Customer: ','Cliente: ')+quien,...items.flatMap((i,k)=>['',(k+1)+') '+INFO[i.p],...lineas(i),L('Price each: ','Precio c/u: ')+precio(i.p,i)]),'',...cuenta(items).map(l=>l.join(': ')),...(nota?['',L('Note: ','Nota: ')+nota.replace(/\s+/g,' ')]:[]),...(items.some(i=>i.p==='litofania')?['',L("I'm sending the lithophane photo next.",'Enseguida envío la foto para la litofanía.')]:[])].join('\n');
}
function leer(txt){
  const out=[],busca=(o,v,d)=>(Object.entries(o).find(([,n])=>n.some(x=>v.toLowerCase().startsWith(x.toLowerCase())))||[d])[0];
  for(const b of txt.replace(/\r/g,'').split(/^(?=\s*\d+\)\s)/m)){
    const p=(Object.entries(NOM).find(([,n])=>n.some(x=>b.includes(x)))||[])[0]||(/Color de piñones/i.test(b)?'pinones':null);if(!p)continue;
    const g=(...ks)=>{for(const k of ks){const m=b.match(new RegExp('^.*?'+k+':[ \\t]*(.+)$','mi'));if(m)return m[1].trim()}return''},qty=Math.max(1,parseInt(g('Cantidad','Quantity'))||1);
    const col=v=>(TIENDA.colores.find(c=>[c[0],c[2]].some(x=>x&&x.toLowerCase()===v.toLowerCase()))||[v])[0];
    if(p==='litofania'){const t=g('Tamaño','Size');if(t)out.push({p,tam:/13|5 × 7/.test(t)?'5x7':'4x6',vert:!/horizontal|landscape/i.test(t),opc:busca(OPC,g('Opción','Option')||'-','placa'),c1:col(g('Color del marco','Frame color')),qty});continue}
    const n=g('Nombre','Name');if(!n)continue;
    out.push({p,text:/^\((sin nombre|no name)\)$/.test(n)?'':n,font:busca(FNT,g('Tipo de letra','Lettering')||'Slab','slab'),c1:col(g('Color principal','Color de piñones','Main color')),c2:col(g('Color de letras','Letter color')),alto:+busca(ALT,g('Altura','Height')||'Mediana',30),qty})}
  return out;
}
const save=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)};
async function compartirFoto(url,name){
  const b=await(await fetch(url)).blob(),f=new File([b],name,{type:'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}
  save(b,name);
}
badge();addEventListener('pageshow',badge);
