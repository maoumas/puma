/* Recorte y vista de litofanía. Todo ocurre en el dispositivo. */
(()=>{
{const s=$('cm');TIENDA.colores.forEach(c=>s.append(new Option(L(c[2]||c[0],c[0]),c[0])));s.value=TIENDA.colores.some(c=>c[0]==='Negro')?'Negro':TIENDA.colores[0][0]}
let img=null,z=1,ox=0,oy=0,qty=1;const cv=$('cv'),X=cv.getContext('2d',{willReadFrequently:true});
const val=n=>document.querySelector('[name='+n+']:checked').value,dims=()=>{const[a,b]=TAM[val('tam')];return val('ori')==='v'?[a,b]:[b,a]};
function paint(ctx,w,h,luz){
  const s=Math.max(w/img.naturalWidth,h/img.naturalHeight)*z,iw=img.naturalWidth*s,ih=img.naturalHeight*s,mx=(iw-w)/2,my=(ih-h)/2;ox=Math.max(-1,Math.min(1,ox));oy=Math.max(-1,Math.min(1,oy));
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,-mx+ox*mx,-my+oy*my,iw,ih);
  const d=ctx.getImageData(0,0,w,h),b=+$('bri').value,c=+$('con').value;
  for(let i=0;i<d.data.length;i+=4){let l=(.2126*d.data[i]+.7152*d.data[i+1]+.0722*d.data[i+2])/255;l=Math.max(0,Math.min(1,(l-.5)*c+.5+b));
    if(luz){const g=.1+.9*l;d.data[i]=255*g;d.data[i+1]=236*Math.pow(g,1.12);d.data[i+2]=196*Math.pow(g,1.35)}else d.data[i]=d.data[i+1]=d.data[i+2]=l*255}
  ctx.putImageData(d,0,0)}
function draw(){
  const T=TIENDA.productos.litofania.precio[val('tam')]||{};document.querySelectorAll('[name=opc]').forEach(r=>{const v=T[r.value];r.closest('label').hidden=!v;r.closest('label').querySelector('b').textContent=v?usd(v):''});
  let o=document.querySelector('[name=opc]:checked');if(!T[o.value]){o=document.querySelector('[name=opc][value='+(T.marco?'marco':Object.keys(T)[0])+']');o.checked=true}
  $('fm').hidden=o.value!=='marco';$('luz').hidden=o.value==='completa';$('pr').textContent=precio('litofania',{tam:val('tam'),opc:o.value});const[w,h]=dims(),k=640/Math.max(w,h);cv.width=Math.round(w*k);cv.height=Math.round(h*k);$('add').disabled=!img;$('q').textContent=qty;$('hint').hidden=!!img;$('aj').hidden=!img;if(img)paint(X,cv.width,cv.height,true);else{X.fillStyle='#3a3850';X.fillRect(0,0,cv.width,cv.height)}}
$('foto').onchange=e=>{const f=e.target.files[0];if(!f)return;const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{img=i;z=1;ox=oy=0;$('zoom').value=1;$('msg').hidden=true;const v=i.naturalHeight>=i.naturalWidth?'v':'h';document.querySelector('[name=ori][value='+v+']').checked=true;draw()};i.onerror=()=>{$('msg').textContent=L("We couldn't open that image. Try a JPG or PNG photo.",'No se pudo abrir esa imagen. Prueba con una foto JPG o PNG.');$('msg').hidden=false};i.src=u};
document.querySelectorAll('[name=tam],[name=ori],[name=opc]').forEach(r=>r.onchange=draw);for(const i of['bri','con'])$(i).oninput=draw;$('zoom').oninput=()=>{z=+$('zoom').value;draw()};
let last=null;cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY]};cv.onpointerup=cv.onpointercancel=()=>last=null;
cv.onpointermove=e=>{if(!last||!img)return;const r=cv.getBoundingClientRect(),s=Math.max(r.width/img.naturalWidth,r.height/img.naturalHeight)*z,mx=(img.naturalWidth*s-r.width)/2,my=(img.naturalHeight*s-r.height)/2;if(mx>1)ox+=(e.clientX-last[0])/mx;if(my>1)oy+=(e.clientY-last[1])/my;last=[e.clientX,e.clientY];draw()};
$('less').onclick=()=>{qty=Math.max(1,qty-1);draw()};$('more').onclick=()=>{qty=Math.min(99,qty+1);draw()};
$('add').onclick=()=>{const[w,h]=dims(),c=document.createElement('canvas');c.width=w*7;c.height=h*7;paint(c.getContext('2d'),c.width,c.height,false);const foto=c.toDataURL('image/jpeg',.88),it={p:'litofania',tam:val('tam'),vert:val('ori')==='v',opc:val('opc'),c1:$('cm').value,qty,foto};
  if(!Cart.add(it)){const a=Cart.get().filter(i=>i.foto!==foto);delete it.foto;Cart.set([...a,it]);$('nof').hidden=false}$('done').hidden=false;$('done').scrollIntoView({block:'nearest'})};
draw();
})();
