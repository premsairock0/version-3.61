// Shared rules: money is stored as whole lakh, never decimal crore.
export const increment=n=>n<100?5:n<500?20:n<1000?25:50;
export function validLadder(n){
 return Number.isSafeInteger(n)&&n>0&&(n<100?n%5===0:n<500?(n-100)%20===0:n<1000?n%25===0:n%50===0);
}
export function nextLadder(n){let next=n+1;while(!validLadder(next))next++;return next;}
export function nextBid(current,base){return current?nextLadder(current):base;}
export function parseCrore(s){
 const m=/^(\d{1,5})(?:\.(\d{1,2}))?$/.exec(String(s).trim());
 if(!m)return null;return Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));
}
export function bidError({amount,current,base,team,player,custom=false}){
 if(!team)return 'Choose a franchise';
 const next=nextBid(current,base);
 if(!Number.isSafeInteger(amount)||amount<next)return 'Bid must be at least the next valid amount';
 if(custom?!(validLadder(amount)||(!current&&amount===base)):amount!==next)return custom?'Not a valid auction rung. Use the listed increments.':'Bid changed; try again';
 if(team.squad.length>=25)return 'Squad full';
 if(player.country!=='India'&&team.squad.filter(p=>p.overseas).length>=8)return 'Overseas limit reached';
 if(team.purse-amount<Math.max(0,19-team.squad.length)*30)return 'Insufficient purse after minimum squad reserve';
 return '';
}
