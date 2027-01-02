import {italyToday,filterSheet} from './journey.js';
import {openCalendar,closeCalendar,isCalendarOpen,isInsideCalendar} from './calendar.js';
import {language,translator,countText} from './locales.js';
import {portal,icon,action,total,today,e} from './view.js';
import {slideIndex,swipeStep} from './catalog.js';

const $=(s,root=document)=>root.querySelector(s);
const each=(s,fn,root=document)=>root.querySelectorAll(s).forEach(fn);
const root=$('#root'),model=JSON.parse($('#state').textContent),{settings,slides,tours,posts}=model.data;
const offline=!!model.offline,assets=offline?JSON.parse($('#assets').textContent):{};
// Keep the single-file export small in memory when a photo appears in multiple sections.
const localImages=new Map();
function localImage(path){
 if(!URL.createObjectURL||!assets[path])return assets[path];
 if(!localImages.has(path)){
  const [meta,encoded]=assets[path].split(',');
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  localImages.set(path,URL.createObjectURL(new Blob([bytes],{type:meta.slice(5,-7)})));
 }
 return localImages.get(path);
}
const store=(key,value)=>{try{if(value===undefined)return localStorage.getItem(key);localStorage.setItem(key,value)}catch{}};
const media=matchMedia('(prefers-reduced-motion: reduce)');
const keys=new Set([...tours.map(x=>x.id),...posts.map(x=>'blog:'+x.id)]);
let saved=[];
try{saved=JSON.parse(store('saved')||'[]').filter(k=>keys.has(k))}catch{}
let viewGroup,renderedURL;
let paused=media.matches||store('pause-motion')==='true',slide=0,photo=0,timer,toast,view,gesture,lastForm;
const href=()=>offline?new URL(location.hash.slice(1)||'/','https://offline.local/'):new URL(location.href);
const markup=html=>offline?html.replace(/src="(\/img\/[^"]+)"/g,(_,p)=>'src="'+localImage(p)+'"').replace(/href="\/(?!\/)/g,'href="#/'):html;
const dialog=()=>$('#overlay');
const values=form=>Object.fromEntries(new FormData(form));
const dataURL=(path,params)=>path+'?'+new URLSearchParams(Object.entries(params).filter(([,v])=>v));
let lang=language(href().searchParams.get('lang')||store('gocha-language')||model.lang);
const T=key=>translator(lang)(key);
function memorizeLanguage(value){
 lang=language(value);
 store('gocha-language',lang);
 if(!offline)document.cookie='gocha_lang='+lang+'; Path=/; SameSite=Lax; Max-Age=31536000; Secure';
}
const localURL=addr=>{
 const dest=new URL(addr,'https://gocha.local/');
 if(lang!=='ka'||dest.searchParams.has('lang'))dest.searchParams.set('lang',lang);
 return (offline?'#':'')+dest.pathname+dest.search;
};
function changeLanguage(code){
 if(code===lang)return;
 remember();
 const snapshot={...history.state,slide,scroll:scrollY,stay:$('.chips [aria-pressed=true]')?.dataset.city};
 const drafts=Array.from(document.querySelectorAll('.hero form,#request'),form=>[form.id,values(form)]);
 memorizeLanguage(code);
 const url=href();
 url.searchParams.set('lang',lang);
 try{history.replaceState(snapshot,'',localURL(url.pathname+url.search))}
 catch{location.href=localURL(url.pathname+url.search);if(!offline)return}
 load(true,snapshot);
 for(const [id,inputs] of drafts){
  const form=$(id?'#'+id:'.hero form');
  if(!form)continue;
  for(const [key,value] of Object.entries(inputs))if(form.elements[key]){
   if(form.elements[key].type==='checkbox')form.elements[key].checked=true;
   else form.elements[key].value=value;
  }
  if(form.matches('.ride')&&(inputs.notes||inputs.flight||inputs.guestName||inputs.guestPhone))$('details',form).open=true;
  updateBill(form);
 }
 $('#language')?.focus({preventScroll:true});
}
function showLanguages(show,focus=false){
 const button=$('#language'),list=$('#languageList');
 if(!button||!list)return;
 button.setAttribute('aria-expanded',String(show));
 list.hidden=!show;
 if(focus)(show?$('[aria-pressed=true]',list):button)?.focus({preventScroll:true});
}
document.addEventListener('click',event=>{
 const trigger=event.target.closest('#language'),option=event.target.closest('[data-locale]');
 if(trigger){showLanguages($('#languageList').hidden,true);return}
 showLanguages(false,!!option);
 if(option)changeLanguage(option.dataset.locale);
});
document.addEventListener('focusin',event=>{
 if(!event.target.closest('.language'))showLanguages(false);
});
document.addEventListener('keydown',event=>{
 const el=event.target;
 if(!el.closest?.('.language'))return;
 const keys=['ArrowDown','ArrowUp','Home','End'];
 if(event.key==='Escape'){showLanguages(false,true);return}
 if(!$('#languageList').hidden&&event.key.length===1&&!event.ctrlKey&&!event.metaKey){
  const key=event.key.toLowerCase();
  const match=Array.from(document.querySelectorAll('[data-locale]')).find(b=>b.dataset.locale.startsWith(key)||b.textContent.toLowerCase().startsWith(key));
  if(match){event.preventDefault();match.focus();return}
 }
 if(!keys.includes(event.key))return;
 event.preventDefault();
 if($('#languageList').hidden){showLanguages(true,true);return}
 const items=Array.from(document.querySelectorAll('[data-locale]'));
 const index=items.indexOf(el);
 const next=event.key==='Home'?0:event.key==='End'?items.length-1:slideIndex(index,event.key==='ArrowDown'?1:-1,items.length);
 items[next].focus();
});
const reduced=()=>paused||media.matches;
const open=()=>dialog()?.open;

