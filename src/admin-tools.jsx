import React,{useState,useEffect,useRef} from 'react';
import {Check,GripVertical,Save,X} from './admin-icons';
import {units} from './italy';

export function CropPhoto({source,startRatio,onReady,onCancel}){
 const dialog=useRef(),canvas=useRef(),drag=useRef();
 const [ratio,setRatio]=useState(startRatio),[zoom,setZoom]=useState(1);
 const [pos,move]=useState({x:50,y:50}),[working,lock]=useState(false),[error,warn]=useState('');
 const {width:w,height:h}=source;
 const sw=Math.min(w,h*ratio)/zoom,sh=sw/ratio;
 useEffect(()=>{const el=dialog.current;el.showModal();return()=>el.close()},[]);
 useEffect(()=>{
  const c=canvas.current;
  c.width=Math.min(Math.round(sw),1920);
  c.height=Math.round(c.width/ratio);
  c.getContext('2d').drawImage(source,(w-sw)*pos.x/100,(h-sh)*pos.y/100,sw,sh,0,0,c.width,c.height);
 },[source,ratio,zoom,pos]);
 function crop(){
  lock(true);
  canvas.current.toBlob(blob=>{
   if(!blob||blob.size>6291456){lock(false);warn('ფოტოს დამუშავება ვერ მოხერხდა. სცადე სხვა ზომა.');return}
   onReady(new File([blob],'photo.webp',{type:blob.type}));
  },'image/webp',.92);
 }
 return <dialog className="cropPhoto" ref={dialog} aria-label="ფოტოს მოჭრა" onCancel={e=>{e.preventDefault();e.stopPropagation();if(!working)onCancel()}}>
 <div className="row"><h3>ფოტოს მოჭრა</h3><button type="button" aria-label="დახურვა" onClick={onCancel} disabled={working}><X size={20}/></button></div>
 <div className="cropStage"><canvas ref={canvas}
 onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,pos}}}
 onPointerMove={e=>{
  const d=drag.current;if(!d||!e.currentTarget.hasPointerCapture(e.pointerId))return;
  const limit=v=>Math.max(0,Math.min(100,v));
  move({x:w-sw>.01?limit(d.pos.x-(e.clientX-d.x)*100*sw/e.currentTarget.clientWidth/(w-sw)):50,
        y:h-sh>.01?limit(d.pos.y-(e.clientY-d.y)*100*sh/e.currentTarget.clientHeight/(h-sh)):50});
 }} onLostPointerCapture={()=>drag.current=null}/></div>
 <div className="ratios">{[['1:1',1],['4:3',4/3],['16:9',16/9],['3:1',3],['3:4',.75]].map(([label,n])=><button type="button" key={label} aria-pressed={ratio===n} onClick={()=>setRatio(n)}>{label}</button>)}</div>
 <label>მასშტაბი<input type="range" min="1" max="3" step=".01" value={zoom} onChange={e=>setZoom(+e.target.value)}/></label>
 {['x','y'].map(key=><label key={key}>{key==='x'?'ჰორიზონტალურად':'ვერტიკალურად'}<input type="range" disabled={key==='x'?w-sw<.01:h-sh<.01} value={pos[key]} onChange={e=>move({...pos,[key]:+e.target.value})}/></label>)}
 {error&&<div role="alert">{error}</div>}
 <div className="row"><button type="button" disabled={working} onClick={onCancel}>გაუქმება</button><button type="button" className="btn" disabled={working} onClick={crop}>მოჭრა და ატვირთვა</button></div>
 </dialog>
}

