export const italyToday=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
export function ride(svc,{T,e,icon,counter,date,people,phone,ext,number,msg,mark,directChat,initialWaHref,sendHint}){
 const direction=(key,label)=>`<button type="button" data-dir="${key}" aria-pressed="${key==='arrival'}">${label}</button>`;
 const airports=['Roma Fiumicino (FCO)','Roma Ciampino (CIA)','Civitavecchia'];
 const trust=[
  ['CircleCheck',T('დახვედრა აეროპორტში')],
  ['Clock3',T('უფასო ლოდინი რეისზე')],
  ['CarFront',T('ფიქსირებული ფასი')]
 ];
 const sendCta=number
  ?`<a class="btn wide sendOffer waDirectBtn" data-ride-send href="${e(initialWaHref)}" ${ext}>${icon(mark,18)}${T('გაგზავნა WhatsApp-ზე')}</a>`
  :`<button class="btn wide sendOffer">${icon('Send',18)}${T('შეტყობინების ნახვა')}</button>`;
 return `<div class="rideHeader">
  <div class="rideHeroTitle"><h1>${e(svc.title)}</h1>${svc.price?`<strong>${e(svc.price)}</strong>`:''}</div>
  <p>${T('მოგვწერე პირდაპირ WhatsApp-ში — ფასსა და დეტალებს წუთებში მოგწერთ.')}</p>
 </div>
 <div class="rideLayout">
  <form id="request" method="post" class="ride rideCard" novalidate>
   <div class="rideFields">
    <input type="hidden" name="direction" value="arrival">
    <div class="rideTopControls">
     <div class="directions">${direction('arrival',T('აეროპორტიდან'))}${direction('departure',T('აეროპორტამდე'))}</div>
     <div class="airportPills">${airports.map((ap,i)=>`<button type="button" class="airportPill" data-airport="${e(ap)}" aria-pressed="${i===0}">${e(ap.replace('Roma ',''))}</button>`).join('')}</div>
    </div>
    <div class="rideEnds">
     <label>${T('საიდან')}<span class="fieldIcon">${icon('Plane',16)}<input name="from" maxlength="100" list="airports" value="Roma Fiumicino (FCO)" placeholder="${T('აეროპორტი')}"></span></label>
     <label>${T('სად')}<span class="fieldIcon">${icon('MapPin',16)}<input name="to" maxlength="100" placeholder="${T('სასტუმრო ან მისამართი')}"></span></label>
    </div>
    <datalist id="airports"><option value="Roma Fiumicino (FCO)"></option><option value="Roma Ciampino (CIA)"></option><option value="Civitavecchia"></option></datalist>
    <div class="ridePair">
     <label>${T('ტრანსფერის თარიღი')}<span class="dateControl"><input type="date" min="${italyToday()}" name="date" value="${e(date)}">
      <span aria-hidden="true">${icon('CalendarDays')}<span data-date-label>${date?date.split('-').reverse().join('.'):T('დღე.თვე.წელი')}</span></span></span></label>
     <label>${T('უკან ტრანსფერი')}<span class="dateControl"><input type="date" min="${date||italyToday()}" name="returnDate">
      <span aria-hidden="true">${icon('CalendarDays')}<span data-date-label>${T('დღე.თვე.წელი')}</span></span></span><small class="fieldHint">${T('არასავალდებულო — თუ უკანაც გჭირდება')}</small></label>
    </div>
    <div class="ridePair">
     <label><span data-clock>${T('ჩამოფრენის დრო')}</span><input name="time" type="time"></label>
     <label>${T('რეისის ნომერი')}<input name="flight" maxlength="100" placeholder="${T('მაგ. W4 380 (არასავალდებულო)')}"></label>
    </div>
    <div class="rideCounters">
     ${counter('people',T('ზრდასრული'),people)}
     ${counter('children',T('ბავშვი (0–18)'),0)}
     ${counter('bags',T('ჩემოდნები'),0)}
    </div>
    <label class="seat"><input type="checkbox" name="seat" value="yes">${T('ბავშვის სავარძელი მჭირდება')}</label>
    <div class="rideDivider"></div>
    <div class="ridePair">
     <label>${T('სახელი')} <small class="optNote">(${T('არასავალდებულო')})</small><input type="text" name="guestName" autocomplete="name" maxlength="90"></label>
     <label>${T('ტელეფონი')} <small class="optNote">(${T('არასავალდებულო')})</small><input type="tel" name="guestPhone" autocomplete="tel" maxlength="26" placeholder="+…"></label>
    </div>
    <label>${T('დამატებითი სურვილები')}<textarea name="notes" maxlength="700" rows="3" placeholder="${T('მანქანის ტიპი, ბარგი, სასტუმრო ან კითხვა')}"></textarea></label>
    <div class="rideSubmitWrap">
     ${sendCta}
     <small>${number?T('WhatsApp-ში გაიხსნება მზა შეტყობინება. დააჭირე „გაგზავნას“.'):sendHint}</small>
    </div>
   </div>
  </form>
  <aside class="rideAside">
   <h2>${T('გირჩევნია დარეკვა?')}</h2>
   <p>${T('მოგვწერე ან დაგვირეკე — ფასსა და დეტალებს წუთებში მოგწერთ.')}</p>
   <div class="asideActions">
    ${phone('asideBtn call')}
    <a class="asideBtn wa" href="${e(directChat)}" ${ext}>${icon(mark,18)}${msg}</a>
   </div>
   <ul class="asideTrust">${trust.map(([sym,label])=>`<li>${icon(sym,16)}<span>${e(label)}</span></li>`).join('')}</ul>
  </aside>
 </div>`;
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
