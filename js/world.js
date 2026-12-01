/* Mundo 3D de JJC Technologies — three.js r149
   Hub central (JJC) + anillo de 8 líneas tecnológicas + 3 estaciones de apoyo. */
(function(){
'use strict';
const T=THREE;
const LC=[0x7138B8,0x007CB8,0x548500,0x245AD0,0xB42A92,0x00877D,0x375A91,0xC45417];   // color de cada línea (del PPTX)
const LS=['IA','SOFTWARE','PROCESOS','DATOS','UX/UI','CALIDAD','DEVOPS','CONSULTORÍA'];
const SC=[5,4,2,3,4,5,5,4];
const COL={bg:0x080E1D,navy:0x14213D,white:0xF4F6FA,blue:0x245AD0,ink:0xD6E1F4};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const bright=(c,k)=>new T.Color(c).lerp(new T.Color(0xffffff),k==null?.4:k);
const hex=(c,k)=>'#'+bright(c,k).getHexString();
const RR=64;                                   // radio del anillo
const AN=i=>-Math.PI/2+i*Math.PI/4;
const PP=i=>V(Math.cos(AN(i))*RR,Math.sin(i*1.3)*4,Math.sin(AN(i))*RR);
const STN={F:V(-30,0,-160),M:V(34,0,-240),B:V(-22,0,-322)};
let R,scene,cam,canvas,W=1,H=1,T0=0,ready=false,paused=false;
const upd=[],P={focus:-1,sel:[0,0,0,0,0,0,0,0],hl:null,net:0,enf:0,step:0,prac:0,row:0,pulse:0};
const pointer={x:0,y:0};
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
/* ---------- utilidades ---------- */
const GLOW=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function mat(c,ei,o){o=o||{};return new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:ei==null?.3:ei,roughness:.4,metalness:.3,transparent:o.op!=null,opacity:o.op==null?1:o.op,side:o.side||T.FrontSide})}
function glow(c,s,op){const sp=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:op==null?.8:op}));sp.scale.set(s,s,1);return sp}
function label(txt,o){o=o||{};const w=o.w||512,h=o.h||128,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');let fs=o.fs||64;const f=()=>(o.weight||800)+' '+fs+'px '+(o.font||'Bricolage')+', sans-serif';x.font=f();while(x.measureText(txt).width>w-30&&fs>14){fs-=4;x.font=f()}
 x.textAlign='center';x.textBaseline='middle';x.fillStyle=o.color||'#F4F6FA';if(o.glow){x.shadowColor=o.glow;x.shadowBlur=22}x.fillText(txt,w/2,h/2);const t=new T.CanvasTexture(c);t.anisotropy=4;
 const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:o.op==null?1:o.op}));const sz=o.size||1.2;s.scale.set(sz*w/h,sz,1);return s}
