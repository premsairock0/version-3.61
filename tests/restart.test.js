import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {io} from 'socket.io-client';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
test('actual server process restart preserves session, bid and paused timer',async()=>{
 const port=4501, dir=await mkdtemp(join(tmpdir(),'ipl-restart-'));let child;const clients=[];
 async function start(){child=spawn(process.execPath,['backend/server.js'],{env:{...process.env,PORT:String(port),STATE_MODE:'local',STATE_FILE:join(dir,'state.json')},stdio:'ignore'});for(let i=0;i<50;i++){try{if((await fetch('http://localhost:'+port+'/api/health')).ok)return;}catch{}await wait(100);}throw Error('Server startup timeout');}
 async function stop(){if(child&&child.exitCode===null&&child.signalCode===null){await new Promise(resolve=>{child.once('exit',resolve);child.kill('SIGKILL');});}clients.splice(0).forEach(s=>s.disconnect());}
 async function connect(){return new Promise((resolve,reject)=>{const s=io('http://localhost:'+port,{forceNew:true,reconnection:false,timeout:3000});clients.push(s);s.once('connect',()=>resolve(s));s.once('connect_error',reject);});}
 async function call(s,event,data={}){await wait(110);return new Promise((resolve,reject)=>s.timeout(3000).emit(event,data,(err,a)=>err?reject(err):resolve(a)));}
 try{await start();const group=await Promise.all(Array.from({length:4},connect));const sessions=[await call(group[0],'create',{name:'Host',mode:'quick'})];for(let i=1;i<4;i++)sessions.push(await call(group[i],'join',{name:'User '+i,code:sessions[0].code}));assert.ok(sessions.every(s=>s.ok));for(let i=0;i<4;i++){assert.ok((await call(group[i],'select',{team:['SRH','RCB','CSK','MI'][i]})).ok);assert.ok((await call(group[i],'ready')).ok);}let state;group[0].on('state',s=>state=s);assert.ok((await call(group[0],'start')).ok);assert.ok((await call(group[0],'bid',{round:state.round,amount:state.nextBid})).ok);const price=state.amount;assert.ok(price>0);await stop();await start();const reopened=await Promise.all(Array.from({length:4},connect));for(let i=0;i<4;i++){const a=await call(reopened[i],'join',{code:sessions[i].code,token:sessions[i].token});assert.ok(a.ok);assert.equal(a.id,sessions[i].id);assert.equal(a.state.phase,'paused');assert.equal(a.state.amount,price);assert.equal(a.state.leader,'SRH');}reopened[0].on('state',s=>state=s);assert.ok((await call(reopened[0],'resume')).ok);assert.equal(state.phase,'live');assert.equal(state.amount,price);}finally{await stop();await rm(dir,{recursive:true,force:true});}
});
