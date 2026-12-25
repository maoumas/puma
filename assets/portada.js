(()=>{
document.querySelectorAll('.card').forEach(c=>{const t=TIENDA.productos[c.dataset.p];c.hidden=!t.activo;c.querySelector('.pr').textContent=precio(c.dataset.p)});
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
$('env').textContent=L('Flat US shipping & handling: '+usd(TIENDA.envio)+' per order.','Manejo y envío fijo en EE. UU.: '+usd(TIENDA.envio)+' por pedido.')+(TIENDA.envioGratisDesde?L(' Free on orders of ',' Gratis en compras desde ')+usd(TIENDA.envioGratisDesde)+L(' or more.','.'):'');
$('ay').textContent=L('WhatsApp will open with your order written out. Just tap send. We confirm delivery and payment in the chat.','Se abrirá WhatsApp con el pedido escrito. Solo falta tocar enviar. La entrega y el pago se confirman por el chat.');
function draw(){
  const a=Cart.get();$('tot').replaceChildren(...cuenta(a).flatMap(([k,v])=>[el('dt',{textContent:k}),el('dd',{textContent:v})]));$('vacio').hidden=!!a.length;$('lleno').hidden=!a.length;$('lista').replaceChildren(...a.map((i,k)=>{
    const ch=d=>{const b=Cart.get();b[k].qty=Math.max(1,Math.min(99,b[k].qty+d));Cart.set(b);draw()};
    return el('div',{className:'item'},el('h3',{textContent:INFO[i.p]}),el('p',{textContent:lineas(i).slice(0,-1).join(' · ')}),el('p',{textContent:precio(i.p,i.tam)}),
      el('div',{className:'row'},el('div',{className:'qty'},Object.assign(el('button',{type:'button',textContent:'−',onclick:()=>ch(-1)}),{ariaLabel:L('Remove one','Quitar uno')}),el('output',{textContent:i.qty}),Object.assign(el('button',{type:'button',textContent:'+',onclick:()=>ch(1)}),{ariaLabel:L('Add one','Agregar uno')})),
        el('button',{type:'button',className:'link',textContent:L('Remove','Eliminar'),onclick:()=>{const b=Cart.get();b.splice(k,1);Cart.set(b);draw()}})))}));
  const l=a.filter(i=>i.p==='litofania');$('fotos').hidden=!l.length;$('fb').replaceChildren(...l.map((i,k)=>i.foto?el('button',{type:'button',textContent:L('Send photo','Enviar foto')+(l.length>1?' '+(k+1):''),onclick:()=>compartirFoto(i.foto,L('lithophane_','litofania_')+(k+1)+'_'+i.tam+'.jpg')}):el('small',{textContent:L('Send us the original photo for lithophane ','Envía la foto original de la litofanía ')+(k+1)+'.'})))}
function texto(){const q=$('quien').value.trim();$('falta').hidden=!!q;if(!q){$('falta').textContent=L('Enter your name to send the order.','Escribe tu nombre para enviar el pedido.');$('quien').focus();return null}return mensaje(Cart.get(),q,$('nota').value.trim())}
$('wa').onclick=()=>{const t=texto();if(t)window.open('https://wa.me/'+TIENDA.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(t),'_blank','noopener')};
$('copy').onclick=async()=>{const t=texto();if(!t)return;try{await navigator.clipboard.writeText(t);$('copy').textContent=L('Order copied','Pedido copiado')}catch(e){prompt(L('Copy your order:','Copia tu pedido:'),t)}setTimeout(()=>$('copy').textContent=L('Copy order','Copiar el pedido'),2500)};
draw();addEventListener('pageshow',draw);if(location.hash==='#pedido')$('pedido').scrollIntoView();
})();