function plane(w,h,pw,ph,draw,basic){const c=document.createElement('canvas');c.width=pw;c.height=ph;draw(c.getContext('2d'),pw,ph);const t=new T.CanvasTexture(c);t.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false}))}
function edges(mesh,c,op){const e=new T.LineSegments(new T.EdgesGeometry(mesh.geometry),new T.LineBasicMaterial({color:c,transparent:true,opacity:op==null?.9:op}));mesh.add(e);return e}
function wire(geo,c,op){return new T.LineSegments(new T.WireframeGeometry(geo),new T.LineBasicMaterial({color:c,transparent:true,opacity:op==null?.6:op}))}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function ringMesh(r,tube,c,op){return new T.Mesh(new T.TorusGeometry(r,tube,8,96),new T.MeshBasicMaterial({color:c,transparent:true,opacity:op==null?.8:op,blending:T.AdditiveBlending,depthWrite:false}))}
/* ---------- entorno ---------- */
function env(){
 scene.background=new T.Color(COL.bg);scene.fog=new T.Fog(COL.bg,90,560);
 scene.add(new T.AmbientLight(0x8fa6dd,.8));const d=new T.DirectionalLight(0xffffff,.9);d.position.set(14,30,40);scene.add(d);
 const N=3400,pos=new Float32Array(N*3),col=new Float32Array(N*3),r=rng(7),cw=new T.Color(COL.white),cb=new T.Color(0x6f95ff);
 for(let i=0;i<N;i++){pos[i*3]=(r()-.5)*900;pos[i*3+1]=(r()-.5)*260;pos[i*3+2]=-520+r()*660;const k=r(),c=k<.12?bright(LC[(r()*8)|0],.35):k<.5?cb:cw;col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
 const pts=new T.Points(g,new T.PointsMaterial({size:2.3,map:GLOW,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.9}));scene.add(pts);
 upd.push((dt,t)=>{pts.rotation.y=t*.004});
 // nebulosas de color
 [[0,0,0,120,0x245AD0,.2],[-30,0,-160,90,0x007CB8,.16],[34,0,-240,90,0x7138B8,.16],[-22,0,-322,100,0xB42A92,.15]].forEach(n=>{const s=glow(n[4],n[3],n[5]);s.position.set(n[0],n[1],n[2]-10);scene.add(s)});
}
/* ---------- warp ---------- */
let warp=null;
function buildWarp(){const N=320,pos=new Float32Array(N*6),pts=[],r=rng(3);for(let i=0;i<N;i++)pts.push(V((r()-.5)*90,(r()-.5)*60,(r()-.5)*120));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
 const m=new T.LineSegments(g,new T.LineBasicMaterial({color:0x9fbcff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));m.frustumCulled=false;scene.add(m);warp={m:m,pts:pts,pos:pos,g:g,N:N}}
function updWarp(vel,amt){if(!warp)return;warp.m.material.opacity=clamp(amt,0,1)*.9;if(amt<.01)return;const c=cam.position,L=.045;
 for(let i=0;i<warp.N;i++){const p=warp.pts[i];['x','y','z'].forEach((k,j)=>{const half=[45,30,60][j];let d=p[k]-c[k];d=((d+half)%(half*2)+half*2)%(half*2)-half;p[k]=c[k]+d});
  warp.pos.set([p.x,p.y,p.z,p.x-vel.x*L,p.y-vel.y*L,p.z-vel.z*L],i*6)}warp.g.attributes.position.needsUpdate=true}
/* ---------- HUB (portada y cierre) ---------- */
const hub={};
function tileTex(i){const w=512,h=360;return plane(4.8,3.4,w,h,(x)=>{const c=hex(LC[i],0),l=hex(LC[i],.38);const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,l);g.addColorStop(.55,c);g.addColorStop(1,c);rr(x,4,4,w-8,h-8,34);x.fillStyle=g;x.fill();x.lineWidth=5;x.strokeStyle='rgba(255,255,255,.55)';x.stroke();
 x.fillStyle='#fff';x.textBaseline='alphabetic';x.font='800 190px Bricolage, sans-serif';x.fillText(String(i+1).padStart(2,'0'),34,200);x.font='700 46px Inter, sans-serif';x.fillText(LS[i],38,310)})}
function buildHub(){const g=new T.Group();scene.add(g);hub.g=g;
 const core=new T.Mesh(new T.IcosahedronGeometry(4.2,2),mat(0x1a3f9c,.7));g.add(core);hub.core=core;
 const w1=wire(new T.IcosahedronGeometry(4.9,1),0xbcd0ff,.55);g.add(w1);hub.w1=w1;
 g.add(glow(0x4d7dff,46,.55));g.add(glow(0xffffff,14,.35));
 hub.rings=[[7.4,.1,0xffffff,.55,[1.2,0,.3]],[8.6,.07,0x6f95ff,.6,[.4,0,1.2]],[9.8,.05,0xb58cf0,.5,[1.9,0,-.4]]].map(d=>{const r=ringMesh(d[0],d[1],d[2],d[3]);r.rotation.set(...d[4]);g.add(r);return r});
 const t1=label('JJC',{size:3,color:'#ffffff',glow:'#4d7dff',w:512,h:200,fs:150});t1.position.set(0,.5,5.4);g.add(t1);hub.t1=t1;
 const t2=label('TECHNOLOGIES',{size:.9,color:'#D6E1F4',font:'Inter',weight:700,w:700,h:90,fs:46});t2.position.set(0,-1.9,5.4);g.add(t2);
 // 8 fichas: la portada original, en 3D
 hub.tiles=[...Array(8)].map((_,i)=>{const m=tileTex(i);g.add(m);const gl=glow(bright(LC[i],.2),9,.45);m.add(gl);gl.position.z=-.3;return{m:m,i:i}});
 // ondas de energía
 hub.pulses=[0,1,2].map(i=>{const m=new T.Mesh(new T.RingGeometry(5,5.25,64),new T.MeshBasicMaterial({color:0x8fb2ff,transparent:true,opacity:0,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}));m.rotation.x=Math.PI/2;g.add(m);return{m:m,k:i/3}});
 // anillo de órbita del catálogo y rayos hub → planetas
 const lp=[];for(let i=0;i<=128;i++){const a=i/128*Math.PI*2;lp.push(V(Math.cos(a)*RR,0,Math.sin(a)*RR))}
 const orb=new T.Line(new T.BufferGeometry().setFromPoints(lp),new T.LineBasicMaterial({color:0x6f95ff,transparent:true,opacity:.28}));scene.add(orb);hub.orb=orb;
 hub.beams=[...Array(8)].map((_,i)=>{const p=PP(i);const l=new T.Line(new T.BufferGeometry().setFromPoints([V(0,0,0),p]),new T.LineBasicMaterial({color:bright(LC[i],.3),transparent:true,opacity:0}));scene.add(l);const pk=[0,1].map(()=>{const s=new T.Mesh(new T.SphereGeometry(.5,10,10),new T.MeshBasicMaterial({color:bright(LC[i],.6),transparent:true,opacity:0}));scene.add(s);return s});return{l:l,pk:pk,p:p}});
 upd.push((dt,t)=>{
  core.rotation.y=t*.2;core.rotation.x=t*.1;w1.rotation.y=-t*.15;w1.rotation.z=t*.07;hub.rings.forEach((r,i)=>{r.rotation.z+=dt*(.25+i*.12)*(i%2?-1:1)});
  const row=P.row;
  hub.tiles.forEach((o,i)=>{const a=t*.12+i/8*Math.PI*2,rad=13.5;
   const op=V(Math.cos(a)*rad,Math.sin(a*2+i)*1.4+Math.sin(a)*2.2,Math.sin(a)*rad);
   const rp=V((i-3.5)*5.3,-11.5,3);
   o.m.position.lerpVectors(op,rp,row);
   // las fichas siempre dan la cara a la cámara (texto legible) con un giro leve según su posición
   o.m.quaternion.copy(cam.quaternion);o.m.rotateY(Math.max(-.5,Math.min(.5,o.m.position.x/38)));
   o.m.scale.setScalar((innerWidth<=860?.62:1)*lerp(1,.78,row)*(1+Math.sin(t*1.4+i)*.02))});
  hub.pulses.forEach(p=>{p.k=(p.k+dt*.22)%1;p.m.scale.setScalar(1+p.k*6);p.m.material.opacity=(1-p.k)*.5});
  const net=P.net;hub.orb.material.opacity=lerp(hub.orb.material.opacity,.12+net*.3,.08);
  hub.beams.forEach((b,i)=>{const on=net*(P.hl?(P.hl[i]?1:.2):1);b.l.material.opacity=lerp(b.l.material.opacity,on*.55,.1);
   b.pk.forEach((s,j)=>{const k=(t*.35+j*.5+i*.13)%1;s.position.lerpVectors(V(0,0,0),b.p,k);s.material.opacity=on>.3?.95*on:0;s.scale.setScalar(.6+Math.sin(k*Math.PI))})})
 })}
/* ---------- PLANETAS (8 líneas) ---------- */
const planets=[];
function gear(Rr,n,th,c){const g=new T.Group();const b=new T.Mesh(new T.CylinderGeometry(Rr,Rr,th,36),mat(c,.35));b.rotation.x=Math.PI/2;g.add(b);
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const t=new T.Mesh(new T.BoxGeometry(Rr*.4,Rr*.36,th),mat(c,.55));t.position.set(Math.cos(a)*(Rr+Rr*.12),Math.sin(a)*(Rr+Rr*.12),0);t.rotation.z=a;g.add(t)}
 const h=new T.Mesh(new T.TorusGeometry(Rr*.45,Rr*.08,8,28),mat(0xffffff,.5));g.add(h);return g}
