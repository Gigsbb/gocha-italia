import {icon} from './view.js';

const months={
 ka:['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'],
 en:['January','February','March','April','May','June','July','August','September','October','November','December'],
 ru:['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],
 it:['Gennaio','Febbraio','Marzo','Aprile','Maggio','Giugno','Luglio','Agosto','Settembre','Ottobre','Novembre','Dicembre']
};
const weekdays={
 ka:['ორ','სამ','ოთხ','ხუთ','პარ','შაბ','კვი'],
 en:['Mo','Tu','We','Th','Fr','Sa','Su'],
 ru:['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],
 it:['Lu','Ma','Me','Gi','Ve','Sa','Do']
};
const clearLabel={ka:'გასუფთავება',en:'Clear',ru:'Очистить',it:'Cancella'};
const prevLabel={ka:'წინა თვე',en:'Previous month',ru:'Предыдущий месяц',it:'Mese precedente'};
const nextLabel={ka:'შემდეგი თვე',en:'Next month',ru:'Следующий месяц',it:'Mese successivo'};

const pad=n=>String(n).padStart(2,'0');
const iso=(y,m,d)=>`${y}-${pad(m+1)}-${pad(d)}`;
const parseIso=s=>{
 const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
 return m?{y:+m[1],m:+m[2]-1,d:+m[3]}:null;
};
const formatDisplay=s=>s?s.split('-').reverse().join('.'):'—';

let active=null;

export function closeCalendar(){
 if(!active)return;
 active.pop.remove();
 active.anchor.classList.remove('calOpen');
 active=null;
}

export function isCalendarOpen(){return !!active}
export function isInsideCalendar(node){return !!(active&&active.pop.contains(node))}

function positionPopover(pop,anchor,host){
 const rect=anchor.getBoundingClientRect();
 const inDialog=host!==document.body;
 const pw=pop.offsetWidth||304, ph=pop.offsetHeight||330;
 const vw=window.innerWidth, vh=window.innerHeight;
 let left=rect.left;
 if(left+pw>vw-12)left=Math.max(12,rect.right-pw);
 if(vw<=480)left=Math.max(12,(vw-pw)/2);
 const spaceBelow=vh-rect.bottom-12;
 const spaceAbove=rect.top-12;
 let top=spaceBelow>=ph||spaceBelow>=spaceAbove?rect.bottom+8:Math.max(12,rect.top-ph-8);
 if(top+ph>vh-12)top=Math.max(12,vh-ph-12);
 if(inDialog){
  const hRect=host.getBoundingClientRect();
  pop.style.left=Math.round(left-hRect.left+host.scrollLeft)+'px';
  pop.style.top=Math.round(top-hRect.top+host.scrollTop)+'px';
 }else{
  pop.style.left=Math.round(left)+'px';
  pop.style.top=Math.round(top)+'px';
 }
}

function render(){
 if(!active)return;
 const {pop,input,lang,viewYear,viewMonth}=active;
 const code=months[lang]?lang:'ka';
 const now=new Date();
 const todayStr=iso(now.getFullYear(),now.getMonth(),now.getDate());
 const minStr=input.min||todayStr;
 const minParsed=parseIso(minStr);
 const selected=input.value||'';
 const canPrev=!minParsed||viewYear>minParsed.y||(viewYear===minParsed.y&&viewMonth>minParsed.m);

 const firstDay=new Date(viewYear,viewMonth,1);
 const startOffset=(firstDay.getDay()+6)%7;
 const daysInMonth=new Date(viewYear,viewMonth+1,0).getDate();
 const prevMonthDays=new Date(viewYear,viewMonth,0).getDate();
 const totalCells=Math.ceil((startOffset+daysInMonth)/7)*7;

 const cells=[];
 for(let i=0;i<totalCells;i++){
  let y=viewYear,m=viewMonth,d,out=false;
  if(i<startOffset){
   out=true;
   d=prevMonthDays-startOffset+1+i;
   m=viewMonth-1;if(m<0){m=11;y--}
  }else if(i>=startOffset+daysInMonth){
   out=true;
   d=i-startOffset-daysInMonth+1;
   m=viewMonth+1;if(m>11){m=0;y++}
  }else{
   d=i-startOffset+1;
  }
  const val=iso(y,m,d);
  const disabled=val<minStr;
  const cls=['calCell'];
  if(out)cls.push('calOut');
  if(disabled)cls.push('calPast');
  if(val===todayStr)cls.push('calToday');
  if(val===selected)cls.push('calSelected');
  cells.push(`<button type="button" class="${cls.join(' ')}" data-cal-val="${val}"${disabled?' disabled':''}${val===selected?' aria-pressed="true"':''}>${d}</button>`);
 }

 pop.innerHTML=`
  <div class="calHead">
   <button type="button" class="calNav" data-cal-nav="-1" aria-label="${prevLabel[code]}"${canPrev?'':' disabled'}>${icon('ChevronLeft',16)}</button>
   <strong class="calTitle">${months[code][viewMonth]} ${viewYear}</strong>
   <button type="button" class="calNav" data-cal-nav="1" aria-label="${nextLabel[code]}">${icon('ChevronRight',16)}</button>
  </div>
  <div class="calWeek">${weekdays[code].map(w=>`<span>${w}</span>`).join('')}</div>
  <div class="calGrid">${cells.join('')}</div>
  <div class="calFoot">
   <button type="button" class="calClear" data-cal-clear>${clearLabel[code]}</button>
   <span class="calBadge">${formatDisplay(selected)}</span>
  </div>`;
}

export function openCalendar(input,lang){
 const anchor=input.closest('.dateControl,.when')||input;
 if(active&&active.input===input){closeCalendar();return}
 closeCalendar();
 const host=input.closest('dialog')||document.body;
 const now=new Date();
 const todayStr=iso(now.getFullYear(),now.getMonth(),now.getDate());
 const initial=parseIso(input.value)||parseIso(input.min)||parseIso(todayStr);
 const pop=document.createElement('div');
 pop.className='calPop'+(host!==document.body?' inDialog':'');
 pop.setAttribute('role','dialog');
 pop.setAttribute('aria-modal','false');
 host.append(pop);
 anchor.classList.add('calOpen');
 active={pop,input,anchor,host,lang,viewYear:initial.y,viewMonth:initial.m};
 render();
 positionPopover(pop,anchor,host);
 pop.addEventListener('click',ev=>{
  ev.stopPropagation();
  const nav=ev.target.closest('[data-cal-nav]');
  if(nav){
   if(nav.disabled)return;
   active.viewMonth+=Number(nav.dataset.calNav);
   if(active.viewMonth<0){active.viewMonth=11;active.viewYear--}
   else if(active.viewMonth>11){active.viewMonth=0;active.viewYear++}
   render();
   positionPopover(pop,anchor,host);
   return;
  }
  const cell=ev.target.closest('[data-cal-val]');
  if(cell&&!cell.disabled){
   input.value=cell.dataset.calVal;
   input.dispatchEvent(new Event('input',{bubbles:true}));
   input.dispatchEvent(new Event('change',{bubbles:true}));
   closeCalendar();
   return;
  }
  if(ev.target.closest('[data-cal-clear]')){
   input.value='';
   input.dispatchEvent(new Event('input',{bubbles:true}));
   input.dispatchEvent(new Event('change',{bubbles:true}));
   closeCalendar();
  }
 });
}

window.addEventListener('resize',()=>{if(active)positionPopover(active.pop,active.anchor,active.host)});
window.addEventListener('scroll',()=>{if(active&&active.host===document.body)positionPopover(active.pop,active.anchor,active.host)},true);
