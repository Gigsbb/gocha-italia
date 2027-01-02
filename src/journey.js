const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const arches=(x,y,n,d=15)=>rep(n,i=>`M${x+i*d} ${y}v-11q5-11 10 0v11z`)
const rome='M24 143V61L99 35V75L173 91V143 M24 90L99 72 M24 117L99 105L173 116 M99 75V143 '+rep(5,i=>arches(28+i*14,84-i*4,1)+arches(28+i*14,112-i*2.5,1)+arches(28+i*14,139,1))+rep(5,i=>arches(103+i*14,102+i*2,1)+arches(103+i*14,139,1))
const bridge='M8 142V110L80 78H120L192 110V142L140 142Q100 90 60 142Z M8 129L80 99H120L192 129M83 99V68L100 58L117 68V99 M8 109L80 77M18 104V57H48V89 M135 84V59H166V99 M142 59V46Q151 16 160 46V59 '+arches(95,96,1)+arches(21,80,2)+arches(139,82,2)+rep(4,i=>arches(19+i*15,121-i*6,1)+arches(125+i*15,103+i*6,1))
const dome='M23 143V62H48V143M20 62L35 49L51 62M56 143V86H149V143M53 86Q63 47 99 29Q139 42 151 86ZM75 86Q80 50 99 29Q123 54 130 86M99 29V86M94 30V19L100 12L106 19V30M99 12V5M56 111H149M149 112H182V143M56 143L101 111L149 143M94 143V134Q101 119 108 134V143'+arches(60,106,6)+arches(30,89,1)+arches(30,115,1)
const pisa='M65 143V44H135V143M76 44V21H124V44M71 21H129'+arches(80,41,3)+rep(5,i=>'M60 '+(44+i*20)+'h80'+arches(70,62+i*20,4))
const temple='M16 142H184M27 138V81H173V138M17 81L100 41L183 81ZM40 74L100 48L160 74ZM27 89H173M21 135H179M50 63Q100 7 150 63'+rep(8,i=>'M'+(32+i*18)+' 89v46h8V89')
const houses=rep(4,i=>'M'+(15+i*42)+' 143v-'+[54,85,67,48][i]+'l20-10 22 10V143'+arches(23+i*42, [110,79,97,115][i],2)+arches(28+i*42,143,1))
function svg(shape){return `<svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(0 2.52) scale(.12)"><circle cx="144" cy="43" r="32" fill="#f4b44c" opacity=".48" stroke="none"/><path d="M6 143H194M23 149H76M124 149H180M12 38q6-3 10 3q4-6 10-3M43 24q5-2 8 3q3-5 8-3"/><path transform="${shape===pisa?'rotate(7 100 143)':''}" d="${shape}"/></g></svg>`}

const scenes={
 rome:[rome,temple,houses],venice:[bridge,dome,houses],florence:[dome,bridge,houses],
 pisa:[pisa,houses,bridge],milan:[dome,temple,houses],como:[houses,bridge,temple],
 'plan-9':[dome,temple,houses]
};
export function itinerary(x,blocks,{T,e,action,duration}){
 const stops=blocks.map(part=>part.split('\n'));
 const photos=[x.image,...x.gallery].filter(Boolean);
 const romePhotos=['/img/roma.webp','/img/rome1.webp','/img/rome4.webp'];
 const scene=scenes[x.id]||[houses,bridge,dome];
 return `<section class="journey" aria-label="${T('ტურის მარშრუტი')}">
  <div class="journeyTitle"><h2>${T('ტურის მარშრუტი')}</h2><span>${duration(x)}</span></div>
  <div class="landmarks">${stops.map(([name],i)=>`<button type="button" data-stop="${i}" aria-pressed="${!i}">
    ${svg(scene[i%scene.length])}<b>${i+1}</b><span>${e(name)}</span></button>`).join('')}</div>
  <div class="stopInfo" aria-live="polite">
   ${stops.map(([name,...lines],i)=>{
    const photo=x.id==='rome'&&photos.includes(romePhotos[i])?romePhotos[i]:photos[i%photos.length];
    return `<div class="stopBody" ${i?'hidden':''}>
    ${photo?`<img loading="lazy" src="${e(photo)}" alt="">`:''}
    <div><small>${i+1} / ${stops.length}</small><h3>${e(name)}</h3><p>${e(lines.join('\n'))}</p></div></div>`;
   }).join('')}
   ${action('next-stop',T('შემდეგი გაჩერება'),'ChevronRight')}
  </div></section>`;
}

