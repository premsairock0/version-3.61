import express from 'express';
import {createServer} from 'node:http';
import {Server} from 'socket.io';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Engine} from './engine.js';
import {createStore} from './store.js';
const players=JSON.parse(readFileSync(new URL('./data/players.json',import.meta.url)));
const app=express(),server=createServer(app);
const io=new Server(server,{cors:process.env.CLIENT_ORIGIN?{origin:process.env.CLIENT_ORIGIN}:undefined,maxHttpBufferSize:8192});
const store=createStore();
let queue=Promise.resolve(),pending=new Map(),kicks=[],failed=false;
const engine=new Engine(players,(code,state)=>pending.set(code,state),{dispatch:fn=>enqueue(fn).catch(()=>{})});
engine.restore(await store.load());
await store.save(engine.dump());
function enqueue(fn){
 const job=queue.then(async()=>{
  if(failed)throw Error('Storage unavailable; restart server to recover');
  pending=new Map();kicks=[];
  const result=fn();
  try{for(const r of engine.rooms.values())r.savedAt=Date.now();await store.save(engine.dump());}
  catch(e){failed=true;console.error('Persistence failed. Stopping auction server:',e.message);setTimeout(()=>process.exit(1),100);throw Error('Save failed; reconnect after backend restart');}
  for(const s of kicks){s.leave(s.data.roomCode);s.emit('state',null);}
  for(const [code,state] of pending){const room=engine.rooms.get(code);io.to(code).emit('state',state&&room?engine.snapshot(room):null);}
  return result;
 });
 queue=job.catch(()=>{});return job;
}
app.get('/api/health',(_,res)=>res.status(failed?503:200).json({ok:!failed,activeRooms:[...engine.rooms.values()].filter(r=>r.phase!=='finished').length,maxRooms:2,players:players.length,storage:store.mode}));
app.get('/api/players',(_,res)=>res.json(players.map(({date_of_birth,...p})=>p)));
const dist=fileURLToPath(new URL('../frontend/dist',import.meta.url));
if(existsSync(dist)){app.use(express.static(dist));app.get('/',(_,res)=>res.sendFile(dist+'/index.html'));}
io.on('connection',socket=>{
 let r,m,last=0;
 const bind=(event,fn)=>socket.on(event,async(data,ack)=>{if(typeof ack!=='function')return;try{if(Date.now()-last<100)throw Error('Slow down');last=Date.now();const payload=data&&typeof data==='object'?data:{};const result=await enqueue(()=>{if(!socket.connected)throw Error('Disconnected');const out=fn(payload);if(r&&engine.rooms.has(r.code))engine.emit(r);return out;});ack({ok:true,...result});}catch(e){ack({ok:false,error:e.message});}});
 const attach=pair=>{({r,m}=pair);socket.data.memberId=m.id;socket.data.roomCode=r.code;socket.join(r.code);return {code:r.code,token:m.token,id:m.id,state:engine.snapshot(r)};};
 bind('create',d=>{if(r)throw Error('Already in a room');return attach(engine.create(d.name,d.mode));});
 bind('join',d=>{if(r)throw Error('Already in a room');return attach(engine.join(d.code,d.name,d.token));});
 const action=(event,fn)=>bind(event,d=>{if(!r||engine.rooms.get(r.code)!==r||!r.members.includes(m))throw Error('Join a room first');return fn(d);});
 action('select',d=>engine.select(r,m,d.team));action('ready',()=>engine.ready(r,m));action('start',()=>engine.start(r,m));action('bid',d=>engine.bid(r,m,d.round,d.amount));action('customBid',d=>engine.bid(r,m,d.round,d.amount,true,d.expectedAmount));action('pause',()=>engine.pause(r,m));action('resume',()=>engine.resume(r,m));action('next',()=>engine.advance(r,m));action('nominate',d=>engine.nominate(r,m,d.id));action('accelerated',()=>engine.accelerated(r,m));action('transfer',d=>engine.transfer(r,m,d.id));action('remove',d=>{engine.remove(r,m,d.id);for(const s of io.sockets.sockets.values())if(s.data.memberId===d.id){kicks.push(s);}});action('end',()=>engine.end(r,m));action('close',()=>engine.close(r,m));
 socket.on('disconnect',()=>{enqueue(()=>{if(r&&engine.rooms.get(r.code)===r&&r.members.includes(m))engine.disconnect(r,m);}).catch(()=>{});});
});
server.listen(process.env.PORT||4000,'0.0.0.0',()=>console.log('Auction server listening on '+(process.env.PORT||4000)+' ('+store.mode+')'));
