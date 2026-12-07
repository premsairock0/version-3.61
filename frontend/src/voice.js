import {useEffect,useRef} from 'react';
import {auctionCue,createCueTracker} from './auctionCues.js';

// One audio controller per browser. Unlock on the user's audio button gesture.
let gavel;
export function unlockAuctionAudio(){
 if(!gavel){gavel=new Audio('/audio/gavel.wav');gavel.preload='auto';}
 // Muted play/pause primes media playback on browsers with autoplay restrictions.
 gavel.muted=true;
 const p=gavel.play();
 p?.then(()=>{gavel.pause();gavel.currentTime=0;gavel.muted=false;}).catch(()=>{gavel.muted=false;});
}
function speak(text){
 if(!('speechSynthesis' in window))return;
 const synth=window.speechSynthesis;
 synth.cancel();
 const u=new SpeechSynthesisUtterance(text);
 const voices=synth.getVoices();
 const english=voices.filter(v=>v.lang.toLowerCase().startsWith('en'));
 const preferred=english.filter(v=>v.lang.toLowerCase()==='en-in');
 const natural=v=>/natural|neural|google|online/i.test(v.name);
 const chosen=preferred.find(natural)||preferred[0]||english.find(v=>v.lang.toLowerCase()==='en-gb'&&natural(v))||english.find(natural)||english.find(v=>v.lang.toLowerCase()==='en-gb')||english[0];
 if(chosen)u.voice=chosen;
 u.lang=chosen?.lang||'en-IN';u.rate=1.15;u.pitch=.96;
 synth.speak(u);
}
function stopSound(){window.speechSynthesis?.cancel();if(gavel){gavel.pause();gavel.currentTime=0;}}
export function useAuctionVoice(state,seconds,enabled,teamName){
 const tracker=useRef(createCueTracker()), pending=useRef(null);
 useEffect(()=>{
  if(!enabled||!state?.player)return;
  if(state.phase==='paused'){clearTimeout(pending.current);stopSound();return;}
  const cue=auctionCue(tracker.current,state,seconds,teamName);
  if(!cue)return;
  clearTimeout(pending.current);
  window.speechSynthesis?.cancel();
  if(cue.kind==='sold'){
   // Match the gavel's contact frame at 435 ms.
   pending.current=setTimeout(()=>{
    if(!gavel)gavel=new Audio('/audio/gavel.wav');
    gavel.currentTime=0;gavel.muted=false;gavel.play()?.catch(()=>{});
    speak(cue.text);
   },435);
  }else speak(cue.text);
 },[state?.code,state?.round,state?.phase,state?.amount,seconds,enabled,teamName]);
 useEffect(()=>{
  if(!enabled){clearTimeout(pending.current);stopSound();}
  return()=>{clearTimeout(pending.current);stopSound();};
 },[enabled]);
}
