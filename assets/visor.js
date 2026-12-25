/* Vista 3D (WebGL, sin dependencias) */
function Visor(cv,onfail){
  const gl=cv.getContext('webgl',{antialias:true,preserveDrawingBuffer:true});if(!gl){onfail();return{set(){},colors(){},play(){}}}
  let cur=null,bufs=[],yaw=-.32,pit=.62,zoom=1,t=0,anim=0,c1=[1,1,1],c2=[0,0,0];const U={},A={},P=gl.createProgram();
  const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(P,o)};
  sh(gl.VERTEX_SHADER,'attribute vec3 p,n;uniform mat4 m;uniform mat3 r;uniform vec3 o;uniform float a;varying vec3 N;void main(){float c=cos(a),s=sin(a);mat3 k=mat3(c,s,0.,-s,c,0.,0.,0.,1.);N=r*k*n;gl_Position=m*vec4(k*p+o,1.);}');
  sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 N;uniform vec3 c;void main(){vec3 n=normalize(N);float d=.42+.5*max(dot(n,normalize(vec3(-.35,.55,.8))),0.)+.14*max(dot(n,normalize(vec3(.8,-.3,.4))),0.);gl_FragColor=vec4(c*d,1.);}');
  gl.linkProgram(P);gl.useProgram(P);gl.enable(gl.DEPTH_TEST);
  for(const u of['m','r','o','a','c'])U[u]=gl.getUniformLocation(P,u);for(const a of['p','n']){A[a]=gl.getAttribLocation(P,a);gl.enableVertexAttribArray(A[a])}
  function set(show,view){
    if(!cur||cur.view.pitch!==view.pitch)pit=view.pitch;cur={view};new Set(bufs.map(b=>b.b)).forEach(b=>gl.deleteBuffer(b));bufs=[];const memo=new Map();
    for(const q of show){if(!q.v.length)continue;
      if(!memo.has(q.v)){const v=q.v,d=new Float32Array(v.length*2);
        for(let i=0;i<v.length;i+=9){const a=v[i+3]-v[i],b=v[i+4]-v[i+1],c=v[i+5]-v[i+2],e=v[i+6]-v[i],f=v[i+7]-v[i+1],g=v[i+8]-v[i+2],x=b*g-c*f,y=c*e-a*g,z=a*f-b*e,l=Math.hypot(x,y,z)||1;
          for(let j=0;j<3;j++)d.set([v[i+j*3],v[i+j*3+1],v[i+j*3+2],x/l,y/l,z/l],(i/3+j)*6)}
        const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);memo.set(q.v,b)}
      bufs.push({b:memo.get(q.v),n:q.v.length/3,o:q.o,a:q.a,L:q.L})}
    draw()}
  function draw(){
    if(!cur)return;const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const[C,E]=[cur.view.c,cur.view.e],largo=E[0]/E[1]>2.2,roll=!largo?0:w/h<1.5?-.62:-.12,c=Math.cos,s=Math.sin;
    const mul=(a,b)=>a.map(r=>b[0].map((_,j)=>r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j]));
    const R=mul([[c(roll),-s(roll),0],[s(roll),c(roll),0],[0,0,1]],mul([[1,0,0],[0,c(pit),s(pit)],[0,-s(pit),c(pit)]],[[c(yaw),-s(yaw),0],[s(yaw),c(yaw),0],[0,0,1]]));
    const wd=E[0]*Math.abs(c(roll))+E[1]*Math.abs(s(roll))+6,hd=E[0]*Math.abs(s(roll))+E[1]+E[2]*.7+6,S=zoom*Math.min(w/(2*wd),h/(2*hd)),kx=2*S/w,ky=2*S/h,D=E[0]+90,kz=1/(D*1.5),f=1/(D*5);
    const T=R.map(r=>-(r[0]*C[0]+r[1]*C[1]+r[2]*C[2])),row=[[...R[0].map(v=>v*kx),T[0]*kx],[...R[1].map(v=>v*ky),T[1]*ky],[...R[2].map(v=>-v*kz),-T[2]*kz],[...R[2].map(v=>-v*f),1-T[2]*f]];
    gl.uniformMatrix4fv(U.m,false,[0,1,2,3].flatMap(k=>row.map(r=>r[k])));gl.uniformMatrix3fv(U.r,false,[0,1,2].flatMap(k=>R.map(r=>r[k])));
    for(const b of bufs){gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(A.n,3,gl.FLOAT,false,24,12);gl.uniform3fv(U.o,b.o);gl.uniform1f(U.a,b.a?b.a(t):0);gl.uniform3fv(U.c,b.L?c2:c1);gl.drawArrays(gl.TRIANGLES,0,b.n)}}
  const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
  const pts=new Map();let pd=0;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);pd=0});
  cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===1){yaw+=(e.clientX-o[0])*.008;pit=Math.max(-.2,Math.min(3.1,pit+(e.clientY-o[1])*.008))}else{const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.max(.5,Math.min(5,zoom*d/pd));pd=d}draw()});
  for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{pts.delete(e.pointerId);pd=0});
  if(window.ResizeObserver)new ResizeObserver(draw).observe(cv);
  return{set,colors(a,b){c1=rgb(a);c2=rgb(b);draw()},at(x){t=x;draw()},
    play(ms){if(anim)return;const t0=performance.now(),st=n=>{const k=Math.min(1,Math.max(0,(n-t0)/ms));t=k*k*(3-2*k);draw();if(k<1)anim=requestAnimationFrame(st);else{anim=0;t=0;draw()}};anim=requestAnimationFrame(st)}};
}
