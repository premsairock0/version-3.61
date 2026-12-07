// Side banks curve outward around the central stage, then inward at the foreground.
// Works with any 2–10 team array without hardcoded franchise IDs.
export function arenaSeats(ids) {
 const left=Math.ceil(ids.length/2), right=ids.length-left;
 return ids.map((id,i)=>{
  const side=i<left?'left':'right', count=side==='left'?left:right, row=side==='left'?i:i-left;
  const t=count===1?.5:row/(count-1);
  const x=ids.length<=4?14.8:18-7*Math.sin(Math.PI*t);
  return {id,side,x:side==='left'?x:100-x,y:count<=2?40+34*t:30+55*t};
 });
}
export function upcomingLots(pool,index,limit=16) {
 return pool.slice(Math.max(0,index+1),Math.max(0,index+1)+limit).map(p=>({id:p.id,name:p.full_name,role:p.specialism,set:p.auction_set,price:p.reserve_price_lakh,country:p.country}));
}

// A lot represents one contiguous auction set, a player is an individual entry.
// Quick/full/accelerated use their actual pool, never hard-coded totals.
export function lotProgress(pool,index){
 let lotTotal=0,lotNumber=0,last;
 for(let i=0;i<pool.length;i++){if(i===0||pool[i].auction_set!==last)lotTotal++;last=pool[i].auction_set;if(i===index)lotNumber=lotTotal;}
 return {lotNumber,lotTotal};
}
