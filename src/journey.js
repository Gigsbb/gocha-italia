export const italyToday=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
export function ride(svc,{T,e,icon,counter,date,people,phone,ext,number,msg,mark,directChat,previewText,initialWaHref,sendHint}){
 const direction=(key,label)=>`<button type="button" data-dir="${key}" aria-pressed="${key==='arrival'}">${label}</button>`;
 const romeCenter=T('რომი, ცენტრი');
 const presets=[
  ['fco','Plane',T('Fiumicino (FCO) → რომი'),'arrival','Roma Fiumicino (FCO)',romeCenter],
  ['cia','Plane',T('Ciampino (CIA) → რომი'),'arrival','Roma Ciampino (CIA)',romeCenter],
  ['dep','Plane',T('რომი → აეროპორტი'),'departure',romeCenter,'Roma Fiumicino (FCO)'],
  ['port','CarFront',T('პორტი / სხვა ქალაქი'),'arrival','Civitavecchia',romeCenter]
 ];
 const trust=[T('დახვედრა აეროპორტში'),T('უფასო ლოდინი რეისზე'),T('ფიქსირებული ფასი')];
 const sendCta=number
  ?`<a class="btn wide sendOffer waDirectBtn" data-ride-send href="${e(initialWaHref)}" ${ext}>${icon(mark,18)}${T('გაგზავნა WhatsApp-ზე')}</a>`
  :`<button class="btn wide sendOffer">${icon('Send',18)}${T('შეტყობინების ნახვა')}</button>`;
 return `<section class="rideHero">
  <div class="rideHeroCopy">
   <small>${T('რომი · იტალია')}</small>
   <div class="rideHeroTitle"><h1>${e(svc.title)}</h1>${svc.price?`<strong>${e(svc.price)}</strong>`:''}</div>
   <p>${T('მოგვწერე პირდაპირ WhatsApp-ში — ფასსა და დეტალებს წუთებში მოგწერთ.')}</p>
   <div class="rideTrust">${trust.map(t=>`<span>${icon('CircleCheck',16)}${e(t)}</span>`).join('')}</div>
  </div>
  <div class="rideHeroActions">
   <a class="rideWaPill" href="${e(directChat)}" ${ext}>${icon(mark,18)}${number?T('მოწერა WhatsApp-ში'):msg}</a>
   ${phone('rideCallPill')}
  </div>
 </section>
 <div class="ridePresetsBlock">
  <span class="ridePresetsLabel">${T('პოპულარული მარშრუტები')}</span>
  <div class="ridePresets">${presets.map(([id,sym,label,dir,from,to],i)=>`<button type="button" class="ridePreset" data-preset="${id}" data-pdir="${dir}" data-pfrom="${e(from)}" data-pto="${e(to)}" aria-pressed="${i===0}">${icon(sym,16)}<span>${e(label)}</span></button>`).join('')}</div>
 </div>
 <form id="request" method="post" class="ride" novalidate>
 <div class="rideFields">
  <input type="hidden" name="direction" value="arrival">
  <div class="directions">${direction('arrival',T('აეროპორტიდან'))}${direction('departure',T('აეროპორტამდე'))}</div>
  <div class="rideEnds">
   <label>${T('სად დაგხვდეთ?')}<input name="from" maxlength="100" list="airports" value="Roma Fiumicino (FCO)" placeholder="${T('აეროპორტი')}"></label>
   <label>${T('სად მიგიყვანოთ?')}<input name="to" maxlength="100" value="${e(romeCenter)}" placeholder="${T('სასტუმრო ან მისამართი')}"></label>
  </div>
  <datalist id="airports"><option value="Roma Fiumicino (FCO)"></option><option value="Roma Ciampino (CIA)"></option></datalist>
  <div class="ridePair">
   <label>${T('თარიღი')}<span class="dateControl"><input type="date" min="${italyToday()}" name="date" value="${e(date)}">
    <span aria-hidden="true">${icon('CalendarDays')}<span data-date-label>${date?date.split('-').reverse().join('.'):T('დღე.თვე.წელი')}</span></span></span></label>
   <label><span data-clock>${T('ჩამოფრენის დრო')}</span><input name="time" type="time"></label>
  </div>
  <div class="rideCounters">
   ${counter('people',T('ზრდასრული'),people)}
   ${counter('children',T('ბავშვი (0–18)'),0)}
   ${counter('bags',T('ჩემოდნები'),0)}
  </div>
  <label class="seat"><input type="checkbox" name="seat" value="yes">${T('ბავშვის სავარძელი მჭირდება')}</label>
  <details><summary>${T('სახელი, რეისის ნომერი და კომენტარი (არასავალდებულო)')}</summary>
   <div class="rideExtra">
    <div class="ridePair">
     <label>${T('სახელი')}<input type="text" name="guestName" autocomplete="name" maxlength="90"></label>
     <label>${T('ტელეფონი')}<input type="tel" name="guestPhone" autocomplete="tel" maxlength="26" placeholder="+…"></label>
    </div>
    <label>${T('რეისის ნომერი')}<input name="flight" maxlength="100"></label>
    <label>${T('დამატებითი სურვილები')}<textarea name="notes" maxlength="700" rows="2"></textarea></label>
   </div>
  </details>
 </div>
 <aside class="rideSummary">
  <div class="ridePhoto"><img src="/img/roma.webp" alt=""><h2>${T('მზა შეტყობინება WhatsApp-ში')}</h2></div>
  <div class="rideReview">
   <div class="waBubble"><pre class="waPreview" data-wa-preview>${e(previewText)}</pre></div>
   ${sendCta}
   <small>${number?T('WhatsApp-ში გაიხსნება მზა შეტყობინება. დააჭირე „გაგზავნას“.'):sendHint}</small>
   ${phone('rideCallDark')}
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
