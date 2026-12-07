import {createStore} from './store.js';
const store=createStore();
const [command,code,confirm]=process.argv.slice(2);
const rooms=await store.load();
if(command==='list'){
 console.table(rooms.map(r=>({room:r.code,phase:r.phase,participants:r.members.length,lastActivity:new Date(r.lastActivity??r.savedAt??r.createdAt).toLocaleString()})));
}else if(command==='close'&&code&&confirm==='--confirm'){
 const found=rooms.find(r=>r.code===code.toUpperCase());
 if(!found){console.error('Room not found');process.exitCode=1;}else{await store.save(rooms.filter(r=>r!==found));console.log('Closed '+found.code+'; room and saved history deleted.');}
}else {console.error('Stop backend first. Use npm run rooms:list or npm run rooms:close -- CODE --confirm');process.exitCode=1;}
