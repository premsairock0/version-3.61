import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';
import {readFileSync,existsSync} from 'node:fs';
import {makeTeams} from '../backend/data/teams.js';
test('arena markup renders opening, bid, sold, unsold and 10-seat preview',async()=>{
 const vite=await createServer({root:'frontend',server:{middlewareMode:true,watch:null},appType:'custom',configFile:false});
 try {
  const {PlayerStage,Preview}=await vite.ssrLoadModule('/src/main.jsx');
  const player=JSON.parse(readFileSync(new URL('../backend/data/players.json',import.meta.url)))[0];
  const teams=makeTeams();
  const base={code:'test',phase:'live',round:1,index:0,total:12,player,teams,amount:0,leader:null,history:[],nextBid:200,nextLots:[]};
  const render=s=>renderToStaticMarkup(React.createElement(PlayerStage,{state:{...base,...s},seconds:12,team:teams.SRH,online:true,host:false,act:()=>{},onSquad:()=>{}}));
  let html=render({});
  assert.match(html,/grand-ribbon two/);assert.match(html,/5\/8/);assert.match(html,/Overseas · 3 left/);assert.match(html,/Upcoming/);assert.equal((html.match(/class="arena-seat /g)||[]).length,4);assert.doesNotMatch(html,/class="logo-paddle"/);
  html=render({amount:200,leader:'RCB',nextBid:220});
  assert.match(html,/grand-ribbon three/);assert.equal((html.match(/class="logo-paddle"/g)||[]).length,1);
  assert.match(render({phase:'result',amount:200,leader:'SRH'}),/SOLD TO SRH/);
  assert.match(render({phase:'result'}),/result-stamp unsold/);
  html=renderToStaticMarkup(React.createElement(Preview));
  assert.equal((html.match(/class="arena-seat /g)||[]).length,10);
  assert.match(html,/DESIGN PREVIEW/);assert.match(html,/Test voice/);
  for(const id of ['SRH','RCB','CSK','MI','KKR','RR','PBKS','DC','GT','LSG']){
   assert.ok(existsSync(new URL('../frontend/public/arena/tables/'+id+'.webp',import.meta.url)),id+' table asset exists');
   assert.ok(html.includes('/arena/tables/'+id+'.webp'),id+' renders its artwork');
  }
 }finally{await vite.close()}
});
