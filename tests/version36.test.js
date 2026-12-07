import test from 'node:test';
import assert from 'node:assert/strict';
import {Engine} from '../backend/engine.js';
import {makeTeams} from '../backend/data/teams.js';
import {bidError} from '../frontend/src/rules.js';
import {groupLots,playerKey,placePlayer,normalizeXI,emptyXI,squadRole,lineupStatus,setTitle} from '../frontend/src/squad36.js';
import {readSession,writeSession,clearSession,terminalRecoveryError} from '../frontend/src/session36.js';
import {readFileSync} from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
const players=JSON.parse(readFileSync(new URL('../backend/data/players.json',import.meta.url)));
test('franchise card toggles readiness both ways and selected teams stay locked',()=>{
 const e=new Engine(players),{r,m}=e.create('A','quick'),b=e.join(r.code,'B').m;
 e.select(r,m,'SRH');assert.equal(m.ready,false);
 e.select(r,m,'SRH');assert.equal(m.ready,true);
 e.select(r,m,'SRH');assert.equal(m.ready,false);
 e.select(r,m,'SRH');assert.equal(m.ready,true);
 assert.throws(()=>e.select(r,b,'SRH'),/Team unavailable/);
 e.select(r,m,'MI');assert.equal(m.ready,false);e.select(r,b,'SRH');assert.equal(b.team,'SRH');
});
test('full remaining auction order is grouped, ordered, private-field free and excludes active lot',()=>{
 const e=new Engine(players),{r}=e.create('A','full');r.index=0;r.phase='live';
 const state=e.snapshot(r);assert.equal(state.auctionOrder.length,players.length-1);
 assert.equal(state.nextLots.length,16);
 const groups=groupLots(state.auctionOrder);
 assert.deepEqual(groups.flatMap(g=>g.players).map(p=>p.id),players.slice(1).map(p=>p.id));
 assert.equal(setTitle('AL1','ALL-ROUNDER'),'All-rounders');assert.ok(!('date_of_birth' in state.auctionOrder[0]));
});
test('quick amounts obey minimum, valid ladder, purse and overseas restrictions',()=>{
 const team=makeTeams().SRH,player=players[0],common={team,player,current:200,base:200,custom:true};
 assert.ok(bidError({...common,amount:100}));
 assert.equal(bidError({...common,amount:500}),'');
 assert.equal(bidError({...common,amount:1000}),'');
 assert.ok(bidError({...common,amount:1025}));
 assert.ok(bidError({...common,amount:500,team:{...team,purse:450}}));
});
test('roles cover every retained player; new player role uses auction data',()=>{
 for(const t of Object.values(makeTeams()))for(const p of t.squad)assert.notEqual(squadRole(p),'Unclassified',p.name);
 assert.equal(squadRole({name:'New',role:'BOWLER',bowling_style:'Right arm Leg break'}),'Spinner');
 assert.equal(squadRole({name:'New',role:'BOWLER',bowling_style:'Right arm Medium Fast'}),'Pacer');
});
test('XI swaps, replaces, de-duplicates, and enforces overseas plus impact eligibility',()=>{
 const squad=makeTeams().SRH.squad, a=playerKey(squad[0]),b=playerKey(squad[1]),c=playerKey(squad[2]);
 let slots=placePlayer(emptyXI(),0,a);slots=placePlayer(slots,1,b);slots=placePlayer(slots,1,a);assert.equal(slots[0],b);assert.equal(slots[1],a);
 slots=placePlayer(slots,0,c);assert.equal(slots[0],c);assert.ok(!slots.includes(b));assert.equal(normalizeXI([a,a,'missing'],squad)[1],'');
 const domestic=squad.filter(p=>!p.overseas),foreign=squad.filter(p=>p.overseas);
 slots=[...domestic.slice(0,7),...foreign.slice(0,4),foreign[4]].map(playerKey);
 assert.ok(lineupStatus(slots,squad).errors.some(e=>e.includes('impact player requires')));
 slots[11]=playerKey(domestic[7]);assert.ok(!lineupStatus(slots,squad).errors.some(e=>e.includes('impact player requires')));
});
test('session storage survives reload and distinguishes expired sessions from transient errors',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const session={code:'ABC123',token:'example-private-token'};writeSession(storage,session);assert.deepEqual(readSession(storage),session);
 assert.equal(terminalRecoveryError('Room not found'),true);assert.equal(terminalRecoveryError('Server did not respond'),false);clearSession(storage);assert.equal(readSession(storage),null);
});
test('new views render grouped order, break logos, single franchise roster and franchise themed bid',async()=>{
 const vite=await createServer({root:'frontend',server:{middlewareMode:true,watch:null,hmr:false},appType:'custom',configFile:false});
 try{
 const {AuctionOrder,Break36,Squad36}=await vite.ssrLoadModule('/src/Views36.jsx');
 const {PlayerStage}=await vite.ssrLoadModule('/src/main.jsx');
 const teams=makeTeams(),e=new Engine(players),{r}=e.create('A','quick');r.index=0;r.phase='live';
 const state=e.snapshot(r),mark=({id})=>React.createElement('span',null,id);
 const html=renderToStaticMarkup(React.createElement(AuctionOrder,{lots:state.auctionOrder}));assert.match(html,/All-rounders/);assert.match(html,/BASE PRICE/);
 const breakHtml=renderToStaticMarkup(React.createElement(Break36,{state:{...state,phase:'break',nextSet:'AL1',completedSet:'BA1',deadline:1},seconds:39,TeamMark:mark}));assert.match(breakHtml,/39/);assert.match(breakHtml,/Ben Stokes/);
 const squadHtml=renderToStaticMarkup(React.createElement(Squad36,{team:teams.SRH,phase:'live',room:'TEST',member:'a',TeamMark:mark,color:'#e75b16',name:'Sunrisers Hyderabad'}));
 assert.match(squadHtml,/Best probable XI/);assert.match(squadHtml,/Wicketkeepers/);assert.match(squadHtml,/Pat Cummins/);assert.doesNotMatch(squadHtml,/Virat Kohli/);
 const arena=renderToStaticMarkup(React.createElement(PlayerStage,{state,seconds:12,team:teams.SRH,online:true,act:()=>{}}));assert.match(arena,/--bid-color:#e75b16/);
 }finally{await vite.close()}
});
