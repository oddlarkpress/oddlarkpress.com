/* The Big Neigh · Oddlark Press. Sin dependencias. Nada sale del aparato. */
(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const app=$('#app'),board=$('#board'),chip=$('#chip'),card=$('#card'),cardin=$('#cardin'),scene=$('#scene'),pic=$('#pic'),twin=$('#twin'),lado=$('#side'),fly=$('#fly');
const CLAVE='oddlark-big-neigh';
const OUT='cubic-bezier(.23,1,.32,1)',INOUT='cubic-bezier(.77,0,.175,1)',CAE='cubic-bezier(.45,0,.85,.55)',SUBE='cubic-bezier(.2,.7,.4,1)';

/* ---------- memoria: solo en este aparato ---------- */
let M={};try{M=JSON.parse(localStorage.getItem(CLAVE))||{}}catch(e){}
const guarda=()=>{try{localStorage.setItem(CLAVE,JSON.stringify(M))}catch(e){}};
const mq=matchMedia('(prefers-reduced-motion: reduce)');
const calma=()=>M.calma!=null?M.calma:mq.matches;

/* Aqui iria el recuento (partida empezada, terminada, clic). Sin conectar a proposito. */
const cuenta=()=>{};

const espera=ms=>new Promise(r=>setTimeout(r,ms));
/* Galope: tres golpes y pausa. Es el ritmo de todas las letras que viajan. */
const galope=k=>Math.floor(k/3)*200+[0,62,125][k%3];
const anima=(e,kf,o)=>e.animate(kf,Object.assign({fill:'both',easing:OUT},o));

let H,R,C,T=64,bx=0,by=0,G={},cols=[],hechas=[],fase='',sel=[],modo='',turno=0,pistas=0,ultimaPista=null,ocioso=0;

/* ================= PORTADA ================= */
const titulo=$('#gname');
[['THE','#115e63'],['BIG','#972A13'],['NEIGH','#D9604A']].forEach(([w,c],f)=>{
  const s=el('span');s.setAttribute('aria-hidden','true');
  [...w].forEach((l,k)=>{const i=el('i','',l);i.style.setProperty('--c',c);i.style.clipPath=`var(--p${(k+f)%3+1})`;i.style.transform=`rotate(${[-2,1.4,-.8,2.2,-1.5][(k+f*2)%5]}deg)`;s.append(i)});
  titulo.append(s)});
function relincho(primera){
  const im=$('#horse'),r=im.getBoundingClientRect(),mx=r.left+r.width*.4,my=r.top+r.height*.5;
  if(calma()){if(primera)titulo.animate([{opacity:0},{opacity:1}],{duration:400});return}
  // el caballo se sacude a golpes, como en papel animado
  im.animate([0,1,2,3,4,5,6,7].map(k=>({transform:k%7?`translate(${k%2?-1.1:.5}%,${k%3?.7:0}%) rotate(${k%2?-1.1:.4}deg)`:'none',easing:'steps(1,end)'})),{duration:900});
  [...titulo.querySelectorAll('i')].forEach((i,k)=>{
    i.getAnimations().forEach(a=>a.cancel());
    const q=i.getBoundingClientRect(),base=i.style.transform,dx=mx-q.left-q.width/2,dy=my-q.top-q.height/2,d=galope(k);
    if(primera)i.animate([{transform:`translate(${dx}px,${dy}px) rotate(${80-k*13}deg) scale(.35)`,opacity:0,easing:SUBE},{opacity:1,offset:.12},{transform:`translate(${dx*.2}px,${dy*.2-q.height*.7}px) rotate(${-18+k*4}deg) scale(1.08)`,offset:.62,easing:CAE},{transform:base,offset:.88},{transform:base+' translateY(-4%)',offset:.94},{transform:base}],{duration:760,delay:260+d,fill:'backwards'});
    else{const e=1/(1+Math.hypot(dx,dy)/q.width/2);i.animate([{transform:base},{transform:`translate(${-dx*e*.42}px,${-dy*e*.42-6}px) rotate(${(k%2?-1:1)*(10+30*e)}deg)`,offset:.3,easing:INOUT},{transform:base}],{duration:900,delay:60+k*18,easing:OUT})}
  })}
function verTitulo(){
  pantalla('title');
  const sigue=M.r!=null&&!M.fin&&(M.r>0||(M.h||[]).length);
  $('#start').textContent=sigue?'Keep going':'Play';$('#restart').hidden=!sigue;
  pintaCalma();colocaCaballo();requestAnimationFrame(()=>relincho(true))}
/* de pie, el caballo ocupa justo lo que dejan libre el titulo y los botones */
function colocaCaballo(){const i=$('#horse img'),v=innerHeight,a=innerWidth;if($('#title').hidden)return;i.style.height=a/v<=1.05?Math.min((v-$(a>600&&$('#restart').hidden?'.pitch':'#start').getBoundingClientRect().bottom-10)*1.07,a*1.12)+'px':''}
function pintaCalma(){const c=$('#calm');c.setAttribute('aria-pressed',calma());c.querySelector('b').textContent=calma()?'on':'off'}
function pantalla(p){app.dataset.screen=p;['title','play','end'].forEach(s=>$('#'+s).hidden=s!==p)}

/* ================= RONDA ================= */
const rot=k=>`rotate(${[-.9,.7,-.3,1.1,-1.2,.4][k%6]}deg)`;
function ronda(r,sigue){
  turno++;R=r;H=HISTORIAS[r];C=H.resp.length;fase='juego';sel=[];modo='';ultimaPista=null;pintaChip('');
  fly.replaceChildren();
  if(!sigue){let v=0,a=(M.v||[])[r];if(a!=null)do v=Math.floor(Math.random()*H.tableros.length);while(v===a);M.v=M.v||[];M.v[r]=v;M.r=r;M.h=[];M.fin=false;M.premio=false;guarda()}
  hechas=(M.h||[]).slice();
  const B=H.tableros[(M.v||[])[r]||0],n=H.palabras.length;
  board.replaceChildren();
  cols=B.c.map((col,c)=>[...col].map((l,k)=>({l,o:+B.o[c][k],c})).filter(t=>t.o===n||!hechas.includes(t.o)));
  let id=0;cols.forEach(col=>col.forEach((t,k)=>{t.r=k;t.id=id++;const b=el('button','t v'+(t.id*7%3+1),`<s>${t.l}</s>`);b.type='button';b.tabIndex=-1;b.setAttribute('aria-label',t.l);t.el=b;b._t=t;board.append(b)}));
  $('#play').style.setProperty('--bg',H.bg);$('#play').style.setProperty('--on',H.on);
  scene.getAnimations().forEach(a=>a.cancel());pic.getAnimations().forEach(a=>a.cancel());card.getAnimations().forEach(a=>a.cancel());
  twin.style.visibility='hidden';pic.src=H.img;[twin,lado].forEach(i=>{i.hidden=!H.eje;if(H.eje)i.src=H.img});
  const m=[];if(H.borde==='todo')m.push('linear-gradient(to right,transparent 0,#000 7%,#000 98.5%,transparent)','linear-gradient(to bottom,transparent 0,#000 2%,#000 97%,transparent)');else{m.push('linear-gradient(to bottom,transparent 0,#000 5%)');if(H.borde==='arribaizq')m.push('linear-gradient(to right,transparent 0,#000 5%)')}
  [pic,twin,lado].forEach(i=>{i.style.webkitMaskImage=i.style.maskImage=m.join(',');i.style.maskComposite='intersect';i.style.webkitMaskComposite='source-in'});
  pantalla('play');pintaCarta();coloca();foco(0,0);
  if(sigue&&hechas.length<n&&!libres().length)return ronda(r); // partida guardada que no cuadra: se empieza el cuadro
  if(hechas.length===n){fase='respuesta';doradas();if(M.premio){board.replaceChildren();cartaPremio();return}}
  entrada(sigue);
  const yo=turno;
  if(r===0&&!hechas.length)setTimeout(()=>{if(yo===turno&&!hechas.length&&!sel.length){ensena(0,true);pintaChip('Swipe across the letters.')}},calma()?300:1300);
  else if(fase==='respuesta')pintaChip('Swipe the last letters. They’re the answer.');
  else if(r===1&&!hechas.length)pintaChip('Some words are in pieces. Free another word first.');
  else if(r===2&&!hechas.length)pintaChip('No letters this time. Read the story.');
  descansa()}
function entrada(){
  if(calma()){board.animate([{opacity:0},{opacity:1}],{duration:300});return}
  card.animate([{transform:'translateY(18px) rotate(-1.2deg)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:OUT});
  // el relincho trae las letras: caen por columnas, de abajo arriba
  cols.forEach(col=>col.forEach(t=>{const d=t.r*85+((t.c*5)%C)*26;t.el.firstChild.animate([{transform:`translate(${T*.5}px,${-(by+T*2)}px) rotate(${(t.id%2?-1:1)*24}deg)`,easing:CAE},{transform:'none',offset:.8},{transform:'translateY(-5%)',offset:.9,easing:CAE},{transform:'none'}],{duration:560,delay:120+d,fill:'backwards'})}))}

/* ---------- la carta con la historia ---------- */
const hueco=(w,i,ok)=>`<span class="bl${i==='A'?' ans':''}${ok?' ok':''}" data-w="${i}" role="img" aria-label="${ok?w.toLowerCase():'blank, '+w.length+' letters'}">${[...w].map((l,k)=>`<u>${ok||(i!=='A'&&(H.ayuda===2||(H.ayuda===1&&k===0)))?l:'&#8203;'}</u>`).join('')}</span>`;
const kick=()=>`<p class="kick">${HISTORIAS.map((_,k)=>`<i class="${k<R?'ok':k===R?'now':''}"></i>`).join('')}<span>Story ${R+1} of ${HISTORIAS.length}</span></p>`;
function pintaCarta(){
  const t=H.texto.replace(/\{(\d)\}/g,(m,i)=>hueco(H.palabras[i],i,hechas.includes(+i)));
  // la puntuacion no se separa de su hueco
  const pega=x=>x.replace(/(<span class="bl[^]*?<\/u><\/span>)([,.!?]?)/g,'<span style="white-space:nowrap">$1$2</span>');
  cardin.innerHTML=kick()+`<h2>${H.titulo}</h2><p>${pega(t)}</p><p class="q">${pega(H.pregunta.replace('{A}',hueco(H.resp,'A',false)))}</p><div class="foot"><button class="btn quiet" id="hint">Hint</button></div>`;
  $('#hint').onclick=pista}
function cartaPremio(){
  fase='premio';M.premio=true;guarda();const p=H.premio,fin=R===HISTORIAS.length-1;
  cardin.innerHTML=kick()+`<h2>${p[0]}</h2><p><b>${p[1]}</b></p><p>${p[2]}</p><div class="foot"><button class="btn go" id="next">${fin?'See all three':'Next story'}</button></div>`;
  pintaChip('');coloca();$('#next').onclick=siguiente;
  if(!calma())cardin.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:320,easing:OUT});
  if(document.activeElement===document.body)$('#next').focus({preventScroll:true,focusVisible:false})}
async function siguiente(){
  $('#next').onclick=null;const yo=turno;
  if(!calma()){card.animate([{transform:'none',opacity:1},{transform:'translateY(14px)',opacity:0}],{duration:180,fill:'forwards'});await espera(170)}
  if(yo!==turno)return;
  if(R<HISTORIAS.length-1)ronda(R+1);else final()}

/* ---------- medidas ---------- */
function coloca(){
  if(!H||$('#play').hidden)return;
  const vw=innerWidth,vh=innerHeight,F=H.palabras?H.tableros[0].c[0].length:5,ancho=vw/vh>1.05,premio=fase==='premio';
  let cw,cx,cy;
  if(ancho){
    const g=Math.max(14,vw*.022);cw=Math.min(620,Math.max(270,vw*.37));
    const av=vw-cw-g*3;T=Math.floor(Math.min(av/C,(vh-g*1.6-(vh<460?34:64))/F,176));
    cx=Math.max(g,Math.round((vw-cw-g*1.6-T*C)/2));bx=Math.round(cx+cw+(cx>g?g*1.6:g+(av-T*C)/2));by=Math.round(vh-T*F-Math.max(g*.9,(vh-T*F)*.2));
    let fs=Math.min(29,Math.max(14,vw*.0185));card.style.width=cw+'px';
    for(;;fs-=.5){card.style.setProperty('--fs',fs+'px');if(cardin.scrollHeight<=vh-g*2||fs<=12.5)break}
    cy=Math.max(g,(vh-cardin.offsetHeight)/2)
  }else{
    cw=Math.min(vw-24,680);cx=(vw-cw)/2;T=Math.floor(Math.min((vw-24)/C,vh*.47/F,118));
    bx=Math.round((vw-T*C)/2);by=Math.round(vh-T*F-Math.max(18,vh*.026));
    let fs=Math.min(25,Math.max(17.5,vw*.031));card.style.width=cw+'px';const sitio=by-12-60;
    for(;;fs-=.5){card.style.setProperty('--fs',fs+'px');if(cardin.scrollHeight<=sitio||fs<=12.5)break}
    cy=premio&&H.id!=='jump'?14:12+Math.max(0,(sitio-cardin.offsetHeight)*.45)
  }
  card.style.left=cx+'px';card.style.top=cy+'px';card.style.maxHeight=vh-cy-6+'px';
  const lib=ancho?Math.min(64,by):by-(cy+cardin.offsetHeight);
  const cab=ancho?bx-8:12,can=ancho?T*C+16:vw-24;
  Object.assign(chip.style,{left:cab+'px',width:can+'px',top:by-Math.min(lib,58)+'px',height:Math.min(lib,58)+'px'});
  board.style.cssText=`left:${bx}px;top:${by}px;width:${T*C}px;height:${T*F}px`;
  document.documentElement.style.setProperty('--T',T+'px');G={F};
  cols.forEach(col=>col.forEach(t=>pon(t)));
  // el cuadro, detras de las letras
  const [x0,x1,y1]=H.foco,W=T*C;let s=W/((x1-x0)*H.w);
  if(H.borde==='arriba')s=Math.max(s,vw/H.w);
  let iw=H.w*s,ih=H.h*s,ix=bx-x0*iw,iy=by+T*F-y1*ih;
  if(H.borde==='arriba'){ix=Math.min(0,Math.max(ix,vw-iw));iy=vh-ih}
  if(H.borde==='arribaizq'){if(ix+iw<vw)ix=vw-iw;if(iy+ih<vh)iy=vh-ih}
  Object.assign(G,{vw,vh,ix,iy,iw,ih,ancho});
  pic.style.width=iw+'px';pic.style.height=ih+'px';pic.style.transform=`translate(${ix}px,${iy}px)`;
  if(H.eje){const e=ix+iw*H.eje;G.e=e;lado.style.width=iw+'px';lado.style.height=ih+'px';lado.style.transform=`translate(${ix+1}px,${iy}px) scaleX(-1)`; // el agua sigue por la izquierda
    twin.style.width=iw+'px';twin.style.height=ih+'px';twin.style.transform=`translate(${2*e-ix}px,${iy}px) scaleX(-1)`}}
const pon=t=>t.el.style.transform=`translate(${t.c*T}px,${(G.F-1-t.r)*T}px) ${rot(t.id)}`;

/* ---------- buscar caminos ---------- */
const en=(c,r)=>cols[c]&&cols[c][r];
const toca=(a,b)=>Math.abs(a.c-b.c)+Math.abs(a.r-b.r)===1;
function camino(i){
  const w=i==='A'?H.resp:H.palabras[i],n=i==='A'?H.palabras.length:i,mias=cols.flat().filter(t=>t.o===n);let q=null;
  const va=(p)=>{if(q)return;if(p.length===w.length){q=p;return}mias.forEach(t=>{if(t.l===w[p.length]&&!p.includes(t)&&toca(t,p[p.length-1]))va([...p,t])})};
  mias.forEach(t=>{if(t.l===w[0])va([t])});return q}
const libres=()=>H.palabras.map((_,i)=>i).filter(i=>!hechas.includes(i)&&camino(i));

/* ---------- elegir letras ---------- */
function marca(){$$('.t.on').forEach(e=>e.classList.remove('on'));sel.forEach(t=>t.el.classList.add('on'));pintaChip(sel.length?'<b>'+sel.map(t=>t.l).join('')+'</b>':'')}
function pintaChip(h){chip.innerHTML=h?'<span>'+h+'</span>':'';chip.dataset.h=h}
const casa=s=>{const w=s.map(t=>t.l).join(''),v=[...w].reverse().join('');
  if(fase==='respuesta')return w===H.resp?['A',s]:v===H.resp?['A',s.slice().reverse()]:null;
  for(let i=0;i<H.palabras.length;i++){if(hechas.includes(i))continue;if(w===H.palabras[i])return[i,s];if(v===H.palabras[i])return[i,s.slice().reverse()]}return null};
function prueba(final){
  if(!sel.length)return false;
  let m=casa(sel);
  if(!m&&final&&sel.length>3)m=casa(sel.slice(0,-1))||casa(sel.slice(1)); // un dedo que se pasa de largo por una letra tambien vale
  if(m){acierto(m[0],m[1]);return true}
  return false}
const NO=['That’s a neigh.','Nope. The horse is confused too.','A fine word in Horse. Not in this story.','Almost English!','The horse says no.'];let no=0;
function fallo(){
  const w=sel.map(t=>t.l).join(''),v=[...w].reverse().join(''),s=sel;sel=[];marca();
  if(w.length<3)return;
  const quedan=fase==='respuesta'?[H.resp]:H.palabras.filter((_,i)=>!hechas.includes(i));
  const casi=quedan.find(p=>p.length-w.length<3&&p.length>w.length&&(p.includes(w)||p.includes(v)));
  pintaChip(casi?'So close! It needs '+(casi.length-w.length===1?'one more letter.':'two more letters.'):NO[no++%NO.length]);
  if(!calma())s.forEach(t=>t.el.firstChild.animate([{transform:'none'},{transform:'translateX(-5%) rotate(-3deg)'},{transform:'translateX(5%) rotate(3deg)'},{transform:'translateX(-2%)'},{transform:'none'}],{duration:260,easing:'ease-out'}))}
const letra=t=>{ // teclado y toques sueltos
  if(modo!=='toque'){sel=[];modo='toque'}
  const u=sel[sel.length-1];
  if(t===u)sel.pop();else if(sel.includes(t))sel=sel.slice(0,sel.indexOf(t)+1);else if(u&&toca(u,t))sel.push(t);else sel=[t];
  quitaPeek();marca();descansa();
  if(!prueba(false)&&sel.length>=9)fallo()};
const cerca=(x,y,rad)=>{const c=Math.floor(x/T),r=G.F-1-Math.floor(y/T),t=en(c,r);if(!t)return null;return Math.hypot(x-(c+.5)*T,y-(G.F-r-.5)*T)<=rad*T?t:null};
let P=null;
board.addEventListener('pointerdown',e=>{
  if(P||e.button||(fase!=='juego'&&fase!=='respuesta'))return;
  const q=board.getBoundingClientRect(),x=e.clientX-q.left,y=e.clientY-q.top,t=cerca(x,y,.75);if(!t)return;
  e.preventDefault();P={id:e.pointerId,t,x,y,q,mueve:false};try{board.setPointerCapture(e.pointerId)}catch(_){}
  if(modo!=='toque'||!sel.length){t.el.classList.add('on')}});
board.addEventListener('pointermove',e=>{
  if(!P||e.pointerId!==P.id)return;
  const x=e.clientX-P.q.left,y=e.clientY-P.q.top,n=Math.max(1,Math.ceil(Math.hypot(x-P.x,y-P.y)/(T*.18)));
  for(let k=1;k<=n;k++){
    const t=cerca(P.x+(x-P.x)*k/n,P.y+(y-P.y)*k/n,.44);if(!t)continue;
    if(!P.mueve){if(t===P.t||!toca(t,P.t))continue;P.mueve=true;modo='dedo';quitaPeek();sel=[P.t,t];marca();continue}
    const u=sel[sel.length-1];if(t===u)continue;
    if(t===sel[sel.length-2]){sel.pop();marca()}
    else if(!sel.includes(t)&&toca(t,u)){sel.push(t);marca()}}
  P.x=x;P.y=y});
const suelta=e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;descansa();
  if(e.type==='pointercancel'){sel=[];marca();return}
  if(p.mueve){if(!prueba(true))fallo();modo=''}else letra(p.t)};
board.addEventListener('pointerup',suelta);board.addEventListener('pointercancel',suelta);
board.addEventListener('keydown',e=>{
  const t=document.activeElement&&document.activeElement._t;if(!t)return;
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
  if(d){e.preventDefault();let c=t.c+d[0],q=null;for(;c>=0&&c<C&&!q;c+=d[0]||9){q=en(c,Math.min(t.r+d[1],(cols[c]||[]).length-1))}if(q&&q!==t)enfoca(q)}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();letra(t)}
  else if(e.key==='Escape'){sel=[];marca()}});
function enfoca(t){$$('.t[tabindex="0"]').forEach(b=>b.tabIndex=-1);t.el.tabIndex=0;t.el.focus({preventScroll:true})}
function tab0(){const t=cols.flat()[0];if(t&&!board.querySelector('[tabindex="0"]'))t.el.tabIndex=0}

/* ---------- acierto: las letras galopan a la historia y el resto cae ---------- */
function acierto(i,p){
  const teclado=document.activeElement&&document.activeElement._t,w=i==='A'?H.resp:H.palabras[i],antes=i==='A'?[]:libres(),yo=turno;
  sel=[];modo='';marca();quitaPeek();
  const h=cardin.querySelector(`[data-w="${i}"]`),us=[...h.children];h.setAttribute('aria-label',w.toLowerCase());
  const br=board.getBoundingClientRect();let dur=0;
  p.forEach((t,k)=>{
    const col=cols[t.c];col.splice(col.indexOf(t),1);const u=us[k];
    if(calma()){t.el.remove();u.textContent=t.l;u.classList.add('in');return}
    const q=u.getBoundingClientRect(),ax=br.left+t.c*T,ay=br.top+(G.F-1-t.r)*T,zx=q.left+q.width/2-T/2,zy=q.top+q.height/2-T/2,e=Math.min(1,q.height/T*.86);
    const f=el('div','fl '+t.el.className.match(/v\d/)[0],`<div><s>${t.l}</s></div>`),d=galope(k),ms=560;t.el.remove();fly.append(f);
    const salto=Math.min(ay,zy)-T*.55-Math.abs(zx-ax)*.05;
    anima(f,[{transform:`translateX(${ax}px)`},{transform:`translateX(${zx}px)`}],{duration:ms,delay:d,easing:'cubic-bezier(.35,0,.55,1)'});
    const a=anima(f.firstChild,[{transform:`translateY(${ay}px) scale(1.07)`,easing:SUBE},{transform:`translateY(${Math.max(4,salto)}px) rotate(${k%2?7:-7}deg) scale(${(1+e)/2})`,offset:.5,easing:CAE},{transform:`translateY(${zy}px) scale(${e})`}],{duration:ms,delay:d});
    a.onfinish=()=>{f.remove();if(yo!==turno)return;u.textContent=t.l;u.classList.add('in');u.animate([{transform:'translateY(3px)'},{transform:'none'}],{duration:140})};dur=Math.max(dur,d+ms)});
  setTimeout(()=>{if(yo===turno)h.classList.add('ok')},dur+30);
  if(i==='A'){fase='premio0';$('#hint').style.visibility='hidden';premia(dur);return}
  hechas.push(i);M.h=hechas.slice();guarda();cae(150);
  const nuevas=libres().filter(x=>!antes.includes(x));
  if(hechas.length===H.palabras.length){fase='respuesta';setTimeout(()=>{if(yo===turno&&fase==='respuesta'){doradas(true);pintaChip('Look what’s left. Swipe the answer!')}},calma()?0:620)}
  else setTimeout(()=>{if(yo===turno&&!sel.length&&!P)pintaChip(nuevas.length?'Something just fell into place…':['Nice. It’s back in the story.','One less hole in the story.'][hechas.length%2])},calma()?0:520);
  tab0();if(teclado){const t=cols.flat()[0];if(t)enfoca(t)}}
function cae(esp){
  cols.forEach(col=>col.forEach((t,k)=>{const n=t.r-k;t.r=k;pon(t);if(!n||calma())return;
    const ms=170+115*Math.sqrt(n);t.el.firstChild.getAnimations().forEach(a=>a.cancel&&a.playState==='running'&&a.effect.getTiming().duration>200&&a.finish());
    const b=100/ms;t.el.firstChild.animate([{transform:`translateY(${-n*T}px)`,easing:CAE},{transform:'none',offset:1-b,easing:'ease-out'},{transform:'scale(1.04,.93) translateY(3.5%)',offset:1-b*.5},{transform:'none'}],{duration:ms+100,delay:esp+k*16,fill:'backwards'})}))}
function doradas(brinca){cols.flat().forEach((t,k)=>{t.el.classList.add('last');if(brinca&&!calma())t.el.firstChild.animate([{transform:'none',easing:SUBE},{transform:'translateY(-24%) rotate(-3deg)',offset:.45,easing:CAE},{transform:'none'}],{duration:380,delay:galope(t.c)})})}

/* ---------- premio: cada cuadro cuenta su chiste ---------- */
/* encuadre de la camara: deja el dibujo entero en el hueco que no tapa la carta */
function foco(ms){scene.getAnimations().forEach(a=>a.cancel());scene.style.transform='none'}
async function premia(dur){
  const yo=turno,vivo=()=>yo===turno;pintaChip('');M.premio=true;guarda();
  if(calma()){await espera(500);if(vivo())cartaPremio();return}
  await espera(dur+260);if(!vivo())return;
  if(H.id==='jump'){ // sale de un salto por la derecha y vuelve a entrar por la izquierda
    const v=G.vw,b=pic.style.transform,s=n=>`translate(${G.ix+n[0]}px,${G.iy+n[1]}px) rotate(${n[2]}deg)`;pic.style.transformOrigin='66% 60%';
    await pic.animate([{transform:s([0,0,0]),easing:'ease-out'},{transform:s([-T*.5,T*.16,3]),offset:.24,easing:'cubic-bezier(.5,0,.9,.7)'},{transform:s([v*.6,-T*1.7,-9]),offset:.7,easing:'linear'},{transform:s([v*1.15+G.iw*.2,-T*1.5,-3])}],{duration:900}).finished;
    if(!vivo())return;cartaPremio();
    pic.animate([{transform:s([-v*1.15-G.iw*.5,-T*1.5,-8]),easing:'linear'},{transform:s([-v*.38,-T*1.9,-1]),offset:.5,easing:CAE},{transform:s([0,0,4]),offset:.86,easing:'ease-out'},{transform:s([T*.1,T*.05,1.5]),offset:.93},{transform:s([0,0,0])}],{duration:1050,delay:120,fill:'backwards'}).finished.then(()=>pic.style.transformOrigin='0 0')
  }else if(H.id==='water'){ // aparece el espejo: el mismo caballo, del reves; luego, nadie
    const half=G.vw/2,k=Math.min(1,half/(G.iw*(1-H.eje)*.97)),tx=half-G.e*k,ty=G.vh*(1-k);
    const fin=`translate(${tx}px,${ty}px) scale(${k})`;
    if(G.ancho)card.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-24px)'}],{duration:220,fill:'forwards'});
    twin.style.visibility='visible';const tapa='inset(0 0 0 100%)',eje=100*H.eje;
    // la copia nace en el eje y crece hacia fuera; su recorte va en el espacio del dibujo girado
    const abre=twin.animate([{clipPath:`inset(-1px ${100-eje}% -1px ${eje}%)`},{clipPath:`inset(-1px 0% -1px ${eje}%)`}],{duration:760,delay:260,easing:INOUT,fill:'both'});
    await scene.animate([{transform:'none'},{transform:fin}],{duration:820,easing:INOUT,fill:'forwards'}).finished;
    if(!vivo())return;await espera(1150);if(!vivo())return;
    twin.animate([{clipPath:`inset(-1px 0% -1px ${eje}%)`},{clipPath:`inset(-1px ${100-eje}% -1px ${eje}%)`}],{duration:420,easing:INOUT,fill:'both'}).finished.then(()=>{if(vivo())twin.style.visibility='hidden'});
    await espera(380);if(!vivo())return;
    scene.animate([{transform:fin},{transform:'none'}],{duration:640,easing:INOUT}).finished.catch(()=>{});scene.getAnimations().forEach((a,n,l)=>{if(n<l.length-1)a.cancel()});
    await espera(300);if(!vivo())return;card.getAnimations().forEach(a=>a.cancel());cartaPremio();
    card.animate([{opacity:0},{opacity:1}],{duration:260})
  }else{ // el caballo empuja la carta con el hocico, como quien entrega el correo
    const b=`translate(${G.ix}px,${G.iy}px)`,x=G.ancho?-1:-.15,y=G.ancho?-.12:-.75,d=T*.9,ch=G.ancho?`translateX(${-T*.17}px) rotate(-1.8deg)`:`translateY(${-T*.13}px) rotate(1.4deg)`;
    cartaPremio();const p=n=>`translate(${G.ix+x*d*n}px,${G.iy+y*d*n}px) rotate(${-1.5*n}deg)`;pic.style.transformOrigin='90% 100%';
    pic.animate([{transform:p(0),easing:INOUT},{transform:p(-.25),offset:.2,easing:'cubic-bezier(.5,0,.8,.6)'},{transform:p(1),offset:.4,easing:'ease-out'},{transform:p(.6),offset:.52,easing:'ease-in'},{transform:p(1),offset:.64,easing:INOUT},{transform:p(0)}],{duration:1300}).finished.then(()=>pic.style.transformOrigin='0 0');
    [.4,.64].forEach(o=>card.animate([{transform:'none'},{transform:ch,offset:.25},{transform:'none'}],{duration:300,delay:1300*o-40,easing:'ease-out'}))
  }}

/* ---------- pistas ---------- */
function quitaPeek(){$$('.t.peek').forEach(e=>e.classList.remove('peek'))}
function ensena(i,entero){
  const p=camino(i);if(!p)return;quitaPeek();const yo=turno,n=hechas.length;
  (entero?p:p.slice(0,1)).forEach((t,k)=>setTimeout(()=>{if(yo!==turno||n!==hechas.length||sel.length)return;t.el.classList.add('peek');
    if(!calma())t.el.firstChild.animate([{transform:'none',easing:SUBE},{transform:'translateY(-16%)',offset:.4,easing:CAE},{transform:'none'}],{duration:300})},calma()?0:k*130))}
function pista(){
  descansa();if(fase!=='juego'&&fase!=='respuesta')return;M.p=(M.p||0)+1;guarda();sel=[];marca();
  if(fase==='respuesta'){ensena('A',true);pintaChip('Start here. Then keep going.');return}
  const l=libres(),i=ultimaPista!=null&&l.includes(ultimaPista)?ultimaPista:l[0],otra=i===ultimaPista;
  ensena(i,otra);const w=H.palabras[i];
  pintaChip(otra?'There it goes: '+w+'.':`This one starts with ${w[0]}. It has ${w.length} letters.`);
  ultimaPista=i;const h=cardin.querySelector(`[data-w="${i}"]`);if(!calma())h.animate([{transform:'none'},{transform:'translateY(-4px)'},{transform:'none'}],{duration:360,iterations:2})}
/* si pasa medio minuto sin tocar nada, el boton de pista saluda una vez */
function descansa(){clearTimeout(ocioso);ocioso=setTimeout(()=>{const b=$('#hint');if(b&&!calma())b.animate([{transform:'none'},{transform:'rotate(-3deg)'},{transform:'rotate(3deg)'},{transform:'none'}],{duration:320,iterations:2})},30000)}

/* ================= FINAL ================= */
function final(){
  turno++;clearTimeout(ocioso);M.fin=true;M.veces=(M.veces||0)+1;guarda();cuenta('finished');verFinal()}
function verFinal(){
  pantalla('end');$('#end').scrollTop=0;
  $('#prints').innerHTML=HISTORIAS.map(h=>{const[x,y,a]=h.marco,al=a*h.w/h.h; // cuadrado recortado del cuadro
    return `<div class="print"><div role="img" aria-label="${h.titulo}" style="background-color:${h.bg};background-image:url(${h.img});background-size:${100/a}% auto;background-position:${x/(1-a)*100}% ${al>=1?50:y/(1-al)*100}%"></div><p>${h.resp}</p><small>${h.corto}</small></div>`}).join('');
  const n=HISTORIAS.reduce((a,h)=>a+h.palabras.length+1,0);
  $('#tally').innerHTML=`You put <b>${n} words</b> back${M.p?'':', with no hints at all'}. Now go tell somebody about the spelling horse.`;
  if(!calma())$$('.print').forEach((p,k)=>{const b=getComputedStyle(p).transform;p.animate([{transform:`translate(${(1-k)*22}%,-34%) rotate(${[-14,5,12][k]}deg)`,opacity:0},{transform:b==='none'?'none':b,opacity:1}],{duration:560,delay:[0,130,300][k],easing:OUT,fill:'backwards'})})}
async function otraVez(){
  if(!calma()){ // otro relincho se lleva los cuadros
    $$('.print').forEach((p,k)=>p.animate([{transform:getComputedStyle(p).transform},{transform:`translate(${-120-k*40}vw,${-20+k*14}vh) rotate(${-50+k*35}deg)`}],{duration:520,delay:k*60,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'}));await espera(620)}
  M.p=0;ronda(0)}

/* ================= MAYORES ================= */
const dl=$('#grown');let sol=0;
function mayores(){const a=6+Math.floor(Math.random()*3),b=13+Math.floor(Math.random()*6);sol=a*b;$('#gq').textContent=`${a} × ${b} =`;$('#gin').value='';$('#gmsg').textContent='';$('#gate').hidden=false;$('#inside').hidden=true;dl.showModal()}
$('#gform').onsubmit=e=>{e.preventDefault();if(+$('#gin').value===sol){$('#gate').hidden=true;$('#inside').hidden=false;dl.scrollTop=0}else{$('#gmsg').textContent='Not quite. Ask a grown-up to help.';$('#gin').select()}};
$('#src').innerHTML=FUENTES.map(f=>`<li><b>${f[0]}:</b> `+f.slice(1).reduce((a,x,i,l)=>i%2?a:[...a,`<a href="${l[i+1]}" target="_blank" rel="noopener noreferrer">${x}</a>`],[]).join('; ')+'</li>').join('');
dl.addEventListener('click',e=>{if(e.target===dl||e.target.closest('[data-close]'))dl.close()});
$$('[data-grown]').forEach(b=>b.onclick=mayores);
$('#amz').addEventListener('click',()=>cuenta('amazon'));
$('#erase').onclick=()=>{try{localStorage.removeItem(CLAVE)}catch(e){}M={};dl.close();turno++;verTitulo()};

/* ================= BOTONES ================= */
$('#start').onclick=()=>{cuenta('started');if(M.r!=null&&!M.fin&&(M.r>0||(M.h||[]).length))ronda(M.r,true);else{M.p=0;ronda(0)}};
$('#restart').onclick=()=>{M.p=0;ronda(0)};$('#again').onclick=otraVez;$('#horse').onclick=()=>relincho(false);
$('#calm').onclick=()=>{M.calma=!calma();guarda();pintaCalma()};
addEventListener('resize',()=>{if(P){P=null;sel=[];marca()}scene.getAnimations().forEach(a=>a.finish());coloca();colocaCaballo()});
document.addEventListener('contextmenu',e=>{if(e.target.closest('#board'))e.preventDefault()});
HISTORIAS.forEach(h=>{new Image().src=h.img});
(document.fonts?document.fonts.ready:Promise.resolve()).then(verTitulo);
})();