function codeTex(c){return plane(4.8,3.2,512,340,(x,w,h)=>{rr(x,4,4,w-8,h-8,28);x.fillStyle='rgba(8,14,30,.93)';x.fill();x.lineWidth=5;x.strokeStyle=hex(c,.35);x.stroke();
 ['#ff6b6b','#ffd166','#06d6a0'].forEach((q,i)=>{x.fillStyle=q;x.beginPath();x.arc(36+i*30,38,9,0,7);x.fill()});const r=rng(c);
 for(let i=0;i<8;i++){const ind=(r()<.4?1:0)*36,len=80+r()*230;x.fillStyle=i%3===0?hex(c,.45):'rgba(214,225,244,.7)';rr(x,40+ind,80+i*30,len,13,7);x.fill()}})}
function phoneTex(c){return plane(2.9,5.4,290,540,(x,w,h)=>{rr(x,0,0,w,h,34);x.fillStyle='#0d1530';x.fill();x.fillStyle=hex(c,.1);rr(x,18,22,w-36,70,16);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(52,57,20,0,7);x.fill();x.fillStyle='rgba(255,255,255,.85)';rr(x,84,44,110,12,6);x.fill();rr(x,84,64,70,10,5);x.fill();
 for(let i=0;i<3;i++){x.fillStyle=i===1?hex(c,.3):'rgba(214,225,244,.2)';rr(x,18,112+i*104,w-36,92,16);x.fill();x.fillStyle='rgba(255,255,255,.75)';rr(x,34,128+i*104,130,12,6);x.fill();rr(x,34,152+i*104,90,10,5);x.fill()}
 x.fillStyle=hex(c,.2);rr(x,18,h-76,w-36,50,25);x.fill()})}
