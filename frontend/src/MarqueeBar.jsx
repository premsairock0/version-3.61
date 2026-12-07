import React from 'react';

const ITEMS=['Private rooms','Live bidding','Four franchises'];
const REPEAT=4; // per group; enough to cover ultra-wide screens

function Group({hidden}){
 return(
  <div className="wp-group" aria-hidden={hidden||undefined}>
   {Array.from({length:REPEAT}).flatMap((_,r)=>ITEMS.map(t=>(
    <span className="wp-item" key={r+t}>{t}<svg className="wp-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.8 6.2 5.8 11.2 12 12-6.2.8-11.2 5.8-12 12-.8-6.2-5.8-11.2-12-12C6.2 11.2 11.2 6.2 12 0z" fill="currentColor"/></svg></span>
   )))}
  </div>
 );
}

// Lightweight replacement for the React Bits "TextLoop" (shape="line").
// Pure CSS animation, so no gsap dependency is needed.
export default function MarqueeBar({speed=38}){
 return(
  <div className="wp-bar" role="marquee" aria-label="Private rooms, live bidding, four franchises">
   <div className="wp-track" style={{'--wp-speed':speed+'s'}}>
    <Group/><Group hidden/>
   </div>
  </div>
 );
}