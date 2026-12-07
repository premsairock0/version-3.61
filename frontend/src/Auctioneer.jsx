import React from 'react';
import {auctionCallLabel} from './auctionCues.js';
// Original vector character; CSS animations are driven exclusively by settled server state.
export default function Auctioneer({state,seconds}){
 const result=state.phase==='result',sold=result&&!!state.leader,unsold=result&&!state.leader;
 const label=auctionCallLabel(state,seconds);
 return <div className="auctioneer-scene" aria-label={'Virtual auctioneer: '+label}><span className="scene-caption">THE AUCTION FLOOR</span><svg viewBox="0 0 700 190" className="auctioneer-art" role="img" aria-label="An illustrated auctioneer seated at a wooden desk">
 <defs><linearGradient id="desk" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#84634e"/><stop offset="1" stopColor="#503c35"/></linearGradient><linearGradient id="suit" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#55616a"/><stop offset="1" stopColor="#27323c"/></linearGradient></defs>
 <path d="M0 155H700" stroke="#575b62" strokeWidth="1"/><path d="M82 14V143M151 14V143M549 14V143M618 14V143" stroke="#888d92" opacity=".15"/>
 <rect x="297" y="60" width="106" height="95" rx="25" fill="#30353c" stroke="#565b61"/><path d="M299 140l9-47q9-13 28-18h28q26 5 35 18l11 47z" fill="url(#suit)"/>
 <path d="M337 78l13 43 14-43-6-9h-15z" fill="#f0e9df"/><path d="M346 83l8 0 4 9-8 30-7-30z" fill="#98675b"/>
 <path d="M326 43q0-28 24-28 26 0 26 28v16q-4 17-26 22-20-4-24-22z" fill="#bd9077"/>
 <path d="M326 47q-11-39 25-39 34 0 28 42l-8-11-3-12q-20 8-34 1l-3 19z" fill="#25292e"/><path d="M338 48h6m13 0h6m-18 17q5 4 10 0" stroke="#47372f" strokeWidth="2" strokeLinecap="round"/>
 <g className={sold?'hammer-arm strike':'hammer-arm'}><path d="M311 97q-7 17-31 18l-23-9" fill="none" stroke="#36434d" strokeWidth="19" strokeLinecap="round"/><circle cx="255" cy="106" r="8" fill="#bd9077"/><path d="M252 103l-22-34" stroke="#83624d" strokeWidth="7" strokeLinecap="round"/><rect x="211" y="59" width="35" height="14" rx="3" fill="#a37b5b" transform="rotate(-32 228 66)"/><path d="M213 70l26-16" stroke="#413128" strokeWidth="3"/></g>
 <path d="M392 100q20 28 42 22" fill="none" stroke="#36434d" strokeWidth="18" strokeLinecap="round"/><circle cx="435" cy="122" r="8" fill="#bd9077"/>
 <path d="M163 127h367v9H163z" fill="#a28269"/><path d="M175 136h343v47H175z" fill="url(#desk)"/><rect x="185" y="146" width="323" height="28" rx="3" fill="none" stroke="#9b7963" opacity=".6"/>
 <rect x="222" y="121" width="38" height="6" rx="2" fill="#422e25"/><path d="M400 117l18-5 25 4-18 8z" fill="#e5decf"/><path d="M458 123h19m-9-1v-24l-9-7" fill="none" stroke="#a4a6a7" strokeWidth="3"/><circle cx="458" cy="90" r="4" fill="#a4a6a7"/>
 <g><path d="M579 148l6 35h34l6-35z" fill="#353c43" stroke="#747980"/><path d="M577 148h50" stroke="#9ca1a6" strokeWidth="4"/><path d="M593 155v20m10-20v20m10-20v20" stroke="#626a71" strokeWidth="2"/></g>
 {unsold&&<g className="paper-toss" key={state.round}><path d="M426 112l11-7 12 11-13 7z" fill="#eee7d5" stroke="#bcb5a7"/></g>}
 </svg><div className="auctioneer-label"><span className="live-dot"/> <b>Auctioneer</b><span>{label}</span></div></div>
}
export function Confetti({team,round}){return <div className="confetti" aria-hidden="true" key={round}>{Array.from({length:30},(_,i)=><i key={i} style={{'--x':((i*37)%100)+'%','--delay':((i*17)%25)/50+'s','--spin':(i%2?380:-380)+'deg','--drift':((i*31)%160-80)+'px',background:[team,'#f3dfaa','#fff','#9ebdb1'][i%4]}}/>)}</div>}