function buildPlanet(i){const c=LC[i],cb=bright(c,.3),g=new T.Group(),m=new T.Group(),base=new T.Group();base.rotation.y=Math.atan2(-Math.cos(AN(i)),-Math.sin(AN(i)));g.add(base);base.add(m);g.position.copy(PP(i));const r=rng(100+i);const o={g:g,m:m,i:i,anim:null,sats:[],sc:1};
 const halo=glow(cb,30,.5);g.add(halo);o.halo=halo;
 if(i===0){ // IA: red neuronal
  const nodes=[],ps=[];for(let k=0;k<30;k++){const v=V(r()-.5,r()-.5,r()-.5).normalize().multiplyScalar(1.7+r()*2.6);ps.push(v);const s=new T.Mesh(new T.SphereGeometry(.2+r()*.12,10,10),mat(cb,.9));s.position.copy(v);m.add(s);nodes.push(s)}
  const seg=[],E=[];for(let a=0;a<30;a++)for(let b=a+1;b<30;b++)if(ps[a].distanceTo(ps[b])<2.7){seg.push(ps[a],ps[b]);E.push([a,b])}
  m.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(seg),new T.LineBasicMaterial({color:cb,transparent:true,opacity:.45})));
  const core=new T.Mesh(new T.SphereGeometry(1.1,24,24),mat(0xffffff,.7));m.add(core);m.add(glow(cb,7,.7));
  const pk=[...Array(9)].map((_,k)=>{const s=new T.Mesh(new T.SphereGeometry(.16,8,8),new T.MeshBasicMaterial({color:0xffffff}));m.add(s);return{s:s,e:E[(k*7)%E.length],k:k/9}});
  o.anim=(dt,t)=>{m.rotation.y=t*.25;core.scale.setScalar(1+Math.sin(t*3)*.12);pk.forEach(p=>{p.k+=dt*.7;if(p.k>1){p.k=0;p.e=E[(Math.random()*E.length)|0]}p.s.position.lerpVectors(ps[p.e[0]],ps[p.e[1]],p.k)})};
 }else if(i===1){ // Software: ventanas de código
  const wins=[0,1,2,3].map(k=>{const w=codeTex(c);w.position.set((k-1.5)*.9,(1.5-k)*.85,-k*.9);w.rotation.y=-.35+k*.05;w.scale.setScalar(1-k*.06);m.add(w);return w});
  const br=label('</>',{size:2.6,color:hex(c,.55),glow:hex(c,.3),font:'JBM',w:420,h:200,fs:120});br.position.set(2.2,2.3,1.6);m.add(br);
  o.anim=(dt,t)=>{wins.forEach((w,k)=>{w.position.y=(1.5-k)*.85+Math.sin(t*.9+k)*.25});m.rotation.y=Math.sin(t*.4)*.3;br.position.y=2.3+Math.sin(t*1.2)*.25};
 }else if(i===2){ // Procesos: engranajes
  const g1=gear(2.5,12,.9,c),g2=gear(1.8,9,.9,bright(c,.2)),g3=gear(1.25,7,.9,bright(c,.45));g1.position.set(-2.3,-.5,0);g2.position.set(1.4,.9,0);g3.position.set(3.3,-1.4,0);m.add(g1,g2,g3);
  o.anim=(dt,t)=>{g1.rotation.z=t*.5;g2.rotation.z=-t*.5*(12/9)+.2;g3.rotation.z=t*.5*(9/7)-.1;m.rotation.y=Math.sin(t*.35)*.35};
 }else if(i===3){ // Datos: barras + puntos
  const bars=[];for(let k=0;k<8;k++){const b=new T.Mesh(new T.BoxGeometry(.75,1,.75),mat(k%2?cb:c,.5));b.position.x=(k-3.5)*1.0;m.add(b);edges(b,0xffffff,.5);bars.push(b)}
  const gr=new T.GridHelper(9,9,cb,0x22336b);gr.position.y=-2.4;m.add(gr);
  const N=60,pa=new Float32Array(N*3);for(let k=0;k<N;k++){pa[k*3]=(r()-.5)*9;pa[k*3+1]=r()*6-2;pa[k*3+2]=(r()-.5)*5}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pa,3));const pts=new T.Points(pg,new T.PointsMaterial({size:.4,map:GLOW,color:cb,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.add(pts);
  const ln=new T.Line(new T.BufferGeometry().setFromPoints(bars.map((b,k)=>V(b.position.x,3,0))),new T.LineBasicMaterial({color:0xffffff}));m.add(ln);
  o.anim=(dt,t)=>{const pp=[];bars.forEach((b,k)=>{const h=(1.4+k*.35)*(.78+.22*Math.sin(t*1.3+k*.9));b.scale.y=h;b.position.y=-2.4+h/2;pp.push(V(b.position.x,-2.4+h+.5,0))});ln.geometry.setFromPoints(pp);pts.rotation.y=t*.15;m.rotation.y=Math.sin(t*.35)*.4-.2};
 }else if(i===4){ // UX/UI: móvil + tarjetas
  const ph=new T.Group();const body=new T.Mesh(new T.BoxGeometry(3.1,5.7,.28),mat(0x0d1530,.2));ph.add(body);edges(body,hex(c,.4),.9);const sc=phoneTex(c);sc.position.z=.16;ph.add(sc);m.add(ph);
  const cards=[[-3.6,1.4,-1.2],[3.7,-1.2,-.8]].map((p,k)=>{const q=new T.Mesh(new T.BoxGeometry(2.2,1.5,.12),mat(k?c:cb,.5,{op:.85}));q.position.set(...p);edges(q,0xffffff,.7);m.add(q);return q});
  const cur=new T.Mesh(new T.ConeGeometry(.28,.8,3),mat(0xffffff,.9));cur.rotation.z=2.5;m.add(cur);
  o.anim=(dt,t)=>{ph.rotation.y=Math.sin(t*.6)*.5;ph.position.y=Math.sin(t*.9)*.2;cards.forEach((q,k)=>{q.position.y+=Math.sin(t*1.1+k*2)*.004;q.rotation.y=Math.sin(t*.7+k)*.4});cur.position.set(Math.cos(t*.8)*2.6,Math.sin(t*1.3)*2,2)}
 }else if(i===5){ // Calidad: escudo con check
  const sh=new T.Shape();sh.moveTo(0,3.5);sh.lineTo(2.8,2.6);sh.lineTo(2.8,.2);sh.quadraticCurveTo(2.6,-2.3,0,-3.6);sh.quadraticCurveTo(-2.6,-2.3,-2.8,.2);sh.lineTo(-2.8,2.6);sh.closePath();
  const geo=new T.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:true,bevelThickness:.2,bevelSize:.2,bevelSegments:2});geo.center();const sm=new T.Mesh(geo,mat(c,.45));m.add(sm);edges(sm,0xffffff,.55);
  const chk=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(-1.2,.1,.9),V(-.3,-.9,.9),V(1.4,1.2,.9)]),24,.22,10),mat(0xffffff,1));m.add(chk);
  const rg=ringMesh(4.6,.04,cb,.6);m.add(rg);
  o.anim=(dt,t)=>{m.rotation.y=Math.sin(t*.6)*.55;chk.scale.setScalar(1+Math.sin(t*2.4)*.05);rg.rotation.x=t*.5;rg.rotation.y=t*.3}
 }else if(i===6){ // DevOps: bucle infinito con cubos
  const pts=[];for(let k=0;k<=160;k++){const a=k/160*Math.PI*2,d=1+Math.sin(a)*Math.sin(a);pts.push(V(4.6*Math.cos(a)/d,3*Math.sin(a)*Math.cos(a)/d,0))}const cv=new T.CatmullRomCurve3(pts,true);
  m.add(new T.Mesh(new T.TubeGeometry(cv,160,.13,8,true),mat(cb,.9)));
  const cubes=[...Array(7)].map((_,k)=>{const b=new T.Mesh(new T.BoxGeometry(.8,.8,.8),mat(k%2?0xffffff:cb,.8));m.add(b);edges(b,0xffffff,.8);return b});
  [['BUILD',-2.8,1.9],['TEST',0,-2.4],['DEPLOY',2.8,1.9]].forEach(d=>{const l=label(d[0],{size:.8,color:hex(c,.6),font:'JBM',w:420,h:100,fs:56});l.position.set(d[1],d[2]+(d[2]>0?1:-.9),.4);m.add(l)});
  o.anim=(dt,t)=>{cubes.forEach((b,k)=>{b.position.copy(cv.getPointAt((t*.07+k/7)%1));b.rotation.x=t+k;b.rotation.y=t*.8});m.rotation.y=Math.sin(t*.4)*.35}
 }else{ // Consultoría: brújula
  const rg=new T.Mesh(new T.TorusGeometry(3.3,.13,12,64),mat(cb,.7));m.add(rg);
  for(let k=0;k<24;k++){const a=k/24*Math.PI*2,l=k%6===0?.7:.3;const tk=new T.Mesh(new T.BoxGeometry(.07,l,.07),mat(0xffffff,.6));tk.position.set(Math.cos(a)*(3.3-l/2-.15),Math.sin(a)*(3.3-l/2-.15),0);tk.rotation.z=a-Math.PI/2;m.add(tk)}
  const nd=new T.Group();const n1=new T.Mesh(new T.ConeGeometry(.55,2.6,4),mat(0xffffff,.9));n1.position.y=1.3;const n2=new T.Mesh(new T.ConeGeometry(.55,2.6,4),mat(c,.8));n2.position.y=-1.3;n2.rotation.z=Math.PI;nd.add(n1,n2);nd.add(new T.Mesh(new T.SphereGeometry(.35,12,12),mat(0xffffff,1)));m.add(nd);
  const ppl=[0,1,2].map(k=>{const s=new T.Mesh(new T.SphereGeometry(.38,14,14),mat(bright(c,.5),.9));m.add(s);return s});
  o.anim=(dt,t)=>{nd.rotation.z=Math.sin(t*.9)*.8+Math.sin(t*2.1)*.15;ppl.forEach((s,k)=>{const a=t*.5+k*2.09;s.position.set(Math.cos(a)*4.4,Math.sin(a)*1.3,Math.sin(a)*3)});m.rotation.y=Math.sin(t*.4)*.3}
 }
 // etiqueta del planeta
 const lb=label(String(i+1).padStart(2,'0')+' · '+LS[i],{size:1.5,color:hex(c,.55),glow:hex(c,.25),w:900,h:130});lb.position.y=-8.8;g.add(lb);o.lab=lb;
 // satélites = servicios
 const sg=new T.Group();sg.rotation.set(.42,0,(i%3-1)*.25);g.add(sg);o.sg=sg;
 const names=(window.JJC&&window.JJC.lines[i].services)||[];
 for(let k=0;k<SC[i];k++){const orb=new T.Mesh(new T.SphereGeometry(.55,18,18),mat(cb,.55));sg.add(orb);
  const badge=label(String(k+1),{size:.8,color:'#ffffff',w:128,h:128,fs:96});badge.position.set(0,0,.01);orb.add(badge);badge.material.depthTest=false;badge.renderOrder=5;
  const halo2=ringMesh(.95,.05,0xffffff,0);orb.add(halo2);
  const nm=label(names[k]?names[k].name:'',{size:(innerWidth<=860?.3:.44),color:'#ffffff',font:'Inter',weight:700,w:1100,h:110,fs:62,glow:hex(c,.2)});nm.position.y=1.7;nm.material.opacity=0;nm.material.depthTest=false;nm.renderOrder=6;orb.add(nm);
  o.sats.push({orb:orb,badge:badge,ring:halo2,nm:nm,a0:k/SC[i]*Math.PI*2,k:k})}
 o.upd=(dt,t)=>{
  if(o.anim)o.anim(dt,t);
  const foc=P.focus===i,hl=P.hl?P.hl[i]:1;
  const ts=foc?1.18:(P.hl?(hl?1.6:.7):1+P.net*.5);o.sc=lerp(o.sc,ts,.08);g.scale.setScalar(o.sc);
  o.halo.material.opacity=lerp(o.halo.material.opacity,foc?.8:(P.hl?(hl?.95:.12):.45),.08);
  o.lab.material.opacity=lerp(o.lab.material.opacity,P.hl?(hl?1:.25):1,.1);
  sg.rotation.y+=dt*(.22+i*.01);
  o.sats.forEach(s=>{const a=s.a0,rad=8.6;s.orb.position.set(Math.cos(a)*rad,0,Math.sin(a)*rad);
   const on=foc&&P.sel[i]===s.k;s.orb.scale.setScalar(lerp(s.orb.scale.x,on?1.9:(foc?1:.7),.12));
   s.orb.material.emissiveIntensity=lerp(s.orb.material.emissiveIntensity,on?1.4:.5,.12);
   s.ring.material.opacity=lerp(s.ring.material.opacity,on?.9:0,.12);s.ring.rotation.x=t*2;s.ring.rotation.y=t*1.3;
   s.nm.material.opacity=lerp(s.nm.material.opacity,on?1:0,.15);s.badge.material.opacity=lerp(s.badge.material.opacity,foc?1:0,.12)});
 };
 scene.add(g);planets.push(o);upd.push(o.upd);return o}