function theme(dark){
 const mode=dark?'dark':'light';
 document.documentElement.dataset.theme=mode;
 if(!offline)document.cookie='gocha_theme='+mode+'; Path=/; SameSite=Lax; Max-Age=31536000'+(location.protocol==='https:'?'; Secure':'');
 const button=$('[data-action=theme]');
 if(button){button.innerHTML=icon(dark?'Sun':'Moon');button.setAttribute('aria-pressed',String(dark))}
}
function remember(){
 const state=history.state||{};
 try{history.replaceState({...state,scroll:scrollY,stay:$('.chips [aria-pressed=true]')?.dataset.city||'',slide},'')}catch{}
}
function load(restore=false,state=history.state||{}){
 renderedURL=location.href;
 closeCalendar();
 clearInterval(timer);
 const requested=href().searchParams.get('lang');
 if(requested)memorizeLanguage(requested);
 view=portal({...model,lang},href(),saved);
 if(dialog()?.open)dialog().close();
 const changed=document.documentElement.lang!==lang;
 if(offline||restore||changed)root.innerHTML=markup(view.render());
 document.documentElement.lang=lang;
 if(restore||offline||changed)document.title=view.title+' | '+settings.brand;
 const storedMode=store('mode');
 theme(storedMode?storedMode==='dark':document.documentElement.dataset.theme==='dark');
 viewGroup=$('#filters select[name=group]')?.value;
 if($('#filters'))activeFilters($('#filters'));
 if($('.ride'))updateBill($('.ride'));
 refreshSaved();
 if($('.hero')){
  slide=state.slide||0;
  showSlide(slide);
  if(state.stay)setStay(view.area('city',state.stay));
 }
 if(restore){
  root.getAnimations?.().forEach(a=>a.cancel());
  if(!reduced())$('main').animate?.([{opacity:.65},{opacity:1}],{duration:220});
  scrollTo({top:state.scroll||0,behavior:'instant'});
 }
}
function go(addr,replace=false){
 if(!addr.startsWith('/')||addr.startsWith('//'))return;
 if(!replace)remember();
 try{history[replace?'replaceState':'pushState']({depth:(history.state?.depth||0)+(replace?0:1),scroll:0},'',localURL(addr))}
 catch{location.href=localURL(addr);if(offline)load(true);return}
 load(true);
}
function refreshSaved(){
 const n=$('[data-count]');
 n.hidden=!saved.length;n.textContent=saved.length;
 each('[data-key]',b=>b.setAttribute('aria-pressed',String(saved.includes(b.dataset.key))));
}
function toggleSave(key){
 saved=saved.includes(key)?saved.filter(k=>k!==key):[...saved,key];
 store('saved',JSON.stringify(saved));
 if(view.path==='/saved'){remember();load(true)}
 else{view=portal({...model,lang},href(),saved);refreshSaved()}
}
function setStay(city){
 each('[data-action=stay]',b=>b.setAttribute('aria-pressed',String(b.dataset.city===city)));
 $('#stays').innerHTML=markup(view.stayGrid(city));
}
function showSlide(i){
 clearInterval(timer);
 slide=slideIndex(0,i,slides.length);
 each('.scene',(x,j)=>x.setAttribute('aria-hidden',String(j!==slide)));
 each('.dot',(x,j)=>x.setAttribute('aria-pressed',String(j===slide)));
 $('.sceneTools b').textContent=view.data.slides[slide].title;
 document.documentElement.classList.toggle('paused',paused);
 const pause=$('.pause');
 if(!pause)return;
 pause.setAttribute('aria-label',paused?T('გაგრძელება'):T('შეჩერება'));
 pause.title=pause.getAttribute('aria-label');
 pause.innerHTML=icon(paused?'Play':'Pause');
 if(!paused)timer=setInterval(()=>{
  if(!document.hidden&&!open()&&$('#languageList').hidden&&!$('.searchBox:focus-within'))showSlide(slide+1);
 },settings.interval*1000);
}
function modal(body,cls='',title=T('დამატებითი ინფორმაცია')){
 const d=dialog();
 d.className=cls;d.setAttribute('aria-label',title);
 d.innerHTML=markup((cls==='viewer'?'':action('close',T('დახურვა'),'X','round close'))+body);
 if(!d.open)d.showModal();
 d.scrollTop=0;
 if(cls==='finder')$('input',d).focus();
 else $('button',d)?.focus({preventScroll:true});
}
function light(i){
 photo=slideIndex(0,i,view.gallery(view.current).length);
 modal(view.lightbox(photo),'viewer',T('ფოტოგალერეა'));
 $('.thumbnails [aria-pressed=true]')?.scrollIntoView?.({inline:'center',block:'nearest'});
}
function turn(step){
 if(open()&&$('.light'))light(photo+step);
 else if(!open()&&$('.hero'))showSlide(slide+step);
}
function alertUser(text){
 const n=$('#notice');n.textContent=text;
 clearTimeout(toast);toast=setTimeout(()=>{n.textContent=''},2300);
}
async function copy(text){
 try{await navigator.clipboard.writeText(text);return true}
 catch{const field=document.createElement('textarea');field.value=text;(open()?dialog():document.body).append(field);field.select();const done=document.execCommand?.('copy');field.remove();return done}
}
function refreshRide(form,v){
 const arrival=v.direction==='arrival';
 each('[data-dir]',b=>b.setAttribute('aria-pressed',String(b.dataset.dir===v.direction)),form);
 for(const key of ['from','to']){
  const input=form.elements[key],airport=arrival===(key==='from');
  input.placeholder=T(airport?'აეროპორტი':'სასტუმრო ან მისამართი');
  if(airport)input.setAttribute('list','airports');
  else input.removeAttribute('list');
 }
 $('[data-clock]',form).textContent=T(arrival?'ჩამოფრენის დრო':'გასვლის დრო');
 form.elements.date.min=italyToday();
 each('[data-preset]',btn=>{
  const match=btn.dataset.pdir===v.direction&&btn.dataset.pfrom===v.from.trim()&&btn.dataset.pto===v.to.trim();
  btn.setAttribute('aria-pressed',String(match));
 });
 const text=view.messageText(v);
 const preview=$('[data-wa-preview]',form);
 if(preview)preview.textContent=text;
 const link=$('[data-ride-send]',form);
 if(link&&settings.whatsapp)link.href='https://wa.me/'+settings.whatsapp.slice(1)+'?text='+encodeURIComponent(text);
}
function activeFilters(form){
 const holder=$('#activeFilters');
 holder.replaceChildren();
 const cityVal=form.elements.city?.value||'';
 each('[data-city-chip]',b=>b.setAttribute('aria-pressed',String(b.dataset.cityChip===cityVal)));
 for(const key of ['group','region','min','max','sort']){
  const el=form.elements[key];
  if(!el.value||key==='group'&&el.value==='trips')continue;
  const chip=document.createElement('button');
  chip.type='button';
  chip.className='chip';
  chip.dataset.clear=key;
  chip.textContent=(key==='min'?T('მინ. ფასი')+' '+el.value+' €':el.selectedOptions[0].textContent)+' ×';
  holder.append(chip);
 }
 $('.filterToggle span',form).textContent=holder.childElementCount?'('+holder.childElementCount+')':'';
}
function sheetQuery(form){
 const v=values(form);
 const chosen=key=>form.querySelector('[data-field="'+key+'"][aria-pressed=true]')?.value||'';
 const ask=form.elements.ask.checked;
 form.elements.min.disabled=form.elements.max.disabled=ask;
 form.elements.max.min=v.min&&!ask?v.min:'0';
 const q={...values($('#filters')),group:v.group,sort:v.sort,city:chosen('city'),region:chosen('region'),min:ask?'':v.min,max:ask?'ask':v.max};
 $('.btn',form).textContent=T('შედეგების ნახვა')+' ('+view.filtered(q).length+')';
 return q;
}
function syncDates(form){
 for(const field of form.querySelectorAll('input[type=date]')){
  const display=field.parentElement.querySelector('[data-date-label],output');
  if(display)display.textContent=field.value?field.value.split('-').reverse().join('.'):T(field.closest('.when')?'აირჩიე თარიღი':'დღე.თვე.წელი');
 }
}
function updateBill(form){
 syncDates(form);
 const v=values(form);
 if(form.matches('.ride'))refreshRide(form,v);
 const sum=$('[data-total]',form);
 if(sum)sum.textContent=+v.children&&view.current?.unit==='person'?T('ბავშვების ფასს გოჩა დაგიდასტურებს.'):total(view.current,v.people,v.nights);
 if(form.elements.returnDate)form.elements.returnDate.min=v.date||today();
}
function increment(b,step){
 const field=$('input',b.parentElement),form=field.form;
 field.value=Math.min(field.name==='nights'?365:50,Math.max(['bags','children'].includes(field.name)?0:1,+field.value+step));
 updateBill(form);
}
function ask(){
 const inline=$('main #request');
 if(inline){inline.scrollIntoView({block:'center'});inline.elements.guestName.focus({preventScroll:true});return}
 modal(view.quote(view.current,view.service),'offerDialog',T('მოითხოვე შეთავაზება'));
}
function suggest(input){
 const panel=$('.suggest',input.form);
 panel.innerHTML=markup(view.suggestions(input.value));panel.scrollTop=0;panel.hidden=false;input.setAttribute('aria-expanded','true');
}
function hideSuggest(){
 const panel=$('.hero .suggest');
 if(panel){panel.hidden=true;$('.hero input[type=search]').setAttribute('aria-expanded','false')}
}
function filter(form){
 if(form.elements.max.value==='ask')form.elements.min.value='';
 activeFilters(form);
 const q=values(form);
 if(q.group!==viewGroup){
  viewGroup=q.group;
  go(dataURL('/tours',q),true);return;
 }
 $('#results').innerHTML=markup(view.results(q));$('#catTitle').textContent=view.catTitle(q);
 const countEl=$('#catCount');
 if(countEl)countEl.textContent=countText(lang,view.filtered(q).length,'result');
 const u=dataURL('/tours',q);
 try{history.replaceState(history.state,'',localURL(u))}catch{if(offline)location.hash=localURL(u)}
 renderedURL=location.href;
}
function confirmMessage(form){
 const v=values(form);
 const message=view.message(v);
 if(settings.whatsapp){
  window.location.assign(message);
  return;
 }
 lastForm={v,inline:!form.closest('dialog')};
 modal(message,'',T('შეტყობინება მზადაა'));
}
document.addEventListener('submit',ev=>{
 const form=ev.target;
 ev.preventDefault();
 if(form.hasAttribute('data-search')){
  const v=values(form);v.q=v.q.trim();
  if(v.q){
   if(view.filtered({q:v.q,group:'all'}).length===0){
    if(form.elements.q)suggest(form.elements.q);
    const svc=$('.suggest a[href^="/services/"]',form);
    if(svc){go(svc.getAttribute('href').replace(/^#/,''));return}
   }
   v.group='all';
  }
  go(dataURL('/tours',v));
 }else if(form.id==='filters')filter(form);
 else if(form.id==='sheetForm'){
  const q=sheetQuery(form);
  dialog().close();
  go(dataURL('/tours',q),true);
 }
 else if(form.id==='request')confirmMessage(form);
});
document.addEventListener('change',ev=>{
 if(ev.target.type==='date'&&ev.target.form)updateBill(ev.target.form);
});
document.addEventListener('input',ev=>{
 const input=ev.target,form=input.form;
 if(!form)return;
 if(form.id==='filters')filter(form);
 else if(form.id==='sheetForm')sheetQuery(form);
 else if(input.name==='q')suggest(input);
 else if(form.hasAttribute('data-search')&&input.name==='date')syncDates(form);
 else updateBill(form);
});
document.addEventListener('focusin',ev=>{
 const t=ev.target;
 if(t.name==='q'&&t.closest('[data-search]'))suggest(t);
 else if(!t.closest('.suggest,.contactRow'))hideSuggest();
});
document.addEventListener('click',async ev=>{
 const target=ev.target;
 if(!target.closest('.searchBox'))hideSuggest();
 if(isCalendarOpen()&&!isInsideCalendar(target)&&!target.closest('.when,.dateControl'))closeCalendar();
 const dateWrap=target.closest('.when,.dateControl');
 if(dateWrap){
  const dateInput=$('input[type=date]',dateWrap);
  if(dateInput){
   ev.preventDefault();
   openCalendar(dateInput,lang);
   return;
  }
 }
 if(target===dialog()){
  const box=target.getBoundingClientRect();
  if(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom)target.close();
  return;
 }
 const field=target.closest('[data-field]');
 if(field){
  const was=field.getAttribute('aria-pressed');
  each('button',el=>el.setAttribute('aria-pressed',String(el===field&&was!=='true')),field.parentElement);
  sheetQuery(field.form);return;
 }
 const cityChip=target.closest('[data-city-chip]');
 if(cityChip){
  const form=$('#filters');
  if(form){
   form.elements.city.value=cityChip.dataset.cityChip;
   filter(form);
  }
  return;
 }
 const chip=target.closest('[data-clear]');
 if(chip){
  const form=$('#filters'),key=chip.dataset.clear;
  form.elements[key].value=key==='group'?'trips':'';
  filter(form);return;
 }
 const preset=target.closest('[data-preset]');
 if(preset){
  const form=$('#request.ride');
  if(form){
   form.elements.direction.value=preset.dataset.pdir;
   form.elements.from.value=preset.dataset.pfrom;
   form.elements.to.value=preset.dataset.pto;
   updateBill(form);
  }
  return;
 }
 const rideButton=target.closest('[data-dir]');
 if(rideButton){
  const {form,dataset}=rideButton,{from,to,direction}=form.elements;
  if(dataset.dir!==direction.value){
   direction.value=dataset.dir;
   [from.value,to.value]=[to.value,from.value];
   form.elements.time.value='';
  }
  updateBill(form);return;
 }
 const arrow=target.closest('.cardArrow');
 if(arrow){rotateCard(arrow.closest('.offer-card'),Number(arrow.dataset.step));return}
 const a=target.closest('a');
 if(a){
  if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey||ev.button||a.target)return;
  let h=a.getAttribute('href');
  if(offline)h=h.slice(1);
  if(!h.startsWith('/')||h.startsWith('//')||h===model.adminPath)return;
  ev.preventDefault();
  if(a.closest('.suggest')&&a.closest('.hero')){
   const {date,people}=values(a.closest('form'));
   const u=new URL(h,'https://local.invalid/');
   if(date)u.searchParams.set('date',date);
   if(people)u.searchParams.set('people',people);
   h=u.pathname+u.search;
  }
  go(h);return;
 }
 const thumb=target.closest('[data-photo]');
 if(thumb){light(+thumb.dataset.photo);return}
 const b=target.closest('[data-action]');
 if(!b)return;
 switch(b.dataset.action){
  case 'filters':{
   const form=$('#filters');
   modal(filterSheet(form,T,e),'filterSheet',T('ფილტრები'));
   const sheet=$('#sheetForm');
   for(const k of ['group','sort'])sheet.elements[k].value=form.elements[k].value;
   sheetQuery(sheet);break;
  }
  case 'clear-filters':{
   const f=b.form.elements;
   f.min.value=f.max.value=f.sort.value='';
   f.ask.checked=false;f.group.value='trips';
   each('[data-field]',el=>el.setAttribute('aria-pressed','false'),b.form);
   sheetQuery(b.form);break;
  }
  case 'theme':theme(document.documentElement.dataset.theme!=='dark');store('mode',document.documentElement.dataset.theme);break;
  case 'menu':modal('<h2>'+T('მენიუ')+'</h2>'+view.menu(),'',T('მენიუ'));break;
  case 'search':modal('<h2>'+T('ძებნა')+'</h2>'+view.searchBox(true),'finder',T('ძებნა'));break;
  case 'close':closeCalendar();dialog().close();break;
  case 'next':turn(1);break;
  case 'prev':turn(-1);break;
  case 'slide':showSlide(+b.dataset.index);break;
  case 'pause':paused=!paused;store('pause-motion',String(paused));showSlide(slide);break;
  case 'stay':setStay(b.dataset.city);break;
  case 'save':toggleSave(b.dataset.key);break;
  case 'back':if(history.state?.depth)history.back();else go(view.current?view.current.group?'/tours':'/blog':'/',true);break;
  case 'quote':ask();break;
  case 'plus':case 'minus':increment(b,b.dataset.action==='plus'?1:-1);break;
  case 'edit':
   if(lastForm.inline){dialog().close();break}
   ask();
   for(const [k,v] of Object.entries(lastForm.v))if($('#request').elements[k])$('#request').elements[k].value=v;
   updateBill($('#request'));break;
  case 'copy':b.textContent=await copy($('.confirm textarea').value)?T('დაკოპირდა'):T('მონიშნე ტექსტი');break;
  case 'share':
   try{
    if(navigator.share&&!offline)await navigator.share({title:view.title,url:location.href});
    else alertUser(await copy(offline?view.title:location.href)?T('დაკოპირდა'):T('კოპირება ვერ მოხერხდა'));
   }catch(error){if(error.name!=='AbortError')alertUser(T('გაზიარება ვერ მოხერხდა'))}
   break;
 }
});
document.addEventListener('keydown',ev=>{
 const t=ev.target.closest?ev.target:document.activeElement;
 if(ev.key==='Escape'){
  if(isCalendarOpen()){
   ev.preventDefault();
   closeCalendar();
  }else if(open()){
   ev.preventDefault();
   dialog().close();
  }else if(t.closest('[data-search]')){
   ev.preventDefault();
   hideSuggest();
  }
  return;
 }
 if(t.type==='date'&&t.closest('.when,.dateControl')&&(ev.key==='Enter'||ev.key===' ')){
  ev.preventDefault();openCalendar(t,lang);return;
 }
 if(t.closest('[data-search]')&&(t.name==='q'||t.closest('.suggest'))&&['ArrowDown','ArrowUp'].includes(ev.key)){
  if(t.name==='q'&&$('.suggest',t.form).hidden)suggest(t);
  ev.preventDefault();const form=t.closest('form'),entries=[$('input[name=q]',form),...form.querySelectorAll('.suggest a')];
  entries[slideIndex(entries.indexOf(t),ev.key==='ArrowDown'?1:-1,entries.length)].focus();return;
 }
 if(t.closest('input,textarea,select')||!['ArrowLeft','ArrowRight'].includes(ev.key))return;
 const card=t.closest('.offer-card');
 if(card&&$('.photo[data-gallery]',card)){ev.preventDefault();rotateCard(card,ev.key==='ArrowRight'?1:-1);return}
 if($('.light')||t.closest('.hero')){ev.preventDefault();turn(ev.key==='ArrowRight'?1:-1)}
});
function rotateCard(card,step){
 const frame=$('.photo[data-gallery]',card);
 const tour=tours.find(x=>x.id===frame.dataset.gallery);
 if(!tour)return;
 const pics=view.gallery(tour),index=slideIndex(Number(frame.dataset.index||0),step,pics.length);
 frame.dataset.index=index;
 const img=$('img',frame);
 delete img.dataset.failed;
 img.src=offline?localImage(pics[index]):pics[index];
 $('.photoIndex',frame).textContent=(index+1)+' / '+pics.length;
 if(!media.matches)img.animate([{opacity:.55},{opacity:1}],{duration:200});
}
let suppress;
document.addEventListener('click',ev=>{
 if(suppress&&ev.detail&&suppress.area.contains(ev.target)&&performance.now()<suppress.until){
  ev.preventDefault();ev.stopImmediatePropagation();suppress=null;
 }
},true);
document.addEventListener('pointerdown',ev=>{
 suppress=null;
 const area=ev.target.closest('.photo[data-gallery],.hero,.light section');
 if(!area||!ev.isPrimary||ev.button||ev.target.closest('button,input,select,label')||area.matches('.hero')&&ev.target.closest('a'))return;
 gesture={area,id:ev.pointerId,x:ev.clientX,y:ev.clientY,width:area.clientWidth};
 if(area.dataset.gallery)ev.target.setPointerCapture(ev.pointerId);
});
document.addEventListener('pointercancel',()=>gesture=null);
document.addEventListener('pointerup',ev=>{
 if(!gesture||gesture.id!==ev.pointerId)return;
 const {area,x,y,width}=gesture;
 const step=swipeStep(ev.clientX-x,ev.clientY-y,width);
 gesture=null;
 if(!step)return;
 if(area.dataset.gallery){
  suppress={area,until:performance.now()+450};
  rotateCard(area.closest('.offer-card'),step);
 }else turn(step);
});
document.addEventListener('error',ev=>{
 const img=ev.target;
 if(img.tagName!=='IMG'||img.dataset.failed)return;
 img.dataset.failed='1';img.src=assets['/img/roma.webp']||'/img/roma.webp';
},true);
media.addEventListener?.('change',()=>{paused=media.matches||store('pause-motion')==='true';if($('.hero'))showSlide(slide)});
if('scrollRestoration'in history)history.scrollRestoration='manual';
window.addEventListener('popstate',()=>{
 if(offline&&renderedURL===location.href)return;
 const next=href();
 // Back and forward should restore the route without undoing the language choice.
 if(next.searchParams.get('lang')!==lang){
  const address=localURL(next.pathname+next.search);
  try{history.replaceState(history.state,'',address)}
  catch{if(offline)location.replace(address)}
 }
 load(true);
});
window.addEventListener('pagehide',remember);
load(false);
if(view.path==='/saved'&&saved.length&&!offline)load(true);
each('img',img=>{if(img.complete&&!img.naturalWidth)img.dispatchEvent(new Event('error'))});

// Keep the complete inquiry, including dates and party size, for either recipient.
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="https://wa.me/"]');
 if(!link||!settings.whatsapp2||link.hasAttribute('data-secondary')||link.closest('.recipientPicker'))return;
 event.preventDefault();
 event.stopPropagation();
 const picker=document.createElement('dialog');
 picker.className='recipientPicker';
 picker.setAttribute('aria-label','WhatsApp');
 const heading=document.createElement('h2');
 heading.textContent='WhatsApp';
 const cancel=document.createElement('button');
 cancel.type='button';
 cancel.textContent='×';
 cancel.setAttribute('aria-label',T('დახურვა'));
 cancel.onclick=()=>picker.close();
 picker.append(heading,cancel);
 const labels={ka:['მთავარი','მეორე ნომერი'],it:['Principale','Alternativo'],ru:['Основной','Дополнительный'],en:['Primary','Alternative']};
 [settings.whatsapp,settings.whatsapp2].forEach((num,i)=>{
  const choice=document.createElement('a');
  const dest=new URL(link.href);
  dest.pathname='/'+num.slice(1);
  choice.href=dest.href;
  choice.target='_blank';
  choice.rel='noopener noreferrer';
  choice.className=i?'btn outline':'btn';
  choice.textContent=(labels[lang]||labels.en)[i]+' · '+num.replace(/^(\+39)(\d{3})(\d{3})(\d{4})$/,'$1 $2 $3 $4');
  choice.onclick=()=>setTimeout(()=>picker.close(),0);
  picker.append(choice);
 });
 picker.onclose=()=>picker.remove();
 document.body.append(picker);
 picker.showModal();
 picker.querySelector('a').focus();
},true);
