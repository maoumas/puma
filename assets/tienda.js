/* Pedido compartido por todas las páginas */
const $=i=>document.getElementById(i);
const INFO={pinones:'Piñones con nombre',caja:'Cajita para joyas',llavero:'Llavero con nombre',litofania:'Litofanía con tu foto'};
const FN={slab:'Con remates',sans:'Lisa'},ALTOS={20:'Baja',30:'Mediana',45:'Alta'},TAM={'10 × 15 cm':[100,150],'13 × 18 cm':[130,180]};
const Cart={
  get(){try{return JSON.parse(localStorage.getItem('pedido')||'[]').filter(i=>INFO[i.p])}catch(e){return Cart.mem||[]}},
  set(a){Cart.mem=a;try{localStorage.setItem('pedido',JSON.stringify(a));return true}catch(e){return false}finally{badge()}},
  add(i){return Cart.set([...Cart.get(),i])}
};
function badge(){const n=Cart.get().reduce((s,i)=>s+i.qty,0);document.querySelectorAll('.cartlink b').forEach(b=>b.textContent=n)}
const precio=p=>TIENDA.productos[p].precio||'Precio a confirmar';
// Líneas de un artículo; el taller lee este mismo texto
function lineas(i){
  if(i.p==='litofania')return['Tamaño: '+i.tam+' '+(i.vert?'vertical':'horizontal'),'Cantidad: '+i.qty];
  return['Nombre: '+(i.text||'(sin nombre)'),'Tipo de letra: '+FN[i.font],...(i.p==='caja'?['Altura: '+ALTOS[i.alto]]:[]),'Color principal: '+i.c1,'Color de letras: '+i.c2,'Cantidad: '+i.qty];
}
function mensaje(items,quien,nota){
  return['Pedido '+TIENDA.nombre,'Cliente: '+quien,...items.flatMap((i,k)=>['',(k+1)+') '+INFO[i.p],...lineas(i)]),...(nota?['','Nota: '+nota.replace(/\s+/g,' ')]:[]),...(items.some(i=>i.p==='litofania')?['','Enseguida envío la foto para la litofanía.']:[])].join('\n');
}
function leer(txt){
  const out=[],cab=Object.entries(INFO);
  for(const b of txt.replace(/\r/g,'').split(/^(?=\s*\d+\)\s)/m)){
    const p=(cab.find(([,n])=>b.includes(n))||[])[0]||(/Color de piñones/i.test(b)?'pinones':null);if(!p)continue;
    const g=k=>{const m=b.match(new RegExp('^.*?'+k+':[ \\t]*(.+)$','mi'));return m?m[1].trim():''},qty=Math.max(1,parseInt(g('Cantidad'))||1);
    if(p==='litofania'){const t=g('Tamaño');if(t)out.push({p,tam:Object.keys(TAM).find(k=>t.startsWith(k))||Object.keys(TAM)[0],vert:!/horizontal/i.test(t),qty});continue}
    const n=g('Nombre');if(!n)continue;
    out.push({p,text:n==='(sin nombre)'?'':n,font:/lisa/i.test(g('Tipo de letra'))?'sans':'slab',c1:g('Color principal')||g('Color de piñones'),c2:g('Color de letras'),alto:+(Object.entries(ALTOS).find(([,v])=>v===g('Altura'))||[30])[0],qty})}
  return out;
}
const save=(blob,name)=>{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000)};
async function compartirFoto(url,name){
  const b=await(await fetch(url)).blob(),f=new File([b],name,{type:'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}
  save(b,name);
}
badge();addEventListener('pageshow',badge);