/* ---------- ENFOQUE (3 cristales) ---------- */
const enf={};
function buildEnf(){const g=new T.Group();g.position.copy(STN.F);scene.add(g);g.add(glow(0x4d7dff,60,.25));
 const D=[['Innovación',0x007CB8,'Soluciones a necesidades reales'],['Calidad',0x00877D,'Pruebas y mejora continua'],['Agilidad',0xC45417,'Entregas incrementales']];
 enf.k=D.map((d,i)=>{const x=(i-1)*9.8,c=d[1],cb=bright(c,.3);const gg=new T.Group();gg.position.set(x,0,i===1?-3:0);g.add(gg);
  const cr=new T.Mesh(new T.OctahedronGeometry(3,0),mat(c,.7));cr.scale.y=1.7;gg.add(cr);const wr=wire(new T.OctahedronGeometry(3.6,0),cb,.6);wr.scale.y=1.7;gg.add(wr);
  const pl=new T.Mesh(new T.CylinderGeometry(4.4,4.8,.4,48),mat(0x14213D,.3));pl.position.y=-5.6;gg.add(pl);const rg=ringMesh(4.6,.07,cb,.8);rg.rotation.x=Math.PI/2;rg.position.y=-5.4;gg.add(rg);
  const bm=new T.Mesh(new T.CylinderGeometry(3.4,4.2,9,32,1,true),new T.MeshBasicMaterial({color:cb,transparent:true,opacity:.12,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));bm.position.y=-1;gg.add(bm);
  gg.add(glow(cb,16,.6));
  const l=label(d[0],{size:1.7,color:hex(c,.6),glow:hex(c,.2),w:700});l.position.y=-8.6;gg.add(l);
  return{g:gg,cr:cr,bm:bm,rg:rg,s:1}});
 upd.push((dt,t)=>{enf.k.forEach((o,i)=>{const on=P.enf===i+1,dim=P.enf&&!on;o.cr.rotation.y=t*(.5+i*.1);o.g.position.y=Math.sin(t*.9+i*2)*.7;
   o.s=lerp(o.s,on?1.25:(dim?.85:1),.1);o.g.scale.setScalar(o.s);o.bm.material.opacity=lerp(o.bm.material.opacity,on?.3:.12,.1);o.rg.rotation.z=t*.6})})}
/* ---------- METODOLOGÍA (5 portales) ---------- */
const met={};
function buildMet(){const g=new T.Group();g.position.copy(STN.M);scene.add(g);g.add(glow(0x7138B8,70,.2));
 const NM=['Planeación','Análisis y diseño','Desarrollo','Pruebas','Implementación'];
 met.r=NM.map((n,i)=>{const c=LC[i],cb=bright(c,.3),x=(i-2)*12.5,y=Math.sin(i*1.2)*1.8,gg=new T.Group();gg.position.set(x,y,0);g.add(gg);
  const rg=new T.Mesh(new T.TorusGeometry(3.4,.28,16,64),mat(c,.8));gg.add(rg);const rg2=ringMesh(4.3,.05,cb,.7);gg.add(rg2);
  const fill=new T.Mesh(new T.CircleGeometry(3.2,40),new T.MeshBasicMaterial({color:cb,transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));gg.add(fill);
  const nl=label(String(i+1).padStart(2,'0'),{size:2.6,color:'#ffffff',glow:hex(c,.3),w:300,h:200,fs:150});nl.position.z=.2;gg.add(nl);
  const tl=label(n,{size:1.05,color:hex(c,.6),font:'Inter',w:800,h:100,fs:58});tl.position.y=-5.5;gg.add(tl);
  return{g:gg,rg:rg,rg2:rg2,fill:fill,x:x,y:y,c:c}});
 for(let i=0;i<4;i++){const a=met.r[i],b=met.r[i+1];g.add(new T.Line(new T.BufferGeometry().setFromPoints([V(a.x+3.8,a.y,0),V(b.x-3.8,b.y,0)]),new T.LineBasicMaterial({color:0x6f95ff,transparent:true,opacity:.5})))}
 const orb=new T.Mesh(new T.SphereGeometry(.8,20,20),mat(0xffffff,1.2));orb.add(glow(0xffffff,9,.9));g.add(orb);met.orb=orb;orb.position.set(met.r[0].x-9,0,0);
 const trail=[...Array(10)].map((_,k)=>{const s=glow(0xbcd0ff,2.4-k*.2,.5-k*.04);g.add(s);return s});let tp=[];
 upd.push((dt,t)=>{const st=P.step;let tx,ty;if(st<1){tx=met.r[0].x-9;ty=0}else{tx=met.r[st-1].x;ty=met.r[st-1].y}
  orb.position.x=lerp(orb.position.x,tx,.06);orb.position.y=lerp(orb.position.y,ty+Math.sin(t*3)*.25,.06);tp.unshift(orb.position.clone());tp=tp.slice(0,30);trail.forEach((s,k)=>{const p=tp[Math.min(tp.length-1,k*3)];if(p)s.position.copy(p)});
  met.r.forEach((o,i)=>{const lit=st>=i+1,cur=st===i+1;o.rg.material.emissiveIntensity=lerp(o.rg.material.emissiveIntensity,lit?1.2:.2,.1);o.rg2.material.opacity=lerp(o.rg2.material.opacity,lit?.9:.15,.1);o.fill.material.opacity=lerp(o.fill.material.opacity,cur?.35:(lit?.16:.04),.1);
   o.g.scale.setScalar(lerp(o.g.scale.x,cur?1.18:1,.1));o.rg.rotation.z=t*(.3+i*.05)*(i%2?-1:1);o.rg2.rotation.z=-t*.4})})}
/* ---------- BUENAS PRÁCTICAS (4) ---------- */
const prac={};
function buildPrac(){const g=new T.Group();g.position.copy(STN.B);scene.add(g);g.add(glow(0xB42A92,70,.18));
 const NM=['Scrum','Kanban','TDD','CI/CD'],CS=[0x7138B8,0x245AD0,0x00877D,0xC45417];
 const pads=NM.map((n,i)=>{const c=CS[i],cb=bright(c,.3),gg=new T.Group();gg.position.set((i-1.5)*9.6,0,0);g.add(gg);
  const pl=new T.Mesh(new T.CylinderGeometry(4.2,4.6,.4,40),mat(0x14213D,.3));pl.position.y=-4.4;gg.add(pl);const rg=ringMesh(4.8,.07,cb,.8);rg.rotation.x=Math.PI/2;rg.position.y=-4.2;gg.add(rg);gg.add(glow(cb,16,.45));
  const l=label(n,{size:1.7,color:hex(c,.6),glow:hex(c,.2),w:520});l.position.y=-7.6;gg.add(l);return{g:gg,c:c,cb:cb,s:1,rg:rg}});
 // Scrum: bucle de sprint
 {const o=pads[0].g,tr=new T.Mesh(new T.TorusGeometry(2.8,.16,10,64),mat(CS[0],.7));tr.rotation.x=1.2;o.add(tr);const ar=new T.Mesh(new T.SphereGeometry(.5,14,14),mat(0xffffff,1.2));o.add(ar);const ar2=new T.Mesh(new T.SphereGeometry(.34,14,14),mat(pads[0].cb,1));o.add(ar2);
  pads[0].u=(t)=>{tr.rotation.z=t*.3;const a=t*1.1;ar.position.set(Math.cos(a)*2.8,Math.sin(a)*2.8*Math.cos(1.2)*-1,Math.sin(a)*2.8*Math.sin(1.2));ar2.position.set(Math.cos(a+3.14)*2.8,Math.sin(a+3.14)*2.8*Math.cos(1.2)*-1,Math.sin(a+3.14)*2.8*Math.sin(1.2))}}
 // Kanban: 3 columnas con tarjetas
 {const o=pads[1].g;for(let k=0;k<3;k++){const col=new T.Mesh(new T.BoxGeometry(1.7,5.4,.2),mat(0x14213D,.2,{op:.8}));col.position.set((k-1)*2.1,0,0);o.add(col);edges(col,pads[1].cb,.8)}
  const cds=[...Array(4)].map((_,k)=>{const q=new T.Mesh(new T.BoxGeometry(1.3,.7,.3),mat(k%2?0xffffff:pads[1].cb,.8));o.add(q);return q});
  pads[1].u=(t)=>{cds.forEach((q,k)=>{const ph=((t*.18+k*.25)%1)*3,col=Math.min(2,Math.floor(ph)),f=ph-Math.floor(ph);const x=(Math.min(col,2)-1)*2.1+(col<2?f*(f>.7?(f-.7)/.3*2.1:0):0);q.position.set(x,1.8-k*.9+(col*.0),.3)})}}
 // TDD: prueba primero, luego código
 {const o=pads[2].g,bx=new T.Mesh(new T.BoxGeometry(3.4,3.4,3.4),mat(CS[2],.7));o.add(bx);const wr=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(4,4,4)),new T.LineBasicMaterial({color:0xffffff}));o.add(wr);const ck=label('✓',{size:3,color:'#ffffff',glow:'#00877D',w:200,h:200,fs:150});ck.position.z=2.3;o.add(ck);
  pads[2].u=(t)=>{const k=(t*.25)%1,f=clamp((k-.25)/.5,0,1);bx.scale.setScalar(.05+ease(f)*.95);ck.material.opacity=clamp((k-.75)*6,0,1);wr.rotation.y=t*.3;bx.rotation.y=t*.3}}
 // CI/CD: tubería con cohete
 {const o=pads[3].g,bs=[...Array(4)].map((_,k)=>{const b=new T.Mesh(new T.BoxGeometry(1.3,1.3,1.3),mat(k===3?0xffffff:CS[3],.7));b.position.set((k-1.5)*2.4,-1.2+(k===3?1.6:0),0);o.add(b);edges(b,pads[3].cb,.8);return b});
  for(let k=0;k<3;k++)o.add(new T.Line(new T.BufferGeometry().setFromPoints([V((k-1.5)*2.4+.7,-1.2,0),V((k-.5)*2.4-.7,k===2?.4:-1.2,0)]),new T.LineBasicMaterial({color:pads[3].cb})));
  const pk=new T.Mesh(new T.SphereGeometry(.3,10,10),mat(0xffffff,1.3));o.add(pk);
  pads[3].u=(t)=>{const k=(t*.35)%1;pk.position.set(lerp(-3.6,3.6,k),k>.75?lerp(-1.2,.4,(k-.75)*4):-1.2,0);bs.forEach((b,j)=>{b.rotation.y=t*.5+j});bs[3].position.y=.4+Math.sin(t*2)*.25}}
 upd.push((dt,t)=>{pads.forEach((p,i)=>{p.u(t);const on=P.prac===i+1,dim=P.prac&&!on;p.s=lerp(p.s,on?1.22:(dim?.8:1),.1);p.g.scale.setScalar(p.s);p.rg.rotation.z=t*.5})});prac.p=pads}