export const italyToday=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
export function shiftDay(iso,offset){
 const d=new Date(iso+'T12:00:00Z');
 d.setUTCDate(d.getUTCDate()+offset);
 return d.toISOString().slice(0,10);
}
export function week(start,selected,lang,T){
 const now=italyToday();
 const fmt=(iso,opts)=>{
  const day=new Date(iso+'T12:00Z');
  if(lang!=='ka')return new Intl.DateTimeFormat(lang,{timeZone:'UTC',...opts}).format(day);
  // Georgian is missing from some mobile browsers' Intl locale data.
  const name='იანვარი თებერვალი მარტი აპრილი მაისი ივნისი ივლისი აგვისტო სექტემბერი ოქტომბერი ნოემბერი დეკემბერი'.split(' ')[day.getUTCMonth()];
  if(opts.weekday)return ['კვი','ორშ','სამ','ოთხ','ხუთ','პარ','შაბ'][day.getUTCDay()];
  return (opts.dateStyle?day.getUTCDate()+' ':'')+(opts.month==='short'?name.slice(0,3):name)+' '+day.getUTCFullYear();
 };
 const month=d=>fmt(d,{month:'short',year:'numeric'});
 const end=shiftDay(start,6);
 const title=month(start)===month(end)?fmt(start,{month:'long',year:'numeric'}):month(start)+' – '+month(end);
 const buttons=rep(7,i=>{
  const day=shiftDay(start,i);
  const short=day===now?T('დღეს'):day===shiftDay(now,1)?T('ხვალ'):fmt(day,{weekday:'short'});
  return `<button type="button" data-day="${day}" aria-label="${fmt(day,{dateStyle:'full'})}" aria-pressed="${day===selected}"><span>${short}</span><b>${Number(day.slice(-2))}</b></button>`;
 });
 return {title,buttons};
}
export function ride(svc,{T,e,lang,action,icon,counter,date,people,mark,msg,phone}){
 const start=date||italyToday(),days=week(start,date,lang,T);
 const direction=(key,label)=>`<button type="button" data-dir="${key}" aria-pressed="${key==='arrival'}">${label}</button>`;
 const summary=(key,label)=>`<div><span>${label}</span><b data-value="${key}">—</b></div>`;
 return `<form id="request" class="ride">
 <div class="rideFields">
  <div><h1>${e(svc.title)}</h1>${svc.price?`<strong>${e(svc.price)}</strong>`:''}</div>
  <input type="hidden" name="direction" value="arrival">
  <div class="directions">${direction('arrival',T('აეროპორტიდან'))}${direction('departure',T('აეროპორტამდე'))}</div>
  <div class="rideEnds">
   <label>${T('სად დაგხვდეთ?')}<input required name="from" maxlength="100" pattern=".*\\S.*" list="airports" placeholder="${T('აეროპორტი')}"></label>
   <label>${T('სად მიგიყვანოთ?')}<input required name="to" maxlength="100" pattern=".*\\S.*" placeholder="${T('მისამართი')}"></label>
  </div>
  <datalist id="airports"><option value="Roma Fiumicino (FCO)"></option><option value="Roma Ciampino (CIA)"></option></datalist>
  <div class="rideCalendar">
   <div class="weekTitle"><strong aria-live="polite">${days.title}</strong>
    ${action('prev-week',T('წინა კვირა'),'ChevronLeft','round')}
    ${action('next-week',T('შემდეგი კვირა'),'ChevronRight','round')}
   </div>
   <div class="weekDays">${days.buttons}</div>
  </div>
  <div class="ridePair">
   <label>${T('თარიღი')}<span class="dateControl"><input type="date" min="${italyToday()}" name="date" value="${e(date)}">
    <span aria-hidden="true">${icon('CalendarDays')}<span data-date-label>${date?date.split('-').reverse().join('.'):T('კალენდარი')}</span></span></span></label>
   <label><span data-clock>${T('ჩამოფრენის დრო')}</span><input name="time" type="time"></label>
  </div>
  <div class="ridePair">${counter('people',T('მგზავრები'),people)}${counter('bags',T('ჩემოდნები'),0)}</div>
  <label class="seat"><input type="checkbox" name="seat" value="yes">${T('ბავშვის სავარძელი მჭირდება')}</label>
  <details><summary>${T('რეისის ნომერი')} · ${T('დამატებითი სურვილები')}</summary>
   <label>${T('რეისის ნომერი')}<input name="flight" maxlength="100"></label>
   <label>${T('დამატებითი სურვილები')}<textarea name="notes" maxlength="700" rows="2"></textarea></label>
  </details>
 </div>
 <aside class="rideSummary">
  <div class="ridePhoto"><img src="/img/roma.webp" alt=""><h2>${T('შენი მარშრუტი')}</h2></div>
  <div class="rideReview">
   <div class="rideStops">${summary('from',T('საიდან'))}${summary('to',T('სად'))}</div>
   <div class="ridePair">${summary('date',T('თარიღი'))}${summary('time',T('იტალიის დროით'))}${summary('people',T('მგზავრები'))}${summary('bags',T('ჩემოდნები'))}</div>
   <b data-seat hidden>${T('ბავშვის სავარძელი მჭირდება')}</b>
   <button class="btn wide">${icon(mark)}${msg==='WhatsApp'?T('ფასის გაგება WhatsApp-ზე'):T('შეტყობინების ნახვა')}</button>
   <small>${T('თარიღსა და საბოლოო ფასს გოჩა დაგიდასტურებს.')}</small>
   ${phone()}
  </div>
 </aside></form>`;
}

export function filterSheet(form,T,e){
 const fields=form.elements;
 const choices=key=>{
  const field=fields[key];
  const items=Array.from(field.options).filter(o=>o.value);
  return `<fieldset><legend>${e(field.labels[0].firstChild.textContent)}</legend>${items.map(o=>
   `<button type="button" data-field="${key}" value="${e(o.value)}" aria-pressed="${o.selected}">${e(o.textContent)}</button>`).join('')}</fieldset>`;
 };
 const range=(name,title)=>`<label>${title} (€)<input type="number" min="0" step="0.01" name="${name}" value="${e(fields[name].value==='ask'?'':fields[name].value)}"></label>`;
 return `<form id="sheetForm"><h2>${T('ფილტრები')}</h2>
 ${choices('city')}${choices('region')}
 <div class="pair">${range('min',T('მინ. ფასი'))}${range('max',T('მაქს. ფასი'))}</div>
 <label class="seat"><input type="checkbox" name="ask" ${fields.max.value==='ask'?'checked':''}>${T('შეთანხმებით')}</label>
 <div class="sheetSelects">${fields.group.parentElement.outerHTML}${fields.sort.parentElement.outerHTML}</div>
 <div class="sheetActions"><button type="button" data-action="clear-filters">${T('გასუფთავება')}</button><button class="btn"></button></div></form>`;
}
