import React,{useCallback,useEffect,useRef,useState} from 'react';
import SideDecor from './SideDecor.jsx';
import {curtainIn} from './transition.js';
import MarqueeBar from './MarqueeBar.jsx';
import './welcome.css';

const Arrow=()=>(
 <svg className="wp-arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
);

// left → right.
// scale = height relative to the centre player (Virat)
// pull  = how far the player tucks into the one on his left (bigger = tighter)
// d     = entrance delay (centre first, outer players last)
const PLAYERS=[
 {id:'pat',src:'/player/pat.webp',alt:'Pat Cummins',scale:.8,z:3,pull:.34,d:.18},
 {id:'shreyas',src:'/player/shreyas.webp',alt:'Shreyas Iyer',scale:.9,z:4,pull:.46,d:.09},
 {id:'virat',src:'/player/virat.webp',alt:'Virat Kohli',scale:1,z:6,pull:.34,d:0},
 {id:'rohit',src:'/player/rohit.webp',alt:'Rohit Sharma',scale:.9,z:4,pull:.34,d:.09},
 {id:'dhoni',src:'/player/dhoni.webp',alt:'MS Dhoni',scale:.8,z:3,pull:.46,d:.18},
];

// the entrance waits for the intro animation only the first time the page loads


export default function Welcome({onCreate,onJoin}){
 const start=0;
 const busy=useRef(false);
 // coming back from create / join: dark screen closes like an iris

 // light → dark transition, started from the clicked button
 const go=fn=>e=>{
  if(busy.current)return;busy.current=true;
  const r=e.currentTarget.getBoundingClientRect();
  curtainIn(r.left+r.width/2,r.top+r.height/2,()=>{busy.current=false;fn()});
 };
 const root=useRef(null);
 // what the side tickers are showing right now (lot on the block / winning team colour)
 const [live,setLive]=useState(null);
 const onState=useCallback(v=>setLive(v),[]);

 // gentle mouse parallax (year, players, side cards) – skipped on touch / reduced motion
 useEffect(()=>{
  const el=root.current;
  if(!el||window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches)return;
  let tx=0,ty=0,cx=0,cy=0,raf=0;
  const step=()=>{
   cx+=(tx-cx)*.07;cy+=(ty-cy)*.07;
   el.style.setProperty('--mx',cx.toFixed(3));el.style.setProperty('--my',cy.toFixed(3));
   raf=Math.abs(tx-cx)>.001||Math.abs(ty-cy)>.001?requestAnimationFrame(step):0;
  };
  const move=e=>{tx=(e.clientX/window.innerWidth-.5)*2;ty=(e.clientY/window.innerHeight-.5)*2;if(!raf)raf=requestAnimationFrame(step)};
  window.addEventListener('pointermove',move,{passive:true});
  return()=>{window.removeEventListener('pointermove',move);cancelAnimationFrame(raf)};
 },[]);
 return(
  <div className={'wp'+(live?.sold?' is-sold':'')} ref={root} style={{'--t':start+'s','--win':live?.color||'#120F17'}}>
   <header className="wp-header">
    <div className="wp-brand"><i aria-hidden="true"/><b>Auction Arena</b></div>
    <span className="wp-edition">2027 · Fan Edition</span>
   </header>

   <section className="wp-hero">
    <h1 className="wp-title" aria-label="Welcome to Mock Auction">
     <span className="wp-eyebrow" aria-hidden="true">Welcome to</span>
     <span className="wp-headline" aria-hidden="true">
      <span className="wp-mask"><span style={{'--d':'.1s'}}>Mock</span></span>
      <span className="wp-mask"><span style={{'--d':'.2s'}}>Auction</span></span>
     </span>
    </h1>
    <p className="wp-sub">Build your dream squad</p>
    <div className="wp-actions">
     <button className="wp-btn wp-btn--solid" onClick={go(onCreate)}><span>Create Game</span><Arrow/></button>
     <button className="wp-btn wp-btn--line" onClick={go(onJoin)}><span>Join Game</span><Arrow/></button>
    </div>
   </section>

   <SideDecor delay={start} onState={onState}/>

   <div className={'wp-players'}>
    <span className="wp-year" aria-hidden="true">2027</span>
    {PLAYERS.map(p=>(
     <img key={p.src} className={live?.p===p.id?'on':undefined} src={p.src} alt={p.alt} decoding="async" fetchPriority={p.id==='virat'?'high':'auto'} draggable="false" style={{'--s':p.scale,'--pull':p.pull,'--pd':p.d+'s',zIndex:p.z}}/>
    ))}
   </div>

   <MarqueeBar/>
  </div>
 );
}