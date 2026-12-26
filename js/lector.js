{
const $=i=>document.getElementById(i), mesa=$('mesa'), libro=$('libro');
const caras=[...libro.querySelectorAll('.cara')];   // portada, 1..8, contraportada
const ULTIMA=caras.length-1;
let doble=null, hojas=[], paso=0, lupa=false;

const nombre=i=>i===0?'Portada':i===ULTIMA?'Fin':`Página ${i} de ${ULTIMA-1}`;
// caras visibles en el paso actual
const visibles=()=>doble?[2*paso-1,2*paso].filter(i=>i>=0&&i<=ULTIMA):[paso];
const tope=()=>doble?hojas.length:ULTIMA;

function montar(){
  const cara=doble===null?0:visibles()[0];
  hojas=[]; libro.replaceChildren();
  for(let i=0;i<caras.length;i+=doble2?2:1){
    const h=document.createElement('div'); h.className='hoja';
    caras[i].classList.remove('dorso'); h.append(caras[i]);
    if(doble2){caras[i+1].classList.add('dorso'); h.append(caras[i+1]);}
    libro.append(h); hojas.push(h);
  }
  doble=doble2; libro.classList.toggle('una',!doble);
  paso=doble?Math.ceil(cara/2):cara;
}
let doble2=false;

function medir(){
  const r=mesa.getBoundingClientRect(), W=mesa.offsetWidth, H=mesa.offsetHeight;
  doble2=W>=760&&W/H>1.12;
  if(doble2!==doble) montar();
  const n=doble?2:1, m=W<600?6:20;
  let w=Math.min((W-2*m)/n,(H-2*m)/1.5);
  if(lupa) w=Math.max(w*1.8,Math.min(W-2*m,900)/n);
  libro.style.setProperty('--w',Math.floor(w)+'px'); libro.style.setProperty('--n',n);
  pintar();
}
function pintar(mueve=-1){
  const N=hojas.length, v=visibles();
  hojas.forEach((h,i)=>{
    h.classList.toggle('pasada',i<paso);
    h.style.zIndex=i===mueve?N+5:i<paso?i+1:N-i;
  });
  caras.forEach((c,i)=>{c.inert=!v.includes(i); c.setAttribute('aria-hidden',!v.includes(i));});
  // cerrado por delante o por detras: el libro se centra
  const d=!doble||lupa?0:paso===0?-25:paso===N?25:0;
  libro.style.transform=d?`translateX(${d}%)`:'none';
  $('donde').textContent=v.length===2?`Páginas ${v[0]} y ${v[1]}`:nombre(v[0]);
  $('antes').disabled=paso===0; $('sigue').disabled=paso>=tope();
}
let t;
function ir(p){
  p=Math.max(0,Math.min(tope(),p)); if(p===paso) return;
  const una=Math.abs(p-paso)===1, mueve=una?Math.min(p,paso):-1;
  paso=p; pintar(mueve); clearTimeout(t); t=setTimeout(()=>pintar(),820);
  if(lupa) mesa.scrollTo({top:0});
}
function ampliar(){lupa=!lupa; document.body.classList.toggle('lupa',lupa); $('lupa').setAttribute('aria-pressed',lupa); $('lupa').textContent=lupa?'Reducir':'Ampliar'; medir(); mesa.scrollTo({top:0,left:lupa?(mesa.scrollWidth-mesa.clientWidth)/2:0});}

$('antes').onclick=()=>ir(paso-1); $('sigue').onclick=()=>ir(paso+1); $('lupa').onclick=ampliar;
if(document.fullscreenEnabled){
  const b=$('todo'), r=document.documentElement; b.hidden=innerWidth<600;
  b.onclick=()=>(document.fullscreenElement?document.exitFullscreen():r.requestFullscreen()).catch(()=>{b.hidden=true;});
  document.addEventListener('fullscreenchange',()=>b.textContent=document.fullscreenElement?'Salir':'Pantalla completa');
}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(e.key==='ArrowRight'||e.key==='PageDown'||(e.key===' '&&e.target===document.body)) ir(paso+1);
  else if(e.key==='ArrowLeft'||e.key==='PageUp') ir(paso-1);
  else if(e.key==='Home') ir(0); else if(e.key==='End') ir(tope());
  else if(e.key==='z') ampliar(); else return;
  e.preventDefault();
});
// clic en una mitad, o deslizar
let x0=null,y0=0;
mesa.addEventListener('pointerdown',e=>{x0=e.isPrimary?e.clientX:null; y0=e.clientY;});
mesa.addEventListener('pointerup',e=>{
  if(x0===null||lupa||(window.visualViewport&&visualViewport.scale>1.05)) return;
  const dx=e.clientX-x0, dy=e.clientY-y0; x0=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)) ir(paso+(dx<0?1:-1));
  else if(Math.abs(dx)<8&&Math.abs(dy)<8) ir(paso+(e.clientX>mesa.getBoundingClientRect().left+mesa.offsetWidth/2?1:-1));
});
mesa.addEventListener('pointercancel',()=>x0=null);
const ojo=new ResizeObserver(medir); ojo.observe(mesa); medir();
}
