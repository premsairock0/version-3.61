// Per-tab storage keeps the four test participants independent, even in one browser.
export function readSession(storage){try{const value=JSON.parse(storage.getItem('auction'));return typeof value?.code==='string'&&typeof value?.token==='string'&&value.token?value:null;}catch{return null;}}
export function writeSession(storage,session){try{storage.setItem('auction',JSON.stringify(session));}catch{}}
export function clearSession(storage){try{storage.removeItem('auction');}catch{}}
export function terminalRecoveryError(message){return ['Session expired','Room not found'].includes(message);}
