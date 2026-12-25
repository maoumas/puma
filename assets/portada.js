(()=>{
document.querySelectorAll('.card').forEach(c=>{const t=TIENDA.productos[c.dataset.p];c.hidden=!t.activo;c.querySelector('.pr').textContent=precio(c.dataset.p)});
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
$('ay').textContent=TIENDA.whatsapp?'Se abrirá WhatsApp con el pedido escrito. Solo falta tocar enviar. El precio y la entrega se confirman por el chat.':'Se abrirá WhatsApp con el pedido escrito. Elige el chat de '+TIENDA.nombre+' y toca enviar.';
function draw(){
  const a=Cart.get();$('vacio').hidden=!!a.length;$('lleno').hidden=!a.length;$('lista').replaceChildren(...a.map((i,k)=>{
    const ch=d=>{const b=Cart.get();b[k].qty=Math.max(1,Math.min(99,b[k].qty+d));Cart.set(b);draw()};
    return el('div',{className:'item'},el('h3',{textContent:INFO[i.p]}),el('p',{textContent:lineas(i).slice(0,-1).join(' · ')}),el('p',{textContent:precio(i.p)}),
      el('div',{className:'row'},el('div',{className:'qty'},Object.assign(el('button',{type:'button',textContent:'−',onclick:()=>ch(-1)}),{ariaLabel:'Quitar uno'}),el('output',{textContent:i.qty}),Object.assign(el('button',{type:'button',textContent:'+',onclick:()=>ch(1)}),{ariaLabel:'Agregar uno'})),
        el('button',{type:'button',className:'link',textContent:'Eliminar',onclick:()=>{const b=Cart.get();b.splice(k,1);Cart.set(b);draw()}})))}));
  const l=a.filter(i=>i.p==='litofania');$('fotos').hidden=!l.length;$('fb').replaceChildren(...l.map((i,k)=>i.foto?el('button',{type:'button',textContent:'Enviar foto'+(l.length>1?' '+(k+1):''),onclick:()=>compartirFoto(i.foto,'litofania_'+(k+1)+'_'+i.tam.replace(/\D+/g,'x').replace(/x$/,'')+'.jpg')}):el('small',{textContent:'Envía la foto original de la litofanía '+(k+1)+'.'})))}
function texto(){const q=$('quien').value.trim();$('falta').hidden=!!q;if(!q){$('falta').textContent='Escribe tu nombre para enviar el pedido.';$('quien').focus();return null}return mensaje(Cart.get(),q,$('nota').value.trim())}
$('wa').onclick=()=>{const t=texto();if(t)window.open('https://wa.me/'+TIENDA.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(t),'_blank','noopener')};
$('copy').onclick=async()=>{const t=texto();if(!t)return;try{await navigator.clipboard.writeText(t);$('copy').textContent='Pedido copiado'}catch(e){prompt('Copia tu pedido:',t)}setTimeout(()=>$('copy').textContent='Copiar el pedido',2500)};
draw();addEventListener('pageshow',draw);if(location.hash==='#pedido')$('pedido').scrollIntoView();
})();
