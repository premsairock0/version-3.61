import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
export function createStore(env=process.env){
 const mode=env.STATE_MODE||'local';
 if(mode==='memory')return {mode,load:async()=>[],save:async()=>{}};
 if(mode==='local'){const file=resolve(env.STATE_FILE||'runtime/rooms.json');return {mode,async load(){try{return JSON.parse(await readFile(file,'utf8'));}catch(e){if(e.code==='ENOENT')return [];throw e;}},async save(rows){await mkdir(dirname(file),{recursive:true});await writeFile(file+'.tmp',JSON.stringify(rows),{mode:0o600});await rename(file+'.tmp',file);}};}
 if(mode!=='supabase')throw Error('Invalid STATE_MODE');
 const url=env.SUPABASE_URL?.replace(/\/$/,'');const key=env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)throw Error('Supabase URL and server-only service role key required');
 const endpoint=url+'/rest/v1/auction_state';
 const headers={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'};
 async function request(path,options={}){const response=await fetch(endpoint+path,{...options,headers:{...headers,...options.headers},signal:AbortSignal.timeout(10000)});if(!response.ok)throw Error('Supabase database request failed: '+response.status);return response;}
 return {mode,async load(){const response=await request('?id=eq.main&select=rooms');return (await response.json())[0]?.rooms??[];},async save(rows){await request('?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:'main',rooms:rows,updated_at:new Date().toISOString()})});}};
}
