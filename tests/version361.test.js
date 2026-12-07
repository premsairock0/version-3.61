import test from 'node:test';
import assert from 'node:assert/strict';
import {auctionCue,createCueTracker} from '../frontend/src/auctionCues.js';
import {lotProgress} from '../frontend/src/arenaLayout.js';
import {Engine} from '../backend/engine.js';
import {readFileSync,existsSync,statSync,readdirSync} from 'node:fs';
const players=JSON.parse(readFileSync(new URL('../backend/data/players.json',import.meta.url)));
const lot=(amount,leader='SRH',round=1)=>({code:'X',round,phase:'live',amount,leader,player:{full_name:'Ben Stokes',reserve_price_lakh:30}});
test('first bid and milestones say player name; ordinary bids are brief; crossing multiple milestones once',()=>{
 const t=createCueTracker();
 assert.match(auctionCue(t,lot(0,null),15).text,/Ben Stokes/);
 for(const [n,named] of [[30,true],[35,false],[195,false],[200,true],[220,false],[480,false],[500,true],[525,false],[950,false],[1000,true],[1050,false],[1950,false],[2000,true],[2050,false]]){
   const cue=auctionCue(t,lot(n),15);
   assert.equal(cue.text.includes('Ben Stokes'),named,n+' lakh');
   assert.equal(auctionCue(t,lot(n),14),null);
 }
 assert.match(auctionCue(t,lot(30,'MI',2),15).text,/Ben Stokes/);
 const jump=createCueTracker();auctionCue(jump,lot(30),15);
 assert.match(auctionCue(jump,lot(1200),15).text,/Ben Stokes/);
 assert.doesNotMatch(auctionCue(jump,lot(1250),15).text,/Ben Stokes/);
});
test('rejoin with bid history does not repeat a stale name, and final call timings remain stable',()=>{
 const t=createCueTracker(),s={...lot(220,'CSK'),history:[{amount:220},{amount:200}]};
 assert.doesNotMatch(auctionCue(t,s,13).text,/Ben Stokes/);
 assert.equal(auctionCue(t,s,6).text,'Going once.');
 assert.equal(auctionCue(t,s,3).text,'Going twice.');
 assert.equal(auctionCue(t,{...s,phase:'result'},6).kind,'sold');
});
test('player count and lot count are distinct across quick/full/accelerated pools',()=>{
 const e=new Engine(players),{r}=e.create('host','quick');r.index=7;r.phase='live';
 const s=e.snapshot(r);assert.equal(s.total,12);assert.equal(s.index+1,8);assert.equal(s.lotNumber,2);assert.equal(s.lotTotal,2);
 assert.deepEqual(lotProgress(players,0),{lotNumber:1,lotTotal:39});
 assert.deepEqual(lotProgress(players,players.length-1),{lotNumber:39,lotTotal:39});
 assert.deepEqual(lotProgress([players[0],players[8],players[10]],2),{lotNumber:2,lotTotal:2});
});
test('all seven supplied crops resolve and landing assets are under 1.1 MB',()=>{
 const root=new URL('../frontend/public/',import.meta.url),map=JSON.parse(readFileSync(new URL('../frontend/src/playerImages.json',import.meta.url)));
 for(const id of [1,2,4,5,6,8,11])assert.ok(existsSync(new URL(map[id].path.slice(1),root)));
 const sum=['paddles/','player/'].flatMap(d=>readdirSync(new URL(d,root)).map(f=>statSync(new URL(d+f,root)).size)).reduce((a,b)=>a+b,0);
 assert.ok(sum<1100000,String(sum));
});
