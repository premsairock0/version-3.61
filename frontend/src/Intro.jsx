import React,{useEffect,useState} from 'react';
import './intro.css';

// file names inside frontend/public/paddles/  (first one = the paddle that rises first)
const PADDLES=['csk','dc','gt','kkr','lsg','mi','pbks','rcb','rr','srh'];
const TOTAL_MS=750; // short, non-blocking first-visit animation; no replay on reload

// Angle of each paddle in the final circle. The fan opens symmetrically:
// paddles 1-4 swing clockwise, 6-9 swing counter-clockwise, 5 ends at the bottom.
const step=360/PADDLES.length;
const angleOf=i=>i<=PADDLES.length/2?i*step:i*step-360;

export default function Intro(){
 const [done,setDone]=useState(()=>{try{return sessionStorage.getItem('auction-intro-seen')==='1'}catch{return false}});
 useEffect(()=>{
  if(done)return;
  try{sessionStorage.setItem('auction-intro-seen','1')}catch{}
  const t=setTimeout(()=>setDone(true),TOTAL_MS);
  const onKey=e=>{if(e.key==='Escape')setDone(true)};
  window.addEventListener('keydown',onKey);
  return()=>{clearTimeout(t);window.removeEventListener('keydown',onKey)};
 },[done]);
 if(done)return null;
 return(
  <div className="intro" aria-hidden="true" onClick={()=>setDone(true)}>
   <div className="intro-rise">
    <div className="intro-ring">
     {PADDLES.map((name,i)=>{
      // paddles nearest the first one open first, the opposite one opens last
      const order=Math.min(i,PADDLES.length-i);
      return(
       <div
        key={name}
        className={'intro-spoke'+(i===0?' is-lead':'')}
        style={{'--a':angleOf(i)+'deg','--o':order,zIndex:PADDLES.length-i}}
       >
        <img className="intro-paddle" src={'/paddles/'+name+'.webp'} alt="" draggable="false"/>
       </div>
      );
     })}
    </div>
   </div>
  </div>
 );
}