/* ---------- cámara ---------- */
const flight={on:false,t0:0,dur:2,from:null,to:null,mid:null,bank:0,dist:0};
const view={p:V(0,4,34),t:V(0,0,0),roll:0,fov:55,ox:0,oy:0};
let lastPos=V(),streak=0;
function fly(pose,instant,opt){opt=opt||{};const to={p:V(...pose.p),t:V(...pose.t),roll:pose.roll||0,fov:pose.fov||55,ox:pose.ox||0,oy:pose.oy||0};
 if(instant||!ready){Object.assign(view,to);flight.on=false;return}
 const from={p:view.p.clone(),t:view.t.clone(),roll:view.roll,fov:view.fov,ox:view.ox,oy:view.oy};
 const d=from.p.distanceTo(to.p);const dir=to.p.clone().sub(from.p).normalize(),side=new T.Vector3().crossVectors(dir,V(0,1,0)).normalize();
 flight.mid=from.p.clone().lerp(to.p,.5).add(V(0,Math.min(18,d*.14),0)).add(side.multiplyScalar(Math.min(22,d*.16)*(Math.random()<.5?-1:1)));
 flight.from=from;flight.to=to;flight.t0=performance.now()/1000;flight.dur=opt.dur||clamp(1.5+d*.011,1.5,3.2);flight.on=true;flight.dist=d;flight.bank=(Math.random()<.5?-1:1)*clamp(d*.004,.04,.22)}
