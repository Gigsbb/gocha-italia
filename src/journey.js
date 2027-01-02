export const italyToday=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
export function ride(svc,{T,e,icon,counter,date,people,mark,msg,phone}){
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
  <div class="ridePair">
   <label>${T('თარიღი')}<span class="dateControl"><input type="date" min="${italyToday()}" name="date" value="${e(date)}">
    <span aria-hidden="true">${icon('CalendarDays')}<span data-date-label>${date?date.split('-').reverse().join('.'):T('დღე.თვე.წელი')}</span></span></span></label>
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
