import React,{useEffect,useRef} from 'react';
import './SpecularButton.css';

// Button with a specular edge-light + soft glow that follows the cursor.
export default function SpecularButton({
 children,variant='solid',size='lg',radius=14,
 lineColor,baseColor,textColor,
 intensity=1,idleIntensity=.3,proximity=250,
 shineSize=10,shineFade=34,thickness=1,glow=1,followMouse=true,
 type='button',disabled=false,className='',style,onClick,...rest
}){
 const ref=useRef(null);

 useEffect(()=>{
  const el=ref.current;
  if(!el)return;
  const reset=()=>{el.style.setProperty('--sb-x','50%');el.style.setProperty('--sb-y','0px');el.style.setProperty('--sb-i',String(idleIntensity))};
  reset();
  if(!followMouse||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;

  let raf=0,ev=null;
  const update=()=>{
   raf=0;
   const r=el.getBoundingClientRect();
   const dx=Math.max(r.left-ev.clientX,0,ev.clientX-r.right);
   const dy=Math.max(r.top-ev.clientY,0,ev.clientY-r.bottom);
   const near=Math.max(0,1-Math.hypot(dx,dy)/proximity);
   el.style.setProperty('--sb-x',(ev.clientX-r.left)+'px');
   el.style.setProperty('--sb-y',(ev.clientY-r.top)+'px');
   el.style.setProperty('--sb-i',String(Math.min(1,idleIntensity+(1-idleIntensity)*near)*intensity));
  };
  const onMove=e=>{if(e.pointerType==='touch')return;ev=e;if(!raf)raf=requestAnimationFrame(update)};
  window.addEventListener('pointermove',onMove,{passive:true});
  document.documentElement.addEventListener('pointerleave',reset);
  return()=>{
   cancelAnimationFrame(raf);
   window.removeEventListener('pointermove',onMove);
   document.documentElement.removeEventListener('pointerleave',reset);
  };
 },[followMouse,proximity,idleIntensity,intensity]);

 const vars={
  '--sb-radius':radius+'px','--sb-thick':thickness+'px','--sb-glow':glow,
  '--sb-core':shineSize*2+'px','--sb-fade':shineFade*2+'px',
  ...(lineColor&&{'--sb-line':lineColor}),
  ...(baseColor&&{'--sb-base':baseColor}),
  ...(textColor&&{'--sb-text':textColor}),
  ...style
 };

 return(
  <button
   ref={ref} type={type} disabled={disabled} onClick={onClick}
   className={`specular-button specular-button--${size} specular-button--${variant} ${className}`.trim()}
   style={vars} {...rest}
  >
   <span className="specular-button__sheen" aria-hidden="true"/>
   <span className="specular-button__edge" aria-hidden="true"/>
   <span className="specular-button__label">{children}</span>
  </button>
 );
}