function stepCam(dt,t){
 if(flight.on){const k=clamp((performance.now()/1000-flight.t0)/flight.dur,0,1),e=ease(k),f=flight.from,to=flight.to;
  const a=1-e;view.p.set(0,0,0).addScaledVector(f.p,a*a).addScaledVector(flight.mid,2*a*e).addScaledVector(to.p,e*e);
  view.t.lerpVectors(f.t,to.t,ease(clamp(k*1.12-.06,0,1)));view.roll=lerp(f.roll,to.roll,e)+Math.sin(Math.PI*k)*flight.bank;view.fov=lerp(f.fov,to.fov,e)+Math.sin(Math.PI*k)*(flight.dist>40?18:6);view.ox=lerp(f.ox,to.ox,e);view.oy=lerp(f.oy,to.oy,e);
  streak=Math.sin(Math.PI*k)*(flight.dist>40?1:.35);if(k>=1)flight.on=false}else streak=lerp(streak,0,.1);
 cam.position.copy(view.p);cam.position.x+=Math.sin(t*.3)*.3;cam.position.y+=Math.cos(t*.23)*.2;
 cam.lookAt(view.t);cam.rotateZ(view.roll);cam.translateX(pointer.x*.8);cam.translateY(-pointer.y*.5);
 if(Math.abs(cam.fov-view.fov)>.01){cam.fov=view.fov;cam.updateProjectionMatrix()}
 cam.setViewOffset(W,H,-view.ox*W,-view.oy*H,W,H);
 const vel=cam.position.clone().sub(lastPos).divideScalar(Math.max(dt,.001));lastPos.copy(cam.position);updWarp(vel,streak)}
