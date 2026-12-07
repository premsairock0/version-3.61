// Page transitions between the light welcome screen and the dark create / join screens.
// The overlay lives on document.body, so it survives the React screen change.
const DARK='#07060c';
const GLOW='radial-gradient(60% 55% at 72% 28%,rgba(92,66,160,.38),rgba(92,66,160,0) 70%)';
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function overlay(){
 const el=document.createElement('div');
 el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{position:'fixed',inset:'0',zIndex:'99990',background:`${GLOW},${DARK}`,display:'grid',placeItems:'center',pointerEvents:'all'});
 document.body.appendChild(el);
 return el;
}

// light → dark: a dark circle grows out of the clicked button, the brand mark flashes, then the new screen is revealed
export function curtainIn(x,y,onCovered){
 if(reduced()){onCovered();return}
 const el=overlay();
 const R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+40;
 const tile=document.createElement('div');
 tile.textContent='A';
 Object.assign(tile.style,{width:'64px',height:'64px',borderRadius:'18px',display:'grid',placeItems:'center',color:'#fff',
  font:"700 34px/1 'Archivo',system-ui,sans-serif",background:'rgba(255,255,255,.06)',border:'1px solid rgba(255,255,255,.22)',opacity:'0'});
 el.appendChild(tile);
 const grow=el.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${R}px at ${x}px ${y}px)`}],
  {duration:170,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'});
 tile.animate([{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'scale(1)'}],{duration:120,delay:30,easing:'ease-out',fill:'forwards'});
 grow.onfinish=()=>{
  onCovered();
  setTimeout(()=>{
   const out=el.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease',fill:'forwards'});
   out.onfinish=()=>el.remove();
  },0);
 };
}

// dark → light: the dark screen closes like an iris, revealing the welcome screen
export function curtainOut(){
 if(reduced())return;
 const el=overlay();
 el.style.pointerEvents='none';
 const cx=innerWidth/2,cy=innerHeight*.55;
 const R=Math.hypot(innerWidth,innerHeight);
 const a=el.animate([{clipPath:`circle(${R}px at ${cx}px ${cy}px)`},{clipPath:`circle(0px at ${cx}px ${cy}px)`}],
  {duration:200,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'});
 a.onfinish=()=>el.remove();
}