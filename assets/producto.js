/* Página de un modelo con nombre: piñones, caja o llavero */
(()=>{
const p=document.body.dataset.producto,MAX=TIENDA.productos[p].maximo,C=TIENDA.colores;let qty=1,item=null,tm;
const V=window.VISOR=Visor($('cv'),()=>{$('nogl').hidden=false;$('spin').hidden=true});
const val=n=>document.querySelector('[name='+n+']:checked').value;
for(const[k,def]of[[1,$('s1').dataset.def],[2,'Blanco']]){let d=C.findIndex(c=>c[0]===def);if(d<0)d=k===1?0:C.length-1;
  C.forEach(([n,h],i)=>{const l=document.createElement('label'),r=document.createElement('input'),s=document.createElement('i');n=L(C[i][2]||n,n);l.title=n;r.type='radio';r.name='k'+k;r.value=i;r.checked=i===d;r.setAttribute('aria-label',n);s.style.background=h;r.onchange=update;l.append(r,s);$('s'+k).append(l)})}
$('pr').textContent=precio(p);$('lim').textContent=L('Up to '+MAX+' characters, including spaces.','Máximo '+MAX+' letras; los espacios también cuentan.')+(p==='caja'?L(' Leave it blank for no name.',' Déjalo vacío si la quieres sin nombre.'):'');
function update(){
  const font=val('font'),F=GLYPHS[font];let raw=$('name').value.normalize('NFC').replace(/\s+/g,' ').trim();if($('up').checked)raw=raw.toUpperCase();
  const all=[...raw],bad=[...new Set(all.filter(c=>c!==' '&&!F[c]))],over=all.length-MAX,text=all.filter(c=>c===' '||F[c]).slice(0,MAX).join('').trim(),m=[],a=C[+val('k1')],b=C[+val('k2')];
  if(over>0)m.push(L('That name is too long: remove '+over+(over>1?' characters.':' character.'),'El nombre es muy largo: quita '+over+(over>1?' letras.':' letra.')));if(bad.length)m.push(L("We can't print this character: "+bad.join(' ')+'. Remove it to continue.','No tenemos este carácter: '+bad.join(' ')+'. Quítalo para continuar.'));
  if(!text&&p!=='caja')m.push(L('Enter at least one letter.','Escribe al menos una letra.'));if(a===b&&text)m.push(L('With matching colors, the letters will be harder to read.','Con el mismo color, las letras se verán menos.'));
  let ok=over<=0&&!bad.length&&(!!text||p==='caja');
  $('cnt').textContent=all.length+L(' of ',' de ')+MAX;$('n1').textContent=colorN(a[0]);$('n2').textContent=colorN(b[0]);$('q').textContent=qty;
  item={p,text,font,c1:a[0],c2:b[0],qty};if(p==='caja')item.alto=+val('alto');
  if(text||p==='caja')try{const r=Engine.PROD[p](item,F,ADV[font]);V.set(r.show,r.view);V.colors(a[1],b[1]);$('dim').textContent=r.size.map(x=>(x/L(25.4,10)).toLocaleString(L('en','es'),{maximumFractionDigits:1})).join(' × ')+L(' in',' cm')}catch(e){ok=false;m.push(L("We couldn't create this name. Try another one.",'No se pudo generar este nombre. Prueba con otro.'))}
  $('add').disabled=!ok;$('msg').textContent=m.join(' ');$('msg').hidden=!m.length;return ok}
$('name').oninput=()=>{clearTimeout(tm);tm=setTimeout(update,120);$('done').hidden=true};
document.querySelectorAll('[name=font],[name=alto],#up').forEach(r=>r.onchange=update);
$('less').onclick=()=>{qty=Math.max(1,qty-1);update()};$('more').onclick=()=>{qty=Math.min(99,qty+1);update()};
$('spin').onclick=()=>V.play(5000);
$('add').onclick=()=>{clearTimeout(tm);if(!update())return;Cart.add(item);$('done').hidden=false;$('done').scrollIntoView({block:'nearest'})};
const q=new URLSearchParams(location.search).get('nombre');if(q)$('name').value=q;update();
})();
