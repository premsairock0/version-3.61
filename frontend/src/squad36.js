// Game roster role labels for the preloaded retained squads. Purchased players use their dataset role.
const roleGroups={
 'Batter':'Aniket Verma|Smaran Ravichandran|Devdutt Padikkal|Rajat Patidar|Tim David|Virat Kohli|Ayush Mhatre|Dewald Brevis|Ruturaj Gaikwad|Sarfaraz Khan|Rohit Sharma|Suryakumar Yadav|Tilak Varma',
 'Wicketkeeper':'Heinrich Klaasen|Ishan Kishan|Salil Arora|Jitesh Sharma|Jordan Cox|Phil Salt|Kartik Sharma|Sanju Samson|Urvil Patel|Quinton de Kock|Ryan Rickelton',
 'All-rounder':'Abhishek Sharma|Harsh Dubey|Nitish Kumar Reddy|Kanishk Chouhan|Krunal Pandya|Romario Shepherd|Venkatesh Iyer|Jack Edwards|Jamie Overton|Liam Livingstone|Ramakrishna Ghosh|Shivam Dube|Corbin Bosch|Mitchell Santner|Naman Dhir|Raj Angad Bawa|Shardul Thakur|Sherfane Rutherford|Will Jacks',
 'Pacer':'Brydon Carse|Eshan Malinga|Khaleel Ahmed|Nathan Ellis|Pat Cummins|Praful Hinge|Sakib Hussain|T. Natarajan|Abhinandan Singh|Bhuvneshwar Kumar|Jacob Duffy|Josh Hazlewood|Nuwan Thushara|Rasikh Dar|Yash Dayal|Anshul Kamboj|Gurjapneet Singh|Mukesh Choudhary|Arshdeep Singh|Ashwani Kumar|Jasprit Bumrah',
 'Spinner':'Akeal Hosein|Krains Fuletra|Shivang Kumar|Suyash Sharma|Vicky Ostwal|Noor Ahmad|Rahul Chahar|Shreyas Gopal|Raghu Sharma'
};
const roleByName=Object.fromEntries(Object.entries(roleGroups).flatMap(([r,n])=>n.split('|').map(n=>[n,r])));
export function squadRole(p){
 if(p.role){const r=p.role.toUpperCase();if(r==='BATTER')return 'Batter';if(r==='WICKETKEEPER')return 'Wicketkeeper';if(r==='ALL-ROUNDER')return 'All-rounder';if(r==='BOWLER'){const b=p.bowling_style||'';return /spin|break|orthodox|chinaman/i.test(b)?'Spinner':/fast|medium|pace/i.test(b)?'Pacer':'Bowler';}}
 return roleByName[p.name]||'Unclassified';
}
export const groupLabels={'Batter':'Batters','Wicketkeeper':'Wicketkeepers','All-rounder':'All-rounders','Pacer':'Pacers','Spinner':'Spinners','Bowler':'Bowlers (style not recorded)','Unclassified':'Other players'};
export const playerKey=p=>p.id!=null?'id:'+p.id:'name:'+p.name;
export const emptyXI=()=>Array(12).fill('');
export function normalizeXI(slots,squad){const allowed=new Set(squad.map(playerKey)),seen=new Set();return emptyXI().map((_,i)=>{const k=slots?.[i];if(!allowed.has(k)||seen.has(k))return '';seen.add(k);return k;});}
export function placePlayer(slots,index,key){
 if(!Number.isInteger(index)||index<0||index>=12)return slots;
 const next=slots.slice(),from=next.indexOf(key);if(key&&from>=0&&from!==index)next[from]=next[index];next[index]=key;return next;
}
export function lineupStatus(slots,squad){
 const byKey=new Map(squad.map(p=>[playerKey(p),p])),xi=slots.slice(0,11).map(k=>byKey.get(k)).filter(Boolean),impact=byKey.get(slots[11]);
 const overseas=xi.filter(p=>p.overseas).length,errors=[];
 if(xi.length!==11)errors.push('Choose all 11 starters.');
 if(overseas>4)errors.push('Maximum four overseas starters.');
 if(!xi.some(p=>squadRole(p)==='Wicketkeeper'))errors.push('Choose a wicketkeeper.');
 if(!impact)errors.push('Choose an impact player.');
 if(impact?.overseas&&overseas>=4)errors.push('An overseas impact player requires fewer than four overseas starters.');
 return {overseas,errors,starters:xi.length};
}
export function groupLots(lots){const groups=[];for(const p of lots){let group=groups.find(g=>g.set===p.set);if(!group){group={set:p.set,role:p.role,players:[]};groups.push(group);}group.players.push(p);}return groups;}
export function setTitle(set,role){const code=String(set||'').replace(/^U/,'');return (/^FA/.test(code)?'Fast bowlers':/^SP/.test(code)?'Spinners':/^BA/.test(code)?'Batters':/^AL/.test(code)?'All-rounders':/^WK/.test(code)?'Wicketkeepers':groupLabels[role]||role||'Players')+(String(set).startsWith('U')?' · Uncapped':'');}