/* ---------- ciclo ---------- */
function resize(){W=innerWidth;H=innerHeight;R.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()}
function loop(ts){requestAnimationFrame(loop);if(paused||!ready)return;const t=ts/1000,dt=Math.min(.05,T0?t-T0:.016);T0=t;stepCam(dt,t);upd.forEach(f=>f(dt,t));R.render(scene,cam)}
async function init(cv){canvas=cv;
 try{await Promise.all(['800 40px Bricolage','700 30px Inter','700 30px JBM'].map(f=>document.fonts.load(f)))}catch(e){}
 R=new T.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio||1,1.75));scene=new T.Scene();cam=new T.PerspectiveCamera(55,1,.1,900);scene.add(cam);
 env();buildWarp();buildHub();for(let i=0;i<8;i++)buildPlanet(i);buildEnf();buildMet();buildPrac();resize();addEventListener('resize',resize);
 addEventListener('pointermove',e=>{pointer.x=(e.clientX/innerWidth-.5)*2;pointer.y=(e.clientY/innerHeight-.5)*2});
 ready=true;requestAnimationFrame(loop)}
/* poses de cámara hacia una línea (se mira desde dentro del anillo) */
function linePose(i,k){const p=PP(i),a=AN(i),u=V(Math.cos(a),0,Math.sin(a)),tg=V(-Math.sin(a),0,Math.cos(a)),side=k||1;
 const pos=p.clone().addScaledVector(u,-31).addScaledVector(tg,side*-3).add(V(0,6,0));return{p:pos.toArray(),t:p.clone().add(V(0,.4,0)).toArray()}}
window.World={init:init,fly:fly,set(k,v){P[k]=v},get:k=>P[k],setSel(i,k){P.sel[i]=k},linePose:linePose,PP:PP,STN:STN,LC:LC,LS:LS,SC:SC,RR:RR,pause(v){paused=v;if(!v)T0=0},cam:()=>cam,isReady:()=>ready,flying:()=>flight.on,
 intro(pose){view.p.set(0,70,300);view.t.set(0,0,-20);view.fov=70;view.roll=.12;view.ox=0;view.oy=0;fly(pose,false,{dur:5})}};
})();