export function SortGrip({move,disabled}){
 const drag=useRef(null);
 function clear(){
  const state=drag.current;
  if(!state)return;
  cancelAnimationFrame(state.frame);
  state.row.classList.remove('moving');state.target?.classList.remove('dropTarget');
  drag.current=null;
 }
 useEffect(()=>clear,[]);
 function track(){
  const state=drag.current;if(!state)return;
  const {x,y}=state;
  if(y<75||y>innerHeight-65)window.scrollBy({top:y<75?-12:12,behavior:'instant'});
  const target=document.elementFromPoint(x,y)?.closest('[data-row]');
  if(target!==state.target){
   state.target?.classList.remove('dropTarget');state.target=target;
   if(target!==state.row)target?.classList.add('dropTarget');
  }
  state.frame=requestAnimationFrame(track);
 }
 return <button className="sortGrip" type="button" disabled={disabled} aria-label="გადათრევით გადატანა" title="გადათრიე ან გამოიყენე ↑ ↓"
 onKeyDown={e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(e.key==='ArrowUp'?-1:1)}}}
 onPointerDown={e=>{
  if(!e.isPrimary||e.button)return;
  const row=e.currentTarget.closest('[data-row]');
  e.currentTarget.setPointerCapture(e.pointerId);
  drag.current={row,x:e.clientX,y:e.clientY};
  row.classList.add('moving');track();
 }}
 onPointerMove={e=>{if(drag.current){drag.current.x=e.clientX;drag.current.y=e.clientY}}}
 onLostPointerCapture={clear} onPointerCancel={clear}
 onPointerUp={e=>{
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-row]');
  const delta=target&&drag.current?+target.dataset.row-Number(drag.current.row.dataset.row):0;
  clear();if(delta)move(delta);
 }}><GripVertical size={20}/></button>
}

export function PriceGrid({rows,save,busy,close}){
 const [draft,write]=useState({}),[error,warn]=useState('');
 const changes=rows.filter(x=>Object.hasOwn(draft,x.id)&&draft[x.id].trim()!==x.price);
 useEffect(()=>{
  if(!changes.length)return;
  const leave=e=>{e.preventDefault();e.returnValue=''};
  window.addEventListener('beforeunload',leave);return()=>window.removeEventListener('beforeunload',leave);
 },[changes.length]);
 const dialog=useRef();
 useEffect(()=>{const el=dialog.current;el.showModal();return()=>el.close()},[]);
 function dismiss(){if(!busy&&(!changes.length||confirm('დახურო შენახვის გარეშე?')))close()}
 return <dialog ref={dialog} className="prices" aria-label="ფასების ცხრილი" onCancel={e=>{e.preventDefault();dismiss()}}>
 <h2>ფასების ცხრილი</h2>
 <form className="priceGrid" onSubmit={async e=>{
  e.preventDefault();if(!changes.length||busy)return;
  try{await save(Object.fromEntries(changes.map(x=>[x.id,draft[x.id].trim()])))}catch(err){warn(err.message)}
 }}>
 <p className="help">მიუთითე ფასი ვალუტით, მაგალითად 90 €. ცარიელი ველი ნიშნავს „შეთანხმებით“.</p>
 <table><thead><tr><th>ტური</th><th>ფასი</th></tr></thead><tbody>
 {rows.map(x=><tr key={x.id} className={changes.includes(x)?'changed':''}><td>{x.title}<small>{units[x.unit]} · {x.visible?'ხილული':'დამალული'}</small></td><td>
 <input aria-label={'ფასი · '+x.title} disabled={busy} maxLength={55} placeholder="შეთანხმებით" value={draft[x.id]??x.price} onChange={e=>write({...draft,[x.id]:e.target.value})}/></td></tr>)}
 </tbody></table>
 <div className="priceActions">{error&&<span role="alert">{error}</span>}
 <button type="button" disabled={busy} onClick={dismiss}>დახურვა</button>
 <button className="btn" disabled={!changes.length||busy}><Save size={17}/>შენახვა ({changes.length})</button></div>
 </form></dialog>
}
export function Notice({text,error,dismiss}){
 useEffect(()=>{if(!error){const timer=setTimeout(dismiss,4200);return()=>clearTimeout(timer)}},[text,error]);
 return <div className={'adminNotice'+(error?' failure':'')} role={error?'alert':'status'}>{!error&&<Check size={19}/>}{text}<button aria-label="დახურვა" onClick={dismiss}><X size={17}/></button></div>
}
