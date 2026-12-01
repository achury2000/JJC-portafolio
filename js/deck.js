/* JJC Technologies · Portafolio 2027 — control de la presentación */
(function(){
'use strict';
/* ====== CONFIGURACIÓN (edita aquí) ======
   Datos de contacto que aparecen en la diapositiva final. Déjalos vacíos
   ('') para ocultarlos: el portafolio original no incluye datos de contacto. */
const CONTACTO={email:'',telefono:'',web:'',whatsapp:''};
/* ======================================== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LC=['#7138B8','#007CB8','#548500','#245AD0','#B42A92','#00877D','#375A91','#C45417'];
const LS=['IA','SOFTWARE','PROCESOS','DATOS','UX/UI','CALIDAD','DEVOPS','CONSULTORÍA'];
const mix=(h,k)=>{const n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,f=c=>Math.round(c+(255-c)*k);return'#'+[f(r),f(g),f(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
const LB=LC.map(c=>mix(c,.42));
const LINES=window.JJC.lines;
let cur=-1,timers=[],started=false,auto=null;
const W=(f)=>{try{if(window.World&&World.isReady())f(World)}catch(e){console.warn(e)}};
const clearT=()=>{timers.forEach(clearInterval);timers.length=0};
const pad2=n=>String(n).padStart(2,'0');
/* ---------- construir contenido dinámico ---------- */
// portada: título por letras + chips
(function(){const h=$('#h1');let i=0;h.innerHTML=h.innerHTML.split('<br>').map(l=>[...l].map(c=>'<span class="ch" style="--i:'+(i++)+'">'+c+'</span>').join('')).join('<br>')})();
$('#chips8').innerHTML=LS.map((n,i)=>'<button style="--c:'+LC[i]+'" data-i="'+i+'">'+pad2(i+1)+' '+n+'</button>').join('');
// líneas (8 diapositivas)
const catSlide=$$('.slide')[4];let after=catSlide;
LINES.forEach((L,i)=>{
 const s=document.createElement('section');s.className='slide '+(i%2?'ui-R':'ui-L');s.dataset.title='Línea '+pad2(i+1)+' · '+L.name;s.dataset.line=i;
 s.dataset.notes=L.count+'. '+L.services.map((v,k)=>(k+1)+') '+v.name).join(' · ')+'. Pulsa un servicio (o las teclas 1-'+L.services.length+') para ver descripción, alcance y entregables; el satélite correspondiente se ilumina en 3D.';
 s.style.setProperty('--lc',LC[i]);s.style.setProperty('--lb',LB[i]);
 s.innerHTML='<div class="panel w54 line"><div class="kicker rv">LÍNEA TECNOLÓGICA '+pad2(i+1)+'</div><h2 class="rv">'+L.name+'</h2><p class="sub rv"><b>'+L.count+'</b> · Cotización a convenir por proyecto</p>'+
  '<div class="svcgrid rv"><ul class="svcs">'+L.services.map((v,k)=>'<li><button data-k="'+k+'"><i>'+pad2(k+1)+'</i><span>'+v.name+'</span></button></li>').join('')+'</ul><div class="detail" data-d></div></div></div>';
 after.after(s);after=s;
 $$('.svcs button',s).forEach(b=>b.onclick=()=>{clearT();selSvc(i,+b.dataset.k)});
});
const slides=$$('.slide');
const NS=slides.length;$('#count').textContent='01 / '+NS;
const LINE0=5,LAST=NS-1;
function selSvc(i,k){const s=slides[LINE0+i],v=LINES[i].services[k];
 $$('.svcs button',s).forEach((b,j)=>b.classList.toggle('on',j===k));
 const d=$('[data-d]',s),n=d.cloneNode(false);n.innerHTML='<span class="badge">SERVICIO ACTIVO · '+v.code+'</span><h3>'+v.name+'</h3>'+
  '<dl class="dl"><dt>Descripción</dt><dd>'+v.desc+'</dd></dl><div class="dl2"><dl class="dl"><dt>Alcance</dt><dd>'+v.alcance+'</dd></dl><dl class="dl"><dt>Entregables</dt><dd>'+v.entregables+'</dd></dl></div>'+
  '<div class="inv"><b>Inversión · A convenir</b> · Por proyecto. Cotización según alcance, complejidad y entregables acordados.</div>';
 d.replaceWith(n);W(w=>w.setSel(i,k))}
// metodología
const MET=[['Planeación','Objetivos, alcance y requerimientos.'],['Análisis y diseño','Arquitectura, interfaces y datos.'],['Desarrollo','Implementación iterativa.'],['Pruebas','Verificación funcional y técnica.'],['Implementación','Despliegue y mantenimiento acordado.']];
$('#met-steps').innerHTML=MET.map((m,i)=>'<li style="--lc:'+LC[i]+'" data-s="'+(i+1)+'"><b>'+pad2(i+1)+'</b><strong>'+m[0]+'</strong><span>'+m[1]+'</span></li>').join('');
function metSet(k){W(w=>w.set('step',k));$$('#met-steps li').forEach((li,j)=>{li.classList.toggle('on',j===k-1);li.classList.toggle('done',j<k-1)})}
$$('#met-steps li').forEach(li=>li.onclick=()=>{clearT();$('#met-play').classList.remove('on');metSet(+li.dataset.s)});
$('#met-play').onclick=()=>{clearT();$('#met-play').classList.add('on');let k=0;const f=()=>{k=k%5+1;metSet(k);if(k===5){setTimeout(()=>$('#met-play').classList.remove('on'),1800)}};f();timers.push(setInterval(f,1900))};
// prácticas
const PRAC=[['Scrum','Sprints, revisiones y entregas incrementales.','#7138B8','S'],['Kanban','Gestión visual del flujo y límites del trabajo en curso.','#245AD0','K'],['TDD','Pruebas automatizadas antes del código, cuando aplica.','#00877D','T'],['CI/CD','Pruebas y despliegues automatizados según el proyecto.','#C45417','CD']];
$('#prac-list').innerHTML=PRAC.map((p,i)=>'<button style="--lc:'+p[2]+'" data-k="'+(i+1)+'"><i>'+p[3]+'</i><b>'+p[0]+'</b><span>'+p[1]+'</span></button>').join('');
function pracSet(k){W(w=>w.set('prac',k));$$('#prac-list button').forEach((b,j)=>b.classList.toggle('on',j===k-1))}
$$('#prac-list button').forEach(b=>{b.onclick=()=>{clearT();pracSet(+b.dataset.k)};b.onmouseenter=()=>{clearT();pracSet(+b.dataset.k)}});
// enfoque
function enfSet(k){W(w=>w.set('enf',k));$$('#enf-tabs button').forEach((b,j)=>b.classList.toggle('on',j===k-1))}
$$('#enf-tabs button').forEach(b=>{b.onclick=()=>{clearT();enfSet(+b.dataset.k)};b.onmouseenter=()=>{clearT();enfSet(+b.dataset.k)}});
// catálogo
$('#cat8').innerHTML=LINES.map((L,i)=>'<button style="--c:'+LC[i]+'" data-i="'+i+'"><b>'+pad2(i+1)+'</b><strong>'+L.name+'</strong><em>'+L.services.length+' SERVICIOS</em></button>').join('');
const oneHot=i=>LS.map((_,j)=>j===i?1:0);
$$('#cat8 button').forEach(b=>{const i=+b.dataset.i;b.onmouseenter=()=>W(w=>w.set('hl',oneHot(i)));b.onmouseleave=()=>W(w=>w.set('hl',null));b.onclick=()=>go(LINE0+i)});
$$('#chips8 button').forEach(b=>b.onclick=()=>go(LINE0+(+b.dataset.i)));
// selector de necesidades (guía orientativa construida con los servicios del portafolio)
const NEEDS=[
 ['Quiero un asistente que responda con mis documentos',[[0,0],[0,2]]],
 ['Tengo tareas repetitivas que automatizar',[[2,0],[2,1],[0,2]]],
 ['Necesito una app o un portal a la medida',[[1,0],[1,1],[4,1]]],
 ['Quiero ver mis indicadores en un tablero',[[3,1],[3,0],[3,2]]],
 ['Tengo una idea y quiero validarla',[[4,0],[4,1],[7,0]]],
 ['Quiero saber si mi software es confiable y seguro',[[5,0],[5,3],[5,2]]],
 ['Necesito migrar, desplegar o modernizar',[[6,0],[6,1],[6,2]]],
 ['No sé por dónde empezar',[[7,0],[7,1],[7,2]]]];
$('#needs').innerHTML=NEEDS.map((n,i)=>'<button data-i="'+i+'">'+n[0]+'</button>').join('');
$$('#needs button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,n=NEEDS[i];$$('#needs button').forEach(x=>x.classList.toggle('on',x===b));
 const mask=LS.map(()=>0);n[1].forEach(r=>mask[r[0]]=1);W(w=>w.set('hl',mask));
 $('#need-res').innerHTML=n[1].map((r,j)=>{const v=LINES[r[0]].services[r[1]];return'<div class="rl" style="--c:'+LC[r[0]]+';animation-delay:'+(j*90)+'ms"><i>'+pad2(r[0]+1)+'</i><div><b>'+v.name+'</b><small>Línea '+pad2(r[0]+1)+' · '+LINES[r[0]].name+'</small></div><button data-l="'+r[0]+'" data-k="'+r[1]+'">Ver →</button></div>'}).join('');
 $$('#need-res button').forEach(x=>x.onclick=()=>{go(LINE0+(+x.dataset.l));selSvc(+x.dataset.l,+x.dataset.k)})});
// cierre
(function(){const c=CONTACTO,a=[];if(c.email)a.push('<a href="mailto:'+c.email+'">✉ '+c.email+'</a>');if(c.whatsapp)a.push('<a href="https://wa.me/'+c.whatsapp.replace(/\D/g,'')+'" target="_blank" rel="noopener">WhatsApp</a>');if(c.telefono)a.push('<a href="tel:'+c.telefono.replace(/\s/g,'')+'">☎ '+c.telefono+'</a>');if(c.web)a.push('<a href="'+c.web+'" target="_blank" rel="noopener">'+c.web.replace(/^https?:\/\//,'')+'</a>');
 a.push('<button class="alt" id="c-cat">Ver el catálogo</button><button class="alt" id="c-home">↺ Volver al inicio</button>');$('#cta').innerHTML=a.join('');$('#c-cat').onclick=()=>go(4);$('#c-home').onclick=()=>go(0)})();
/* ---------- poses de cámara ---------- */
const S=World.STN,F=S.F,M=S.M,B=S.B;
const POSES=[
 {p:[0,5,40],t:[0,0,0],ox:.17,fov:55},
 {p:[F.x,3,F.z+42],t:[F.x,-.5,F.z],ox:.2,fov:55,roll:.02},
 {p:[M.x,6,M.z+38],t:[M.x,-1,M.z],oy:-.15,fov:55},
 {p:[B.x,5,B.z+37],t:[B.x,-1,B.z],ox:-.22,fov:55,roll:-.02},
 {p:[0,84,90],t:[0,0,0],ox:.21,fov:55}];
for(let i=0;i<8;i++){const lp=World.linePose(i,i%2?-1:1);POSES.push({p:lp.p,t:lp.t,ox:i%2?-.27:.27,fov:55,roll:i%2?-.03:.03})}
POSES.push({p:[0,8,48],t:[0,0,0],oy:-.2,fov:55},{p:[0,74,80],t:[0,0,0],ox:.2,fov:55},{p:[0,0,58],t:[0,0,0],oy:.12,fov:55,roll:.01});
/* ---------- secciones y barra superior ---------- */
const SECN=[['Inicio',0],['Método',1],['Catálogo',4]];
const secOf=n=>n===0?'i':n<=3?'m':n===4?'c':n<=12?'l'+(n-LINE0):n===13?'o':n===14?'t':'f';
let hh='<button class="txt" data-i="0" data-s="i">Inicio</button><button class="txt" data-i="1" data-s="m">Método</button><button class="txt" data-i="4" data-s="c">Catálogo</button><span class="dots">';
LINES.forEach((L,i)=>{hh+='<button style="--c:'+LC[i]+'" data-i="'+(LINE0+i)+'" data-s="l'+i+'" title="'+pad2(i+1)+' · '+L.name+'">'+(i+1)+'</button>'});
hh+='</span><button class="txt" data-i="13" data-s="o">Condiciones</button><button class="txt" data-i="14" data-s="t">Tu turno</button><button class="txt" data-i="'+LAST+'" data-s="f">Cierre</button>';
$('#sections').innerHTML=hh;$$('#sections button').forEach(b=>b.onclick=()=>go(+b.dataset.i));
function tname(n){if(n===0)return'Inicio';if(n<=3)return'Metodología';if(n===4)return'Catálogo completo';if(n<=12)return'Línea '+pad2(n-LINE0+1)+' · '+LS[n-LINE0];if(n===13)return'Condiciones comerciales';if(n===14)return'Tu turno';return'Cierre'}
/* ---------- entrada a cada diapositiva ---------- */
const DEF={focus:-1,hl:null,net:0,enf:0,step:0,prac:0,row:0};
function enter(n){
 if(n===0){$$('[data-count]').forEach(el=>{const to=+el.dataset.count,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0-900)/1400);el.textContent=Math.round(to*(k<0?0:1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
 if(n===1){enfSet(0);let k=0;const f=()=>{k=k%3+1;enfSet(k)};setTimeout(()=>{if(cur===1&&!timers.length){f();timers.push(setInterval(f,3200))}},1500)}
 if(n===2){metSet(0);setTimeout(()=>{if(cur===2&&!timers.length)$('#met-play').click()},1600)}
 if(n===3){pracSet(0);let k=0;const f=()=>{k=k%4+1;pracSet(k)};setTimeout(()=>{if(cur===3&&!timers.length){f();timers.push(setInterval(f,3400))}},1500)}
 if(n===4){W(w=>w.set('net',1))}
 if(n>=LINE0&&n<LINE0+8){const i=n-LINE0;W(w=>{w.set('focus',i);w.set('net',0)});selSvc(i,0)}
 if(n===14){W(w=>w.set('net',1));$$('#needs button').forEach(b=>b.classList.remove('on'));$('#need-res').innerHTML='<p class="muted">Elige una opción y mira cómo se ilumina el anillo.</p>'}
 if(n===LAST){W(w=>w.set('row',1))}
}
/* ---------- navegación ---------- */
function mobile(p){if(innerWidth>860)return p;const q=Object.assign({},p);q.ox=0;q.oy=(p.oy||0)-.2;return q}
function go(n,instant){n=Math.max(0,Math.min(LAST,n));if(n===cur)return;const from=cur>=0?slides[cur]:null,dir=n>=cur?1:-1,prevSec=cur>=0?secOf(cur):null;cur=n;const to=slides[n];
 clearT();W(w=>{Object.keys(DEF).forEach(k=>w.set(k,DEF[k]))});enter(n);
 W(w=>{if(!started){if(n===0&&!instant)w.intro(mobile(POSES[0]));else w.fly(mobile(POSES[n]),true)}else w.fly(mobile(POSES[n]),!!instant)});started=true;
 $('#prog i').style.width=((n+1)/NS*100)+'%';$('#count').textContent=pad2(n+1)+' / '+NS;
 $('#notes p').textContent=to.dataset.notes||'';
 const sc=secOf(n);$$('#sections button').forEach(b=>b.classList.toggle('on',b.dataset.s===sc));
 try{history.replaceState(null,'','#'+(n+1))}catch(e){}
 if(prevSec!==null&&prevSec!==sc&&!instant){const tr=$('#trname');tr.textContent='✦ Viajando a: '+tname(n);tr.animate([{opacity:0,transform:'translate(-50%,-8px)'},{opacity:1,transform:'translate(-50%,0)',offset:.2},{opacity:1,offset:.75},{opacity:0}],{duration:2200})}
 swap(from,to,dir,instant)}
function swap(from,to,dir,instant){
 slides.forEach(s=>{if(s!==to&&s!==from)s.classList.remove('active','leaving')});
 if(from&&from!==to){from.classList.remove('active');from.classList.add('leaving')}
 to.classList.add('active');to.classList.remove('leaving');
 const rv=$$('.rv',to),red=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(!from||instant||red){slides.forEach(s=>s!==to&&s.classList.remove('leaving'));return}
 const u=Math.max(9,Math.min(innerWidth/100,innerHeight/56.2));
 const out=from.animate([{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'translateX('+(-dir*5*u)+'px) rotateY('+(dir*16)+'deg) scale(.96)',filter:'blur(8px)'}],{duration:480,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'});
 out.onfinish=()=>from.classList.remove('leaving');out.oncancel=out.onfinish;
 rv.forEach((el,i)=>el.animate([{opacity:0,transform:'translateX('+(dir*(8+i*2.2)*u)+'px) translateY('+(2*u)+'px) rotateY('+(-dir*12)+'deg)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:760,delay:260+i*75,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}))}
const next=()=>go(cur+1),prev=()=>go(cur-1);
$('#next').onclick=()=>{stopAuto();next()};$('#prev').onclick=()=>{stopAuto();prev()};
function stopAuto(){if(auto){clearInterval(auto);auto=null;$('#b-play').classList.remove('on');$('#b-play').textContent='▶'}}
function toggleAuto(){if(auto){stopAuto();return}$('#b-play').classList.add('on');$('#b-play').textContent='❚❚';auto=setInterval(()=>{if(cur>=LAST){stopAuto();return}next()},9000)}
addEventListener('keydown',e=>{const k=e.key;
 if(k==='ArrowRight'||k==='PageDown'||k===' '){e.preventDefault();stopAuto();next()}else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();stopAuto();prev()}
 else if(k==='Home')go(0);else if(k==='End')go(LAST);
 else if(k==='n'||k==='N')$('#notes').hidden=!$('#notes').hidden;else if(k==='o'||k==='O')overview();else if(k==='f'||k==='F')fs();else if(k==='p'||k==='P')toggleAuto();else if(k==='Escape')$('#overview').hidden=true;
 else if(/^[1-9]$/.test(k)&&cur>=LINE0&&cur<LINE0+8){const i=cur-LINE0;if(+k<=LINES[i].services.length){clearT();selSvc(i,+k-1)}}});
$('#b-notes').onclick=()=>{$('#notes').hidden=!$('#notes').hidden};$('#b-ov').onclick=overview;$('#b-fs').onclick=fs;$('#b-play').onclick=toggleAuto;
function fs(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()}
function overview(){const o=$('#overview');if(!o.hidden){o.hidden=true;return}o.innerHTML=slides.map((s,i)=>'<button class="ov'+(i===cur?' cur':'')+'" data-i="'+i+'" style="--c:'+(i>=LINE0&&i<LINE0+8?LC[i-LINE0]:'#245AD0')+'"><b>'+pad2(i+1)+'</b><span>'+s.dataset.title+'</span></button>').join('');$$('.ov',o).forEach(b=>b.onclick=()=>{o.hidden=true;go(+b.dataset.i)});o.hidden=false}
let tx=null;addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});addEventListener('touchend',e=>{if(tx==null)return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>70)d<0?next():prev();tx=null});
addEventListener('hashchange',()=>{const h=parseInt(location.hash.slice(1));if(h>0)go(h-1)});
/* ---------- arranque ---------- */
const start=Math.max(0,Math.min(LAST,(parseInt(location.hash.slice(1))||1)-1));
World.init($('#world')).then(()=>{
 $('#loader').classList.add('off');document.body.classList.add('go');
 go(start,start>0);
}).catch(err=>{console.error(err);$('#loader p').textContent='No se pudo iniciar el modo 3D. Revisa que tu navegador tenga WebGL activo.'});
})();
