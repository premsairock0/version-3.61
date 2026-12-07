// One cue per threshold, per accepted bid in a server-authoritative round.
// New bids cancel stale speech; clock jumps/rejoins never replay missed calls.
export function spokenMoney(n){
 const parts=[];
 if(n>=100)parts.push(Math.floor(n/100)+' crore');
 if(n%100||n<100)parts.push(n%100+' lakh');
 return parts.join(' ');
}
export function createCueTracker(){return {room:null,round:null,fired:new Set(),lastAmount:0,nameForBid:false};}
export function auctionCue(tracker,state,seconds,teamName=t=>t){
 if(!state?.player)return null;
 const {code,round,phase,player,leader,amount}=state;
 if(tracker.room!==code||tracker.round!==round){
  tracker.room=code;tracker.round=round;tracker.fired.clear();tracker.lastAmount=0;tracker.nameForBid=false;
 }
 const once=(key,text,kind='speech')=>{
  if(tracker.fired.has(key))return null;
  tracker.fired.add(key);return {key,text,kind};
 };
 if(phase==='break')return once('break','Set complete. Take a forty-five second break.');
 if(phase==='result')return once('result',leader?'Sold to '+teamName(leader)+' for '+spokenMoney(amount)+'.':player.full_name+' goes unsold.',leader?'sold':'speech');
 if(phase!=='live'||seconds<=0)return null;
 // Only first accepted bid or a newly crossed milestone names the player.
 // Use server bid history on a fresh reconnect so a late join does not replay older milestones.
 if(amount>0&&amount!==tracker.lastAmount){
  const previous=tracker.lastAmount||state.history?.[1]?.amount||0;
  tracker.nameForBid=previous===0||[200,500,1000,2000].some(m=>previous<m&&amount>=m);
  tracker.lastAmount=amount;
 }
 const bid='bid:'+amount, announce=bid+':announce', invite=bid+':invite', first=bid+':once';
 const mark=(...keys)=>keys.forEach(key=>tracker.fired.add(key));
 if(seconds<=3){mark(announce,invite,first);return once(bid+':twice','Going twice.');}
 if(seconds<=6){mark(announce,invite);return once(first,'Going once.');}
 // Leave a quiet buffer before the precisely timed six-second call.
 if(seconds<=8){mark(announce,invite);return null;}
 if(seconds<=10){
  const missed=!tracker.fired.has(announce);
  mark(announce);
  // If joining midway, establish the current bid without replaying the introduction.
  const text=missed&&leader?teamName(leader)+' at '+spokenMoney(amount)+'. Any advance?':
    leader?'Any advance? Anyone else?':'Anyone up? Any opening bid?';
  return once(invite,text);
 }
 return once(announce,leader?
  (tracker.nameForBid?player.full_name+'. ':'')+spokenMoney(amount)+' with '+teamName(leader)+'.'+(tracker.nameForBid?' Anyone up?':''):
  'Next player, '+player.full_name+'. '+spokenMoney(player.reserve_price_lakh)+'. Anyone up?');
}
export function auctionCallLabel(state,seconds){
 if(state.phase==='result')return state.leader?'Sold to '+state.leader:'No bids. Unsold.';
 if(state.phase==='paused')return 'Auction paused';
 if(seconds<=3)return 'Going twice…';
 if(seconds<=6)return 'Going once…';
 if(seconds<=10)return state.leader?'Any advance?':'Anyone up?';
 return state.leader?'With '+state.leader+' · Anyone up?':'Opening bid · Anyone up?';
}
