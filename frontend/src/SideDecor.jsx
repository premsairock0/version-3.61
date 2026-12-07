import React,{useEffect,useRef,useState} from 'react';

/*
  Wide-screen side elements: a live-auction loop that runs through the five players
  (bidding → going once → going twice → sold → next lot) plus franchise paddles
  rising from behind the text bar. Placeholder data only.
  To remove it all, delete <SideDecor/> from Welcome.jsx.
*/
// bids: start price + increments, bidder per bid (paddle codes = files in public/paddles/)
const LOTS=[
 {p:'virat',n:'Virat Kohli',start:10,inc:[.5,.5,.75,.75,.75],t:['mi','rcb','csk','mi','rcb']},
 {p:'rohit',n:'Rohit Sharma',start:8,inc:[.5,.5,.5,.75,.75],t:['mi','srh','mi','csk','mi']},
 {p:'dhoni',n:'MS Dhoni',start:9,inc:[.5,.75,.5,.75,.5],t:['csk','rcb','csk','mi','csk']},
 {p:'shreyas',n:'Shreyas Iyer',start:7,inc:[.5,.5,.75,.5,.75],t:['rcb','srh','mi','rcb','srh']},
 {p:'pat',n:'Pat Cummins',start:6,inc:[.5,.5,.5,.5,.75],t:['csk','srh','mi','srh','mi']},
].map(l=>{let v=l.start;return{...l,bids:l.inc.map((d,i)=>({v:(v+=d),t:l.t[i]}))}});

const COLORS={csk:'#f9cd05',mi:'#0b5fbf',rcb:'#d11a2a',srh:'#ff7a1a'};
const NAMES={csk:'Chennai Super Kings',mi:'Mumbai Indians',rcb:'Royal Challengers Bengaluru',srh:'Sunrisers Hyderabad'};
const textOn=hex=>{const n=parseInt(hex.slice(1),16);return(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))>150?'#0d0d10':'#fff'};
const MS={bid:1300,once:1000,twice:1000,sold:2600};
const pad2=n=>String(n).padStart(2,'0');

const START={lot:0,bid:0,phase:'bid',k:0,prev:null};
const nextState=s=>{
 const L=LOTS[s.lot],n=L.bids.length,k=s.k+1;
 if(s.phase==='bid')return s.bid<n-1?{...s,k,bid:s.bid+1,prev:L.bids[s.bid].t}:{...s,k,phase:'once'};
 if(s.phase==='once')return{...s,k,phase:'twice'};
 if(s.phase==='twice')return{...s,k,phase:'sold'};
 return{...s,k,lot:(s.lot+1)%LOTS.length,bid:0,phase:'bid',prev:null};
};

function useAuction(delay){
 const [s,setS]=useState(START);
 useEffect(()=>{
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   setS({...START,bid:LOTS[0].bids.length-1,phase:'sold'});return;
  }
  let alive=true,id,cur=START;
  const go=()=>{id=setTimeout(()=>{if(!alive)return;cur=nextState(cur);setS(cur);go()},MS[cur.phase])};
  const first=setTimeout(go,(delay+1)*1000);
  return()=>{alive=false;clearTimeout(id);clearTimeout(first)};
 },[delay]);
 return s;
}

// smooth number count (jumps straight to the value when `instant`)
function useCount(target,instant){
 const [v,setV]=useState(target),from=useRef(target);
 useEffect(()=>{
  if(instant){from.current=target;setV(target);return}
  const a=from.current,b=target;if(a===b)return;
  const t0=performance.now();let raf;
  const f=now=>{const p=Math.min(1,(now-t0)/520),val=a+(b-a)*(1-Math.pow(1-p,3));from.current=val;setV(val);if(p<1)raf=requestAnimationFrame(f)};
  raf=requestAnimationFrame(f);
  return()=>cancelAnimationFrame(raf);
 },[target,instant]);
 return v;
}

const Check=()=>(
 <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
);

// true while the viewport matches the media query
function useMedia(q){
 const [m,setM]=useState(()=>window.matchMedia?.(q).matches??false);
 useEffect(()=>{const mq=window.matchMedia(q),f=()=>setM(mq.matches);mq.addEventListener('change',f);f();return()=>mq.removeEventListener('change',f)},[q]);
 return m;
}

export default function SideDecor({delay=0,onState}){
 const s=useAuction(delay);
 const wide=useMedia('(min-width:1280px)');
 const [armed,setArmed]=useState(false);
 useEffect(()=>{const t=setTimeout(()=>setArmed(true),(delay+1)*1000);return()=>clearTimeout(t)},[delay]);
 const lot=LOTS[s.lot],cur=lot.bids[s.bid];
 const sold=s.phase==='sold';
 const amount=useCount(cur.v,s.bid===0&&s.phase==='bid');
 const feed=lot.bids.slice(0,s.bid+1).map((b,i)=>({...b,i})).slice(-3).reverse();
 const soldCount=s.lot+(sold?1:0);
 const tc=COLORS[cur.t];
 useEffect(()=>{
  // tell the page which lot is on the block / who just won, so it can react
  onState?.(wide&&armed?{p:lot.p,sold,color:COLORS[cur.t]}:null);
 },[wide,armed,lot.p,sold,cur.t]);
 const call=sold?`Sold to ${NAMES[cur.t]}`:s.phase==='once'?'Going once':s.phase==='twice'?'Going twice':'Bidding open';

 return(
  <div className="wp-side">
   {/* the lot on the block – pure type, no box */}
   <aside className={'tk tk--l'+(sold?' is-sold':'')} aria-hidden="true">
    <div className="tk-label"><span className="tk-live"><i/>Live</span><span>Lot {pad2(s.lot+1)} / {pad2(LOTS.length)}</span></div>
    <b className="tk-name" key={s.lot}>{lot.n}</b>
    <div className="tk-price"><span>₹</span>{amount.toFixed(2)}<em>Cr</em></div>
    <div className={'tk-call tk-call--'+s.phase} style={{'--tc':tc}} key={s.phase}>
     {sold&&<i/>}<span>{call}</span>
    </div>
   </aside>

   {/* bid ladder – numbers fade with age; the leader's paddle rises out of the top line */}
   <aside className={'tk tk--r'+(sold?' is-sold':'')} aria-hidden="true">
    <div className="tk-pad-win">
     {s.prev&&<img key={'o'+s.lot+'-'+s.bid} className="tk-pad tk-pad--out" src={'/paddles/'+s.prev+'.webp'} alt="" draggable="false"/>}
     <img key={'p'+s.lot+'-'+s.bid} className="tk-pad tk-pad--in" src={'/paddles/'+cur.t+'.webp'} alt="" draggable="false"/>
    </div>
    <div className="tk-label"><span>Bid ladder</span><span>₹ Cr</span></div>
    <ul className="tk-rows" key={s.lot}>
     {feed.map((b,k)=>(
      <li key={b.i} className={'r'+k} style={{'--tc':COLORS[b.t]}}>
       {k===0&&sold&&<em className="tk-tag">Sold</em>}
       <i/><b>{b.t}</b><span className="amt">{b.v.toFixed(2)}</span>
      </li>
     ))}
    </ul>
   </aside>

  </div>
 );
}