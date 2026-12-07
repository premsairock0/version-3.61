import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {io} from 'socket.io-client';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
test('fresh socket reconnects during play using saved tab token and preserves identity, team, purse and bid',async()=>{
 const port=4497,child=spawn(process.execPath,['backend/server.js'],{env:{...process.env,PORT:String(port),STATE_MODE:'memory'},stdio:'ignore'}),sockets=[];
 try{
 for(let i=0;i<50;i++){try{if((await fetch('http://localhost:'+port+'/api/health')).ok)break}catch{}await sleep(100)}
 const connect=()=>new Promise((resolve,reject)=>{const s=io('http://localhost:'+port,{forceNew:true,timeout:2000});sockets.push(s);s.once('connect',()=>resolve(s));s.once('connect_error',reject)});
 const call=async(s,event,data={})=>{await sleep(120);return new Promise((resolve,reject)=>s.timeout(3000).emit(event,data,(err,a)=>err?reject(err):resolve(a)))};
 const group=await Promise.all(Array.from({length:4},connect)),sessions=[await call(group[0],'create',{name:'Host',mode:'quick'})];
 for(let i=1;i<4;i++)sessions.push(await call(group[i],'join',{code:sessions[0].code,name:'User '+i}));
 for(let i=0;i<4;i++){assert.ok((await call(group[i],'select',{team:['SRH','RCB','CSK','MI'][i]})).ok);assert.ok((await call(group[i],'ready')).ok)}
 let state;group[1].on('state',s=>state=s);assert.ok((await call(group[0],'start')).ok);await sleep(100);
 assert.ok((await call(group[0],'bid',{round:state.round,amount:state.nextBid})).ok);await sleep(100);
 const round=state.round,amount=state.amount,purse=state.teams.SRH.purse;
 group[0].disconnect();const refreshed=await connect();const recovered=await call(refreshed,'join',{code:sessions[0].code,token:sessions[0].token});
 assert.ok(recovered.ok);assert.equal(recovered.id,sessions[0].id);assert.equal(recovered.state.members.find(m=>m.id===recovered.id).team,'SRH');assert.equal(recovered.state.round,round);assert.equal(recovered.state.amount,amount);assert.equal(recovered.state.teams.SRH.purse,purse);assert.equal(recovered.state.phase,'live');assert.equal(recovered.state.members.length,4);
 }finally{sockets.forEach(s=>s.disconnect());child.kill()}
});
