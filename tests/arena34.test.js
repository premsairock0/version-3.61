import test from 'node:test';
import assert from 'node:assert/strict';
import {arenaSeats,upcomingLots} from '../frontend/src/arenaLayout.js';
import {Engine} from '../backend/engine.js';
const players=Array.from({length:20},(_,i)=>({id:i+1,full_name:'Player '+(i+1),specialism:'BATTER',country:'India',auction_set:i<4?'BA1':'BA2',reserve_price_lakh:30,date_of_birth:'private'}));
test('2–10 franchise positions are unique, balanced and within arena',()=>{
 for(let n=2;n<=10;n++){
  const ids=Array.from({length:n},(_,i)=>'T'+i),seats=arenaSeats(ids);
  assert.equal(seats.length,n);assert.equal(new Set(seats.map(s=>s.x+','+s.y)).size,n);
  for(const s of seats){assert.ok(s.y>=30&&s.y<=85);assert.ok(s.side==='left'?s.x<25:s.x>75)}
  assert.equal(seats.filter(s=>s.side==='left').length,Math.ceil(n/2));
 }
});
test('upcoming preview starts after current lot, is ordered, bounded and excludes private data',()=>{
 const list=upcomingLots(players,1);
 assert.equal(list.length,16);assert.equal(list[0].id,3);assert.equal(list.at(-1).id,18);
 assert.ok(!('date_of_birth' in list[0]));assert.deepEqual(upcomingLots(players,19),[]);
 const e=new Engine(players);const {r}=e.create('Host','full');r.phase='live';r.index=1;
 assert.deepEqual(e.snapshot(r).nextLots,list);assert.deepEqual(e.snapshot(r).upcoming,[]);
 r.phase='finished';assert.deepEqual(e.snapshot(r).nextLots,[]);
});
