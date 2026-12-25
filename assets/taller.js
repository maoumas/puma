(()=>{
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e},slug=s=>s.normalize('NFD').replace(/[^A-Za-z0-9]+/g,'');
$('load').onclick=()=>{const a=leer($('ord').value);$('om').hidden=!!a.length;if(a.length)try{localStorage.setItem('factura_pedido',$('ord').value)}catch(e){}$('om').textContent='No encuentro artículos en ese mensaje. Pega el texto completo del pedido.';
  $('res').replaceChildren(...a.map((i,k)=>{
    const box=el('div',{className:'panel'},el('h3',{textContent:(k+1)+') '+INFO[i.p]}),el('pre',{textContent:lineas(i).join('\n')}));
    if(i.p==='litofania'){box.append(el('small',{textContent:'Placa: usa la sección Litofanía, más abajo, con la foto del cliente.'}));
      if(i.opc==='completa')box.append(el('small',{textContent:'Completa: usa tu marco comprado, tu caja impresa y el panel LED.'}));
      if(i.opc==='marco'){const[a,b]=TAM[i.tam],r=Engine.marco(...(i.vert?[a,b]:[b,a])),c=TIENDA.colores.find(c=>c[0]===i.c1)||[i.c1.replace(/[<>&"]/g,'')||'Marco','#333333'];
        box.append(el('button',{type:'button',className:'main',textContent:'Descargar marco y base (3MF)',onclick:async()=>save(await Engine.pack3mf('Marco para litofanía',r.items,[c]),['marco',i.tam,i.vert?'vertical':'horizontal',slug(i.c1)].join('_')+'.3mf')}),el('small',{textContent:r.note}))}
      return box}
    try{const F=GLYPHS[i.font],falta=[...i.text].filter(c=>c!==' '&&!F[c]);if(falta.length||[...i.text].length>14)throw 0;
      const r=Engine.PROD[i.p](i,F,ADV[i.font]),cc=[i.c1,i.c2].map((n,j)=>TIENDA.colores.find(c=>c[0].toLowerCase()===n.toLowerCase())||[n.replace(/[<>&"]/g,'')||'Color '+(j+1),j?'#f4f4f0':'#888888']);
      const f=[i.p,slug(i.text)||'sinnombre',slug(i.c1),'letras',slug(i.c2)].join('_'),stl=(l,n)=>el('button',{type:'button',textContent:n,onclick:()=>save(new Blob([Engine.itemsStl(r.items,l)],{type:'model/stl'}),f+(l?'_letras':'_piezas')+'.stl')});
      box.append(el('button',{type:'button',className:'main',textContent:'Descargar 3MF (2 colores)',onclick:async()=>save(await Engine.pack3mf(INFO[i.p],r.items,cc),f+'.3mf')}),el('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},stl(false,'STL piezas'),...(i.text?[stl(true,'STL letras')]:[])),el('small',{textContent:r.note}))}
    catch(e){box.append(el('p',{className:'msg',textContent:'No se pudo generar este artículo. Revisa el nombre.'}))}
    return box}));if(a.length)$('res').prepend(el('a',{className:'btn main',href:'../factura/?pedido',textContent:'Hacer la factura de este pedido'}))};
for(const t in TAM)for(const o of['vertical','horizontal'])$('lt').append(el('option',{value:t+'|'+o,textContent:TAMN[t][1]+' '+o}));
let img=null;$('lf').onchange=e=>{const f=e.target.files[0];if(!f)return;const i=new Image();i.onload=()=>{img=i;$('lg').disabled=false;const h=i.naturalWidth>i.naturalHeight,r=Math.max(i.naturalWidth,i.naturalHeight)/Math.min(i.naturalWidth,i.naturalHeight);$('lt').value=(Math.abs(r-152/101)<Math.abs(r-177/126)?'4x6':'5x7')+'|'+(h?'horizontal':'vertical');$('lm').hidden=true};i.onerror=()=>{$('lm').textContent='No se pudo abrir esa imagen.';$('lm').hidden=false};i.src=URL.createObjectURL(f)};
$('lg').onclick=()=>{const[t,o]=$('lt').value.split('|');let[W,H]=TAM[t];if(o==='horizontal')[W,H]=[H,W];const nx=Math.round(W/.3)+1,ny=Math.round(H/.3)+1,c=document.createElement('canvas');c.width=nx;c.height=ny;const x=c.getContext('2d'),s=Math.max(nx/img.naturalWidth,ny/img.naturalHeight),w=img.naturalWidth*s,h=img.naturalHeight*s;x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,nx,ny);x.drawImage(img,(nx-w)/2,(ny-h)/2,w,h);
  const d=x.getImageData(0,0,nx,ny).data,g=new Float32Array(nx*ny);for(let i=0;i<g.length;i++)g[i]=(.2126*d[4*i]+.7152*d[4*i+1]+.0722*d[4*i+2])/255;save(new Blob([Engine.litho(g,nx,ny,W,H)],{type:'model/stl'}),'litofania_'+t+'_'+o+'.stl')};
})();
