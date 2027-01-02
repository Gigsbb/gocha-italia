import {ride,italyToday} from './journey.js';
import {flagImages} from './flags.js';
import {socialIcons} from './social-icons.js';
import {language,languages,localizedData,translator,languageLinks,chatText,countText} from './locales.js';
import marks from './marks.js';
import icons from 'embedded:icons';
import {chatLink} from './catalog.js';
import {groups as originalGroups,units as originalUnits} from './italy.js';

export const e=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
export const icon=(name,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${marks[name]?`<path d="${marks[name]}"/>`:icons[name]||icons.Compass}</svg>`;
export const action=(act,label,symbol,cls='round',text='',extra='')=>`<button type="button" class="${cls}" data-action="${act}" aria-label="${e(label)}" title="${e(label)}" ${extra}>${symbol?icon(symbol):''}${text}</button>`;
export const ext='target="_blank" rel="noopener noreferrer"';
const pic=(src,alt='',extra='loading="lazy"')=>src?`<img src="${e(src)}" alt="${e(alt)}" ${extra}>`:'';
const options=(list,value)=>Object.entries(list).map(([key,label])=>`<option value="${e(key)}"${key===value?' selected':''}>${e(label)}</option>`).join('');
const select=(key,label,items,value)=>`<label>${label}<select name="${key}">${options(items,value)}</select></label>`;
const uniq=list=>[...new Set(list.filter(Boolean))];
const cityNames={
 რომი:'roma rome рим კოლიზეუმი colosseum colosseo ვატიკანი vatican ტრევი trevi პანთეონი pantheon ტრასტევერე trastevere ავენტინი aventino',
 ვენეცია:'venice venezia венеция გონდოლა gondola სან მარკო san marco არხები canals',
 ფლორენცია:'florence firenze флоренция დუომო duomo ტოსკანა უფიცი uffizi',
 მილანი:'milan milano милан დუომო duomo შოპინგი',
 პოზიტანო:'positano amalfi ამალფი позитано амальфи სანაპირო coast',
 'კომოს ტბა':'como комо ბელაჯო bellagio ტბა lake lago',
 პიზა:'pisa пиза კოშკი tower torre',
 ტოსკანა:'tuscany toscana тоскана ღვინო wine სიენა siena ვენახები',
 ვერონა:'verona верона ჯულიეტა',
 ბოლონია:'bologna болонья',
 ნეაპოლი:'naples napoli неаполь პომპეი pompei ვეზუვი',
 'ჩინკვე ტერე':'cinque terre чинкве терре ლიგურია'
};
const serviceKeywords={
 car:'ტრანსფერი აეროპორტი აეროპორტიდან აეროპორტამდე მანქანა ავტომობილი მძღოლი დახვედრა ფიუმიჩინო ფუმიჩინო ჩამპინო ჩივიტავეკია პორტი transfer airport fiumicino ciampino fco cia car driver pickup civitavecchia port трансфер аэропорт машина водитель встреча фьюмичино чампино trasferimento aeroporto auto autista',
 tours:'ტური ტურები ერთდღიანი ექსკურსია გიდი tour tours day trip excursion guide тур туры экскурсия гид escursione guida',
 hotel:'სასტუმრო ნომერი განთავსება hotel stay room отель проживание alloggio',
 plane:'ბილეთი ფრენა ავიაბილეთი flight plane билет перелет volo'
};
const low=s=>String(s??'').toLowerCase().trim();
const contains=(q,...list)=>{
 const terms=low(q).split(/\s+/).filter(Boolean);
 if(!terms.length)return true;
 const hay=list.filter(Boolean).map(low).join(' ');
 return terms.every(term=>hay.includes(term));
};
const isStay=x=>x?.group==='stay';

const pathOf=x=>(x.group?'/tours/':'/blog/')+x.id;
const toDate=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const today=()=>toDate(new Date());
const validDate=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&d>=today()&&toDate(new Date(d+'T12:00'))===d?d:'';
export const priceInfo=x=>{
 const match=x?.price?.trim().match(/^(€|₾|\$)?\s*(\d+(?:[.,]\d{1,2})?)\s*(€|₾|\$|EUR|GEL|USD)?(?:\s*\/\s*(?:ადამიანი|პირი|ჯგუფი|ღამე))?$/i);
 if(!match||x.unit==='quote')return null;
 const symbol=(match[1]||match[3]||'€').toUpperCase();
 return {amount:Math.round(Number(match[2].replace(',','.'))*100),symbol:({EUR:'€',GEL:'₾',USD:'$'})[symbol]||symbol};
};
export function total(x,people,nights){
 const info=priceInfo(x);
 if(!info)return '';
 const count=x.unit==='group'?1:x.unit==='night'?nights:people;
 return (info.amount*count/100).toLocaleString('en-US',{maximumFractionDigits:2})+' '+info.symbol;
}
export const svcIcon={tours:'MapPinned',plane:'Plane',car:'CarFront',hotel:'BedDouble',ticket:'Ticket',food:'Utensils',wine:'Wine',guide:'Landmark',photo:'Camera',map:'Map'};
export function portal(model,url,saved=[]){
 const lang=language(url.searchParams.get('lang')||model.lang);
 const data=localizedData(model.data,lang);
 const {settings:s,tours,services,posts,slides,faq}=data;
 const T=translator(lang),[sendHint,confirmHint,openApp,upTo]=chatText(lang,s.whatsapp?'WhatsApp':'Messenger');
 const duration=x=>countText(lang,x.days,isStay(x)?'night':'day');
 const groups=Object.fromEntries(Object.entries(originalGroups).map(([k,v])=>[k,T(v)]));
 const unit=x=>lang==='ka'?({person:'ერთ ადამიანზე',group:'მთელ ჯგუფზე',night:'ერთი ღამე'})[x.unit]:T(originalUnits[x.unit]);
 const native=new Map();
 for(const k of ['tours','posts','services'])data[k].forEach((item,i)=>native.set(item,model.data[k][i]));
 function variants(x,field){
  const row=native.get(x);
  return [row[field],...Object.values(row.translations||{}).map(v=>v[field])].filter(Boolean);
 }
 const area=(k,v)=>v?tours.find(x=>variants(x,k).includes(v))?.[k]||v:'';
 const cityMatches=(q,city)=>tours.some(x=>x.city===city&&contains(q,cityNames[native.get(x).city],...variants(x,'city')));

 const transfer=services.find(x=>x.id==='car');
 const onlyDay=tours.length>0&&tours.every(x=>!isStay(x)&&x.days===1);
 const path=url.pathname.replace(/\/+$/,'')||'/';
 const query=Object.fromEntries(url.searchParams);
 if(query.group==='stay'&&!tours.some(isStay))delete query.group;
 for(const key of ['city','region'])if(query[key])query[key]=area(key,query[key]);
 const date=validDate(query.date),people=Math.min(50,Math.max(1,parseInt(query.people)||2));
 const all=[...tours,...posts];
 const current=all.find(x=>pathOf(x)===path);
 const service=services.find(x=>path==='/services/'+x.id);
 const formatPhone=n=>n?.replace(/^(\+39)(\d{3})(\d{3})(\d{4})$/,'$1 $2 $3 $4');
 const number=formatPhone(s.whatsapp);
 const secondary=s.whatsapp2?`<a href="tel:${s.whatsapp2}">${icon('Phone')}${formatPhone(s.whatsapp2)}</a><a href="https://wa.me/${s.whatsapp2.slice(1)}" data-secondary ${ext}>${icon('wa')}WhatsApp · ${T('მეორე ნომერი')}</a>`:'';
 const msg=number?'WhatsApp':'Messenger', mark=number?'wa':'ms';
 const cities=uniq(tours.map(x=>x.city));
 const shortlist=saved.map(key=>all.find(x=>saveKey(x)===key)).filter(Boolean);
 const savedTitle=shortlist.map(x=>x.title).join(', ');
 const context=current?.title||service?.title||(path==='/saved'?savedTitle:'');
 const chat=(subject='',date='',n='')=>number?chatLink(s.whatsapp,subject,date,n,lang):s.messenger;
 const baseChat=number?'https://wa.me/'+s.whatsapp.slice(1):s.messenger;
 const phone=(cls='')=>number?`<a class="${cls}" href="tel:${s.whatsapp}">${icon('Phone')}${number}</a>`:'';
 const contact=(cls='',label=msg,subject=context,when='',n='')=>`<a class="${cls}" href="${e(chat(subject,when,n))}" ${ext} aria-label="${msg}"><span class="contactIcon">${icon(mark)}</span>${label}</a>`;
 const request=(label=T('ტურის მოთხოვნა'),cls='btn')=>action('quote',label,'Send',cls,label);
 const navItems=[['/',T('მთავარი')],['/tours',T('ტურები')],transfer&&services.length===2?['/services/car',transfer.title]:['/services',T('სერვისები')],['/about',s.aboutHeading],['/blog',T('ბლოგი')],['/contact',T('კონტაქტი')]];
 const active=p=>path===p||(p!=='/'&&path.startsWith(p+'/'))?' aria-current="page"':'';
 const nav=navItems.map(([p,l])=>`<a href="${p}"${active(p)}>${e(l)}</a>`).join('');
 const menu=()=>`<nav class="menuLinks">${nav}<a href="/saved">${T('რჩეულები')} (${shortlist.length})</a>${adminLink()}</nav>${contact('btn wide')}`;
 const adminLink=()=>model.adminPath?`<a href="${e(model.adminPath)}">${T('მართვის პანელი')}</a>`:'';
 const flag=code=>`<img class="countryFlag" src="${flagImages[code]}" width="20" height="20" alt="">`;
 function header(){
  return `<header><div class="wrap top">
   <a class="brand${s.logo==='/img/roma-transfer.jpg'||s.logo==='/img/gocha.jpg'?'':' custom'}" href="/">${pic(s.logo,s.brand,'')}</a>
   <nav aria-label="${T('მთავარი მენიუ')}">${nav}</nav>
   <div class="tools">
    <div class="language">
     <button id="language" type="button" aria-expanded="false" aria-controls="languageList" value="${lang}" aria-label="${T('ენა')} · ${languages[lang]}">
      ${flag(lang)}<span>${lang.toUpperCase()}</span>${icon('ChevronDown',16)}
     </button>
     <div id="languageList" role="group" aria-label="${T('ენა')}" hidden>
      ${Object.entries(languages).map(([code,name])=>`<button type="button" data-locale="${code}" lang="${code}" aria-pressed="${code===lang}">${flag(code)}<span>${name}</span>${code===lang?icon('Check',16):''}</button>`).join('')}
     </div>
    </div>
    ${action('theme',T('ღია ან მუქი თემა'),'Moon')}
    ${action('search',T('ძებნა'),'Search','round quick')}
    <a class="round favorite" aria-label="${T('რჩეულები')}" href="/saved"${active('/saved')}>${icon('Heart')}<span data-count${shortlist.length?'':' hidden'}>${shortlist.length}</span></a>
    ${contact('btn topChat')}
    ${action('menu',T('მენიუ'),'Menu','round hamburger')}
   </div>
  </div></header>`;
 }
 const bar=()=>`<div class="tabs">
   <a href="/"${active('/')}>${icon('House')}${T('მთავარი')}</a><a href="/tours"${active('/tours')}>${icon('Compass')}${T('ტურები')}</a>
   ${contact('bubble',T('მიწერა'))}
   <a href="${transfer?'/services/car':'/services'}"${active(transfer?'/services/car':'/services')}>${icon('CarFront')}${T('ტრანსფერი')}</a>
   ${action('menu',T('მენიუ'),'Menu','tab',T('მენიუ'))}
 </div>`;
 const social=(mode='mono')=>{
  const list=[
   ...(s.whatsapp?[['wa','whatsapp',baseChat,'WhatsApp']]:[]),
   ['fb','facebook',s.facebook,'Facebook'],
   ['ms','messenger',s.messenger,'Messenger'],
   ...(s.instagram?[['Instagram','instagram',s.instagram,'Instagram']]:[]),
   ...(s.tiktok?[['Music2','tiktok',s.tiktok,'TikTok']]:[])
  ].filter(([,,href])=>href);
  if(mode==='dock')return list.map(([,kind,href,label])=>`<a class="socialBtn" data-social="${kind}" href="${e(href)}" aria-label="${label}" title="${label}" ${ext}><img class="socialImg" src="${socialIcons[kind]}" width="28" height="28" alt=""></a>`).join('');
  return list.map(([sym,kind,href,label])=>`<a class="socialMono" data-social="${kind}" href="${e(href)}" aria-label="${label}" title="${label}" ${ext}>${icon(sym,18)}</a>`).join('');
 };
 function footer(){
  return `<footer><div class="wrap"><div class="footGrid"><div>${pic(s.logo,s.brand)}<p>${T('ტრანსფერები და ერთდღიანი ტურები იტალიაში ქართულად.')}</p><div class="socialMonoRow">${social('mono')}</div></div>
   <div><p class="footTitle">${T('მოგზაურობა')}</p><a href="/tours">${T('იტალიის ტურები')}</a><a href="/tours?group=walk">${T('ექსკურსიები')}</a><a href="/destinations">${T('მიმართულებები')}</a><a href="/saved">${T('რჩეულები')}</a></div>
   <div><p class="footTitle">${e(s.brand)}</p>${navItems.slice(2).map(([p,l])=>`<a href="${p}">${e(l)}</a>`).join('')}${adminLink()}</div>
   <div><p class="footTitle">${T('დაგვიკავშირდი')}</p><p>${icon('MapPin')}${e(s.address)}</p>${phone()}<a href="${e(baseChat)}" ${ext}>${icon(mark)}${msg}</a>${secondary}</div></div>
   <div class="copyright">© ${new Date().getFullYear()} ${e(s.brand)}<span class="flag"></span></div></div></footer>
   ${contact('waLink floatChat','') }${bar()}<dialog id="overlay" aria-label="${T('დამატებითი ინფორმაცია')}"></dialog><div role="status" id="notice"></div>`;
 }
 function find(q,x,deep=true){
  if(!low(q))return true;
  const primary=[...['city','region','title','category'].flatMap(f=>variants(x,f)),cityNames[native.get(x).city],groups[x.group],x.group?'იტალია italia italy италия ტური tour тур':'ბლოგი სტატია blog блог'];
  if(contains(q,...primary))return true;
  return deep&&contains(q,...['overview','body'].flatMap(f=>variants(x,f)));
 }
 function suggestions(q){
  const queryText=low(q);
  const matchedServices=services.filter(x=>contains(q,...variants(x,'title'),...variants(x,'body'),serviceKeywords[x.icon]));
  const matchedCities=cities.filter(c=>cityMatches(q,c));
  const primaryItems=all.filter(x=>find(q,x,false));
  const deepItems=queryText?all.filter(x=>!primaryItems.includes(x)&&find(q,x,true)):[];
  const items=[
   ...matchedServices.map(x=>[serviceURL(x),x.title,svcIcon[x.icon],T('სერვისი')]),
   ...matchedCities.slice(0,3).map(c=>['/tours?group=all&city='+encodeURIComponent(c),c,'MapPin',T('მიმართულება')]),
   ...[...primaryItems,...deepItems].map(x=>[pathOf(x),x.title,isStay(x)?'BedDouble':x.group?'Compass':'BookOpen',isStay(x)?T('განთავსება'):x.group?T('ტური'):T('ბლოგი')])
  ];
  return items.slice(0,8).map(([p,label,i,kind])=>`<a href="${p}">${icon(i)}<span>${e(label)}</span><small>${kind}</small></a>`).join('')||`<p>${T('ვერ მოიძებნა. სცადე სხვა ქალაქი.')}</p><a href="/tours">${T('ყველა ტური')}</a>`;
 }
 const searchBox=(modal=false)=>`<form data-search class="searchBox${modal?' modalSearch':''}" autocomplete="off">
   ${modal?'':`<span class="searchPrompt">${T('სად?')}</span>`}
   <div class="searchRow">
    <label class="searchField">${icon('MapPin',18)}<input name="q" type="search" enterkeyhint="search" maxlength="100" placeholder="${T('ქალაქი, ტური ან ტრანსფერი')}" aria-label="${T('მიმართულება')}" aria-expanded="false"></label>
    <button class="btn" aria-label="${T('ძებნა')}">${icon('Search',18)}<span>${T('ძებნა')}</span></button>
   </div>
   <div class="suggest" aria-live="polite" ${modal?'':'hidden'}>${modal?suggestions(''):''}</div>
  </form>`;
 function hero(){
  return `<section class="hero" aria-label="${T('იტალიის ხედები')}" aria-roledescription="${T('კარუსელი')}">
   <div class="scenes">${slides.map((x,i)=>pic(x.image,x.title,`class="scene" aria-hidden="${i>0}" ${i?'fetchpriority="low"':'fetchpriority="high"'}`)).join('')}</div>
   <div class="wrap heroBody"><div class="welcome">${e(s.welcome)}</div>
   <h1>${e(s.firstLine)} <em>${e(s.secondLine)}</em></h1><p>${e(s.slogan)}</p>
   ${searchBox()}
   <div class="contactRow">${request(T('ტურის მოთხოვნა'),'textLink') }${phone()}${contact()}</div></div>
   ${slides.length>1?['Left','Right'].map((dir,i)=>action(i?'next':'prev',i?T('შემდეგი ფოტო'):T('წინა ფოტო'),'Chevron'+dir,'round edge '+dir)).join(''):''}
   <div class="wrap sceneTools"><div class="dots">${slides.length>1?slides.map((x,i)=>action('slide',x.title,'','dot','',`data-index="${i}" aria-pressed="${!i}"`)).join('')+(s.auto?action('pause',T('შეჩერება'),'Pause','pause'):''):''}</div><span>${icon('MapPin')}<b>${e(slides[0].title)}</b></span></div>
  </section>`;
 }
 const serviceURL=x=>x.id==='hotel'&&stays.length&&x.action==='contact'?'/tours?group=stay':x.action==='catalog'?'/tours':'/services/'+x.id;
 function strip(){
  const tourService=services.find(x=>x.id==='tours');
  const list=[
   transfer&&['CarFront',transfer.title,serviceURL(transfer)],
   tourService&&['MapPinned',onlyDay?T('ერთდღიანი ტურები'):T('ტურები'),serviceURL(tourService)],
   ['BookOpenText',T('ბლოგი'),'/blog'],
   ['Phone',T('კონტაქტი'),'/contact']
  ].filter(Boolean);
  return `<div class="wrap"><div class="serviceBar" aria-label="${e(s.servicesHeading)}">${list.map(([symbol,label,p])=>`<a href="${p}">${icon(symbol,28)}<span>${e(label)}</span></a>`).join('')}</div></div>`;
 }
 function saveKey(x){return x.group?x.id:'blog:'+x.id}
 const heart=x=>action('save',T('რჩეული'),'Heart','round like','',`data-key="${e(saveKey(x))}" aria-pressed="${saved.includes(saveKey(x))}"`);
 function card(x,params={}){
  const article=!x.group,stay=isStay(x);
  const meta=article?[]:[stay?['BedDouble',T('ნომერი')]:['Clock3',duration(x)],...(x.region?[['Map',x.region]]:[]),['CalendarDays',T('თარიღი შეთანხმებით')]];
  const url=pathOf(x)+carry(params);
  const count=article?1:1+x.gallery.length;
  const controls=count>1?[-1,1].map(step=>action('rotateCard',T(step<0?'წინა ფოტო':'შემდეგი ფოტო')+' · '+x.title,step<0?'ChevronLeft':'ChevronRight','round cardArrow','',`data-step="${step}"`)).join(''):'';
  return `<article class="offer-card${article?' article':''}">
    <a href="${e(url)}"><div class="photo"${controls?` data-gallery="${e(x.id)}"`:''}>${pic(x.image,x.title)}
     ${controls?`<span class="photoIndex" aria-live="polite" aria-atomic="true">1 / ${count}</span>`:''}
     ${x.group==='walk'?`<span class="agency">${pic(s.logo)}${e(s.brand)}</span>`:''}
     <span class="loc">${icon(article?'BookOpen':'MapPin',16)}${e(x.city||x.category||T('იტალია'))}</span></div>
     <div class="cardBody"><h3>${e(x.title)}</h3>
     ${article?`<span class="read">${T('წაიკითხე')} ${icon('ArrowRight')}</span>`:`<div class="metadata">${meta.map(([i,t])=>`<span${i==='CalendarDays'?' class="dateNote"':''}>${icon(i,16)}${e(t)}</span>`).join('')}</div>
     <div class="cost"><span>${x.price&&x.unit!=='quote'?unit(x):T('ფასი')}</span><strong>${e(x.price||T('შეთანხმებით'))}</strong></div>`}
     </div></a>${controls}${heart(x)}${article?'':contact('cardChat',msg,x.title,params.date,params.people)}
    </article>`;
 }
 const grid=(items,params={})=>`<div class="grid">${items.map(x=>card(x,params)).join('')}</div>`;
 function carry(params){
  const search=new URLSearchParams();
  for(const key of ['date','people'])if(params[key])search.set(key,params[key]);
  return search.size?'?'+search:'';
 }
 const more=(url,text=T('ყველას ნახვა'),cls='more')=>`<a class="${cls}" href="${url}">${text}${icon('ArrowRight')}</a>`;
 const head=(title,symbol,url)=>`<div class="sectionHead"><h2>${symbol?icon(symbol):''}${e(title)}</h2>${url?more(url,url==='/blog'?T('ყველა სტატია'):T('ყველას ნახვა')):''}</div>`;
 const center=(pre,title,sub='')=>`<div class="center"><small>${e(pre)}</small><h2>${e(title)}</h2>${sub?`<p>${e(sub)}</p>`:''}</div>`;
 function collection(k,title,symbol,pre,sub,limit=4){
  const items=k==='blog'?posts:tours.filter(x=>x.group===k);
  if(!items.length)return '';
  const url=k==='blog'?'/blog':k==='tour'?'/tours':'/tours?group='+k;
  return `<section class="wrap block">${pre?center(pre,title,sub):head(title,symbol,url)}${grid(items.slice(0,limit))}${pre?more(url,k==='blog'?T('ყველა სტატია'):T('ყველას ნახვა'),'btn outline all'):''}</section>`;
 }
 const tile=(label,src,href,count)=>`<a class="tile" href="${href}">${pic(src)}<span>${e(label)}${count?`<small>${countText(lang,count,'offer')}</small>`:''}</span></a>`;
 function tiles(limit){
  return `<div class="grid places">${cities.slice(0,limit).map(c=>{
   const list=tours.filter(x=>x.city===c),x=list[0];
   return tile(c,x.gallery[0]||x.image,'/tours?group=all&city='+encodeURIComponent(c),list.length);
  }).join('')}</div>`;
 }
 function regions(){
  const list=uniq(tours.map(x=>x.region)).slice(0,6);
  const secondBtn=stays.length?`<a class="btn outline" href="/tours?group=stay">${T('სასტუმროები')}</a>`:services.some(x=>x.id==='car')?`<a class="btn outline" href="/services/car">${T('ტრანსფერი')}</a>`:'';
  return `<section class="wrap block"><div class="showcase"><div><small>${T('რეგიონები')}</small><h2>${T('აღმოაჩინე იტალია')}</h2><p>${T('აირჩიე რეგიონი და ნახე ერთდღიანი ტურები.')}</p><div class="flex"><a class="btn" href="/tours">${T('ტურები')}</a>${secondBtn}</div></div>
  <div class="mosaic">${list.map(r=>tile(r,tours.find(x=>x.region===r).image,'/tours?group=all&region='+encodeURIComponent(r))).join('')}</div></div></section>`;
 }
 const stays=tours.filter(isStay);
 const stayGrid=city=>grid(stays.filter(x=>!city||x.city===city).slice(0,8));
 function hotels(){
  return !stays.length?'':`<section class="soft"><div class="wrap block">${center(T('სასტუმროები და B&B'),T('სად დავრჩეთ იტალიაში?'),T('აირჩიე უბანი და მოგვწერე, როდის ჩამოდიხარ. გავარკვევთ, სად არის თავისუფალი ნომერი და რა ღირს ღამის გათევა.'))}
   <div class="chips">${['',...uniq(stays.map(x=>x.city))].map(c=>action('stay',c||T('ყველა'),'','chip',e(c||T('ყველა')),`data-city="${e(c)}" aria-pressed="${!c}"`)).join('')}</div>
   <div id="stays">${stayGrid('')}</div>${more('/tours?group=stay',T('ყველა ვარიანტი'),'btn outline all')}</div></section>`;
 }
 function trust(){
  return `<section class="wrap block trust">${questions()}<div class="banner"><div><h2>${T('ვერ იპოვე სასურველი ტური?')}</h2><p>${T('მოგვწერე თარიღები და ერთად შევადგინოთ მარშრუტი.')}</p></div><div class="flex">${request()}${phone()}${contact()}</div></div></section>`;
 }
 const questions=()=>faq.length?`<div class="faq"><h2>${e(s.faqHeading)}</h2>${faq.map(x=>`<details><summary>${e(x.title)}${icon('ChevronDown')}</summary><p>${e(x.body)}</p></details>`).join('')}</div>`:'';
 function guide(){
  const years=Number(s.guideYears);
  const age=years?{
   ka:`${years} წელია იტალიაში ვცხოვრობ`,
   en:`${years} ${years===1?'year':'years'} in Italy`,
   it:`${years} ${years===1?'anno':'anni'} in Italia`,
   ru:`${years} ${years%100>=11&&years%100<=14?'лет':years%10===1?'год':[2,3,4].includes(years%10)?'года':'лет'} в Италии`
  }[lang]:'';
  const benefits=[age,T('ქართულად გესაუბრები'),T('შენზე მორგებული მარშრუტი'),T('აეროპორტში დაგხვდები')].filter(Boolean);
  const generated=s.guideImage==='/img/guide.webp';
  return `<section class="wrap meetGuide" aria-labelledby="guideHeading">
   <figure>${pic(s.guideImage,generated?T('AI ილუსტრაცია'):s.guideTitle)}${generated?`<figcaption>${T('AI ილუსტრაცია')}</figcaption>`:''}</figure>
   <div><h2 id="guideHeading">${e(s.guideTitle)}</h2>
    <p>${e(s.guideIntro)}</p>
    <ul>${benefits.map(label=>`<li>${icon('CircleCheck',16)}${e(label)}</li>`).join('')}</ul>
    <div class="flex">${contact('btn',number?T('მომწერე WhatsApp-ზე'):msg)}${phone('btn outline')}</div>
   </div>
  </section>`;
 }
 function transferSpotlight(){
  const car=transfer;
  if(!car)return '';
  return `<section class="wrap block"><div class="transferCard" aria-labelledby="transferHeading">
   <div class="transferPhoto">${pic('/img/it3.webp')}</div>
   <div class="transferCopy">
    <h2 id="transferHeading">${icon('CarFront')}${e(car.title)}</h2>
    <p>${e(car.body)}</p>
    ${car.price?`<strong>${e(car.price)}</strong>`:''}
   </div>
   <div class="transferActions">
    <a class="btn" href="/services/car">${icon('Send',18)}${T('ტრანსფერის მოთხოვნა')}</a>
    ${contact('btn outline',number?T('მომწერე WhatsApp-ზე'):msg,car.title)}
   </div>
  </div></section>`;
 }
 function home(){
  return hero()+strip()+collection('tour',s.popularHeading,'Compass')+transferSpotlight()+collection('season',groups.season,'Sun')+
  collection('walk',T('რომი გოჩასთან ერთად'),'',T('ექსკურსიები'),T('საიდან დავიწყოთ გასეირნება — ავენტინის ბორცვიდან, ტრევის შადრევნიდან თუ კოლიზეუმიდან?'))+
  collection('coast',groups.coast,'Waves')+
  guide()+collection('blog',s.blogHeading,'BookOpenText')+
  collection('route',T('რამდენიმე ქალაქი ერთ ტურში'),'',T('მარშრუტები'),T('შეარჩიე ქალაქები და გადაწყვიტე, სად რამდენი დღე გინდა გაატარო.'))+
  (cities.length?`<section class="soft"><div class="wrap block">${center(T('მიმართულებები'),T('სად წავიდეთ?'))}${tiles(12)}${more('/destinations',T('ყველა მიმართულება'),'btn outline all')}</div></section>`+regions():'')+hotels()+trust();
 }

 const heading=(label,parent='',href='/tours')=>`<div class="crumbs">${action('back',T('უკან'),'ArrowLeft','textLink',T('უკან'))}<a href="/">${T('მთავარი')}</a>${parent?`${icon('ChevronRight')}<a href="${href}">${e(parent)}</a>`:''}${icon('ChevronRight')}<span>${e(label)}</span></div>`;
 const categories={all:T('ყველა კატეგორია'),...Object.fromEntries(Object.entries(groups).filter(([k])=>tours.some(x=>x.group===k))),...(posts.length?{blog:T('ბლოგი')}:{})};
 function filtered(q){
  const result=all.filter(x=>{
   const price=priceInfo(x);
   return (!q.group||q.group==='all'||(q.group==='trips'&&x.group&&!isStay(x))||q.group===(x.group||'blog'))&&(!q.city||q.city===x.city)&&(!q.region||x.region===q.region)&&find(q.q,x)&&
   (!q.min||price&&price.symbol==='€'&&price.amount>=Number(q.min)*100)&&
   (!q.max||(q.max==='ask'?!x.price:price&&price.symbol==='€'&&price.amount<=Number(q.max)*100));
  });
  if(q.sort==='az')result.sort((a,b)=>a.title.localeCompare(b.title,lang));
  if(['asc','desc'].includes(q.sort))result.sort((a,b)=>{
   const amount=x=>priceInfo(x)?.symbol==='€'?priceInfo(x).amount:null;
   const p=amount(a),r=amount(b);
   return p==null||r==null?Number(p==null)-Number(r==null):(p-r)*(q.sort==='asc'?1:-1);
  });
  return result;
 }
 function empty(saved=false){
  return `<div class="empty">${icon(saved?'Heart':'SearchX')}<h2>${saved?T('რჩეულები ჯერ ცარიელია'):T('შედეგი ვერ მოიძებნა')}</h2><p>${saved?T('ტურის ან სტატიის შესანახად გულს დააჭირე.'):T('სცადე სხვა ქალაქის სახელი ან შეცვალე ფილტრები.')}</p>
  <div class="flex"><a class="btn" href="/tours">${T('ყველა ტური')}</a>${cities.slice(0,3).map(c=>`<a class="chip" href="/tours?city=${encodeURIComponent(c)}">${e(c)}</a>`).join('')}</div></div>`;
 }
 function results(q){
  const list=filtered(q);
  const meta=[q.date?e(q.date):'',q.people?countText(lang,q.people,'passenger'):''].filter(Boolean).join(' · ');
  return `${meta?`<p class="matches" role="status">${meta}</p>`:''}${list.length?grid(list,q):empty()}`;
 }
 const catTitle=q=>q.city||q.region||(onlyDay&&q.group==='trips'?T('ერთდღიანი ტურები'):'')||(q.group==='all'?T('ყველა შეთავაზება'):Object.hasOwn(categories,q.group)?categories[q.group]:T('ტურები იტალიაში'));
 function catalog(){
  const q={...query,group:query.group||'trips',date,people:query.people?people:''};
  const customMax=Number(q.max)>0&&!['50','100','200','500'].includes(q.max)?{[q.max]:Number(q.max)+' €'}:{};
  const from=list=>Object.fromEntries(uniq(list).map(v=>[v,v]));
  const totalMatches=filtered(q).length;
  return `${heading(T('ტურები'))}
   <div class="catBar">
    <div class="catHeading"><h1 id="catTitle">${e(catTitle(q))}</h1><span class="catCount" id="catCount" role="status">${countText(lang,totalMatches,'result')}</span></div>
    <form id="filters" class="filters">
     <label class="catSearch">${icon('Search',16)}<input type="search" aria-label="${T('ძებნა')}" placeholder="${T('ქალაქი ან ტური')}" name="q" value="${e(q.q)}" maxlength="100"></label>
     <button class="filterToggle" type="button" data-action="filters">${icon('Settings2',16)}${T('ფილტრები')}<span></span></button>
     <div class="catHidden" hidden>
      <input type="hidden" name="min" value="${e(q.min||'')}">
      ${select('group',T('კატეგორია'),{trips:T('ყველა ტური'),...categories},q.group)}
      ${select('city',T('ქალაქი'),{'':T('ყველა ქალაქი'),...from(cities)},q.city)}
      ${select('region',T('რეგიონი'),{'':T('ყველა რეგიონი'),...from(tours.map(x=>x.region))},q.region)}
      ${select('max',T('ფასი'),{'':T('ყველა ფასი'),'50':(lang==='ka'?'50 €-მდე':upTo+' 50 €'),'100':(lang==='ka'?'100 €-მდე':upTo+' 100 €'),'200':(lang==='ka'?'200 €-მდე':upTo+' 200 €'),'500':(lang==='ka'?'500 €-მდე':upTo+' 500 €'),...customMax,ask:T('შეთანხმებით')},q.max||'')}
      ${select('sort',T('დალაგება'),{'':T('პოპულარული'),asc:T('ჯერ იაფი'),desc:T('ჯერ ძვირი'),az:T('ანბანით')},q.sort)}
      ${date?`<input type="hidden" name="date" value="${date}">`:''}${q.people?`<input type="hidden" name="people" value="${people}">`:''}
     </div>
    </form>
   </div>
   ${cities.length?`<div class="cityChips" role="group" aria-label="${T('ქალაქი')}"><button type="button" class="cityChip" data-city-chip="" aria-pressed="${!q.city}">${T('ყველა')}</button>${cities.map(c=>`<button type="button" class="cityChip" data-city-chip="${e(c)}" aria-pressed="${q.city===c}">${e(c)}</button>`).join('')}</div>`:''}
   ${q.group==='stay'?`<div class="stayCall"><p>${T('ფოტოები მხოლოდ ნიმუშია. ნომერს ქალაქისა და თარიღების მიხედვით შეგირჩევთ.')}</p>${services.find(x=>x.id==='hotel')?`<a class="btn" href="/services/hotel">${T('ნომრის მოთხოვნა')}</a>`:request(T('ნომრის მოთხოვნა'))}</div>`:''}
   <h2 class="srOnly">${T('ტურები')}</h2><div id="activeFilters"></div><div id="results">${results(q)}</div>`;
 }
 const gallery=x=>[x.image,...x.gallery];
 function album(x){
  const list=gallery(x);
  return `<div class="album layout${Math.min(list.length,5)}">${list.slice(0,5).map((src,i)=>`<button data-photo="${i}" aria-label="${T('ფოტო')} ${i+1}">${pic(src,x.title,i?'':'fetchpriority="high"')}</button>`).join('')}
  <button class="photoCount" data-photo="0">${icon('Grid2X2')}${T('ყველა ფოტო')} (${list.length})</button></div>`;
 }
 function lightbox(index){
  const list=gallery(current);
  return `<div class="light"><div><b aria-live="polite">${index+1} / ${list.length}</b>${action('close',T('დახურვა'),'X')}</div>
  <section>${list.length>1?action('prev',T('წინა ფოტო'),'ChevronLeft'):''}${pic(list[index],current.title,'class="full"') }${list.length>1?action('next',T('შემდეგი ფოტო'),'ChevronRight'):''}</section>
  <div class="thumbnails">${list.map((src,i)=>`<button data-photo="${i}" aria-label="${T('ფოტო')} ${i+1}" aria-pressed="${index===i}">${pic(src)}</button>`).join('')}</div></div>`;
 }
 function steps(x){
  const stay=isStay(x),post=!x.group;
  const blocks=x.body.trim().split(/\n\s*\n/);
  return `<section class="program${post?' prose':''}">${post?'':`<h2>${stay?T('როგორ შევარჩიოთ ნომერი'):T('ტურის პროგრამა')}</h2>`}${blocks.map((part,i)=>{
   const [title,...rest]=part.split('\n');
   const slot=j=>Math.min(x.days,j+1);
   const day=!post&&!stay&&x.days>1&&slot(i)!==slot(i-1)?slot(i):0;
   const headingTag=post?'h2':'h3';
   return `<div>${day?`<small>${T('დღე')} ${day}</small>`:''}${rest.length?`<${headingTag}>${e(title)}</${headingTag}>`:''}<p>${e(rest.join('\n')||title)}</p></div>`;
  }).join('')}</section>`;
 }
 function checks(x){
  const column=(title,lines,sym)=>`<div><h3>${title}</h3>${lines.split('\n').filter(Boolean).map(l=>`<p>${icon(sym)}${e(l)}</p>`).join('')}</div>`;
  return `<section class="checks">${column(x.included?T('ფასში შედის'):T('რას შევათანხმებთ წინასწარ'),x.included||(isStay(x)?[T('ნომრის ტიპი'),T('სტუმრების რაოდენობა'),T('შესვლის და გასვლის დრო')].join('\n'):[T('მარშრუტი და ხანგრძლივობა'),T('შეხვედრის ადგილი'),T('ჯგუფის ზომა')].join('\n')),'Check')}
   ${column(x.excluded?T('ფასში არ შედის'):T('რა უნდა დავაზუსტოთ'),x.excluded||(isStay(x)?[T('საუზმე'),T('ქალაქის გადასახადი'),T('გაუქმების პირობები')].join('\n'):[T('შესასვლელი ბილეთები'),T('ტრანსპორტის საფასური'),T('კვება')].join('\n')),'Info')}</section>`;
 }
 const counter=(name,label,value)=>`<div class="quantity"><span>${label}</span><div>${action('minus',T('შემცირება'),'Minus','round')}<input name="${name}" aria-label="${label}" readonly value="${value}">${action('plus',T('დამატება'),'Plus','round')}</div></div>`;
 const dateControl=(name,value='')=>`<span class="dateControl">
  <input type="date" min="${today()}" name="${name}" value="${e(value)}">
  <span aria-hidden="true">${icon('CalendarDays')}<span data-date-label>${value?value.split('-').reverse().join('.'):T('დღე.თვე.წელი')}</span></span>
 </span>`;
 const guestFields=`<div class="requestPair">
  <label>${T('სახელი')} *<input type="text" name="guestName" autocomplete="name" maxlength="90" required pattern=".*\\S.*"></label>
  <label>${T('ტელეფონი')} *<input type="tel" name="guestPhone" autocomplete="tel" maxlength="26" required placeholder="+…" pattern="\\+?(?:[ \\(\\)\\-]*[0-9]){7,15}[ \\(\\)\\-]*"></label>
 </div>`;
 const party=n=>`<div class="requestPair party">${counter('people',T('ზრდასრული'),n)}${counter('children',T('ბავშვი (0–18)'),0)}</div>`;
 const sendButton=`<button class="btn wide sendOffer">${icon('Send')}${number?T('გაგზავნა WhatsApp-ზე'):T('შეტყობინების ნახვა')}</button>
   <small>${number?T('WhatsApp-ში გაიხსნება მზა შეტყობინება. დააჭირე „გაგზავნას“.'):sendHint}</small>`;
 const bill=(x,n=people,nights=x?.days||1)=>priceInfo(x)?`<div class="sum">${T('ჯამი')} <strong data-total>${total(x,n,nights)}</strong></div>`:'';
 function booking(x){
  const priceDate=x.price&&/^\d{4}-\d{2}-\d{2}$/.test(x.priceDate)?x.priceDate.split('-').reverse().join('.'):'';
  const priceQuery=chat(x.title+' · '+T('გთხოვთ, დამიდასტუროთ მიმდინარე ფასი.'),date,people);
  return `<aside class="booking offerBox">
   <h2>${e(x.price||T('ფასი შეთანხმებით'))}</h2>
   ${x.price&&x.unit!=='quote'?`<p>${unit(x)}</p>`:''}
   ${date?`<p class="chosenDate">${icon('CalendarDays')}<span data-date-label>${date.split('-').reverse().join('.')}</span></p>`:''}
   ${query.people?bill(x,people):''}
   <div class="offerActions">
    <button type="button" class="btn wide" data-action="quote">${icon('Send')}${T('მოითხოვე შეთავაზება')}</button>
    <div class="options">${number?`<a href="tel:${e(s.whatsapp)}">${icon('Phone')}${T('დარეკვა')}</a>`:''}${contact('',msg,x.title,date,people)}</div>
   </div>
   ${priceDate?`<strong>${icon('CalendarDays')}${T('ფასი განახლდა')} · ${priceDate}</strong>`:''}
   <p>${x.price?T('ფასი შეიძლება შეიცვალოს. გამგზავრებამდე გადაამოწმე გოჩასთან.'):T('თარიღსა და საბოლოო ფასს გოჩა დაგიდასტურებს.')}</p>
   ${x.price?`<a class="priceQuery" href="${e(priceQuery)}" ${ext}>${icon(mark)}${T('ფასის გადამოწმება')}</a>`:''}
  </aside>`;
 }
 function detail(x){
  const post=!x.group,stay=isStay(x);
  const category=post?T('ბლოგი'):stay?T('განთავსება'):T('ტურები');
  const list=(post?posts:tours).filter(y=>x.id!==y.id).sort((a,b)=>Number(b.group===x.group)-Number(a.group===x.group)||Number(b.region===x.region)-Number(a.region===x.region));
  return `${heading(x.title,category,post?'/blog':stay?'/tours?group=stay':'/tours')}${album(x)}
   ${stay?`<p class="note">${T('ფოტოები საილუსტრაციოა. კონკრეტულ ნომერს თარიღისა და ბიუჯეტის მიხედვით შეგირჩევთ.')}</p>`:''}
   <div class="detail"><article>
    <div class="organizer"><a href="/about">${pic(s.logo,s.brand)}${e(s.brand)}</a>${action('share',T('გაზიარება'),'Share2')}${heart(x)}</div>
    <h1>${e(x.title)}</h1>
    ${post?`<span class="category">${e(x.category)}</span>`:`<div class="facts">${[['Clock3',duration(x)],['CalendarDays',T('თარიღი შეთანხმებით')],['MapPin',x.city||x.region||T('იტალია')]].map(([i,t])=>`<span>${icon(i,16)}${e(t)}</span>`).join('')}</div>`}
    ${x.overview?`<h2>${T('აღწერა')}</h2><p>${e(x.overview)}</p>`:''}${steps(x)}
    ${post?(x.source?`<a class="more" href="${e(x.source)}" ${ext}>${icon('fb')}${T('გოჩას პოსტი Facebook-ზე')}</a>`:''):checks(x)}
   </article>${post?`<aside class="booking storyAside">
    ${icon('MessageCircle')}<h2>${T('გაქვს შეკითხვა?')}</h2>
    <p>${T('მიწერე გოჩას და ერთად დაგეგმეთ გასეირნება.')}</p>
    ${contact('btn wide',msg,x.title)}<a href="/blog" class="more">${icon('ArrowLeft')}${T('ყველა სტატია')}</a>
   </aside>`:booking(x)}</div>
   ${list.length?`<section class="related">${head(post?T('სხვა ჩანაწერები'):T('მსგავსი შეთავაზებები'),'',post?'/blog':'/tours')}${grid(list.slice(0,4))}</section>`:''}`;
 }
 const formField=(name,label,type='text',sample='',required=true)=>`<label>${label}<input name="${name}" type="${type}" placeholder="${e(sample)}" maxlength="100" ${required?'required':''}></label>`;
 function quote(x=current,selected=service,values={}){
  const kind=selected?.icon;
  const stay=isStay(x)||kind==='hotel'||(path==='/tours'&&query.group==='stay');
  const target=selected||x;
  const title=selected?.title||x?.title||(stay?T('ნომრის მოთხოვნა'):path==='/saved'&&savedTitle?T('რჩეული მარშრუტები'):T('ტურის მოთხოვნა'));
  const n=values.people||people,days=values.nights||x?.days||1;
  const route=kind==='plane';
  return `<form class="quote" id="request" method="post">
    <div class="offerHeading"><h2>${T('მოითხოვე შეთავაზება')}</h2>
    ${target?`<p>${e(title)}${x?' · '+duration(x):''}</p>`:''}</div>
    ${guestFields}
    ${selected?`<p>${e(selected.body)}</p>${selected.price?`<strong>${e(selected.price)}</strong>`:''}
`:!target&&context?`<p>${e(context)}</p>`:''}
    ${route?`<div class="pair">${formField('from',T('საიდან')) }${formField('to',T('სად'))}</div>`:
     !target&&!context||kind==='hotel'?formField('city',T('მიმართულება'),'text',T('მაგ. რომი'),false):''}
    ${party(n)}
    <label>${stay?T('შესვლის თარიღი'):T('სასურველი თარიღი')}${dateControl('date',values.date||date)}</label>
    ${stay||x?.unit==='night'?counter('nights',T('ღამე'),days):''}
    ${kind==='plane'?`<label>${T('დაბრუნების თარიღი (თუ იცი)')}${dateControl('returnDate')}</label>`:''}
    <label>${T('სასტუმრო, სურვილები ან კითხვა')}<textarea name="notes" maxlength="700" rows="3"></textarea></label>
    ${bill(x,n,days)}
    ${sendButton}
   </form>`;
 }
 function messageText(v){
  const copy={...v};
  if(copy.date&&/^\d{4}-\d{2}-\d{2}$/.test(copy.date))copy.date=copy.date.split('-').reverse().join('.');
  if(copy.returnDate&&/^\d{4}-\d{2}-\d{2}$/.test(copy.returnDate))copy.returnDate=copy.returnDate.split('-').reverse().join('.');
  const fields={guestName:T('სახელი'),guestPhone:T('ტელეფონი'),from:T('საიდან'),to:T('სად'),city:T('მიმართულება'),flight:T('რეისი'),time:T('დრო'),date:T('სასურველი თარიღი'),returnDate:T('დაბრუნება'),people:T('ზრდასრული'),children:T('ბავშვი (0–18)'),nights:T('ღამე'),notes:T('სურვილები')};
  if(copy.direction){
   fields.time=(copy.direction==='arrival'?T('ჩამოფრენის დრო'):T('გასვლის დრო'))+' ('+T('იტალიის დროით')+')';
   fields.bags=T('ჩემოდნები');
   fields.seat=T('ბავშვის სავარძელი');
   if(copy.seat)copy.seat=T('დიახ');
   if(copy.children==='0')delete copy.children;
   if(copy.bags==='0')delete copy.bags;
  }
  const amount=+copy.children&&current?.unit==='person'?'':total(current,copy.people,copy.nights);
  const topic=copy.direction?context+' · '+T(copy.direction==='arrival'?'აეროპორტიდან':'აეროპორტამდე'):context||(path==='/tours'&&query.group==='stay'?T('სასტუმროს შერჩევა'):T('მოგზაურობა იტალიაში'));
  return [T('გამარჯობა! მაინტერესებს')+' '+topic+'.',...Object.entries(fields).filter(([k])=>String(copy[k]??'').trim()).map(([k,l])=>l+' — '+copy[k]),amount?T('ჯამი')+' — '+amount:'',T('გთხოვთ, მომწეროთ ფასი და თავისუფალი თარიღები.')].filter(Boolean).join('\n');
 }
 function message(v){
  const body=messageText(v);
  if(number)return baseChat+'?text='+encodeURIComponent(body);
  return `<div class="confirm">${icon('CircleCheck')}<h2>${T('შეტყობინება მზადაა')}</h2><p>${confirmHint}</p>
    <textarea readonly rows="6" aria-label="${T('შეტყობინება')}">${e(body)}</textarea><a class="btn wide" href="${e(baseChat)}" ${ext}>${icon(mark)}${openApp}</a>
    <div class="flex">${action('edit',T('შეცვლა'),'Pencil','textLink',T('შეცვლა'))}${action('copy',T('კოპირება'),'Copy','textLink',T('კოპირება'))}</div></div>`;
 }
 function blog(){
  const [lead,...rest]=posts;
  const title=heading(T('ბლოგი'))+`<div class="journalHeader"><h1>${e(s.blogHeading)}</h1><p>${T('სასეირნო მარშრუტები და რჩევები იტალიიდან')}</p></div>`;
  if(!lead)return title+`<p class="empty">${T('პირველი სტატია მალე გამოჩნდება.')}</p>`;
  const lines=lead.body.trim().split(/\n+/);
  const intro=lines.find(line=>line.length>60)||lines[0];
  const sentence=intro.slice(0,175).match(/^.{60,}[.!?](?=\s|$)/u);
  const excerpt=intro.length<=175?intro:sentence?.[0]||intro.slice(0,175).replace(/\s+\S*$/,'')+'…';
  return title+`<article class="journalLead">
   <a href="${e(pathOf(lead))}">
    <div class="leadPhoto">${pic(lead.image,lead.title,'fetchpriority="high"')}</div>
    <div class="leadText"><span>${icon('BookOpen',16)}${e(lead.category)}</span>
    <h2>${e(lead.title)}</h2><p>${e(excerpt)}</p>
    <span class="btn">${T('სტატიის წაკითხვა')}${icon('ArrowRight')}</span></div>
   </a>${heart(lead)}</article>`+
   (rest.length?`<section class="journalGrid">${head(T('სხვა ჩანაწერები'),'BookOpenText')}${grid(rest)}</section>`:'');
 }
 function inner(){
  if(current)return detail(current);
  if(service?.icon==='car'){
   const initialDate=date>=italyToday()?date:'';
   const initialValues={direction:'arrival',from:'Roma Fiumicino (FCO)',to:'',date:initialDate,people:String(people),children:'0',bags:'0'};
   const initialWaHref=number?baseChat+'?text='+encodeURIComponent(messageText(initialValues)):baseChat;
   return heading(service.title,s.servicesHeading,'/services')+
    ride(service,{T,e,icon,counter,date:initialDate,people,phone,ext,number,msg,mark,directChat:chat(service.title,initialDate,people),initialWaHref,sendHint});
  }
  if(service)return `${heading(service.title,s.servicesHeading,'/services')}<div class="pair inquiry"><div>${pic(service.icon==='hotel'?'/img/room2.webp':s.cover,service.title)}${phone()}${contact()}</div>${quote()}</div>`;
  switch(path){
   case '/tours':return catalog();
   case '/destinations':return heading(T('მიმართულებები'))+`<h1>${T('მიმართულებები იტალიაში')}</h1>`+tiles();
   case '/blog':return blog();
   case '/saved':return heading(T('რჩეულები'))+`<h1>${T('რჩეულები')}</h1>`+(shortlist.length?`<div class="stayCall"><p>${T('გაუგზავნე გოჩას შენი რჩეულების სია და ერთად დაგეგმეთ მოგზაურობა.')}</p>${request(T('სიის გაგზავნა'))}</div>`+grid(shortlist):empty(true));
   case '/services':return heading(s.servicesHeading)+'<h1>'+e(s.servicesHeading)+'</h1><div class="grid services">'+services.map(x=>`<a href="${serviceURL(x)}">${icon(svcIcon[x.icon])}<h2>${e(x.title)}</h2><p>${e(x.body)}</p><strong>${e(x.price)}</strong></a>`).join('')+'</div>'+questions();
   case '/about':return `${heading(s.aboutHeading)}<div class="pair about">${pic(s.aboutImage,s.aboutHeading)}<div><h1>${e(s.aboutHeading)}</h1><p>${e(s.about)}</p>${contact('btn',T('დაგვიკავშირდი'))}</div></div>${questions()}`;
   case '/contact':{
    const primaryCall=number?`<a class="contactPill call" href="tel:${e(s.whatsapp)}">${icon('Phone',18)}${e(number)}</a>`:'';
    const primaryWa=contact('contactPill wa',msg);
    const secondCall=s.whatsapp2?`<a class="contactPill call" href="tel:${e(s.whatsapp2)}">${icon('Phone',18)}${e(formatPhone(s.whatsapp2))}</a>`:'';
    const secondWa=s.whatsapp2?`<a class="contactPill wa" href="https://wa.me/${e(s.whatsapp2.slice(1))}" data-secondary ${ext}>${icon('wa',18)}WhatsApp · ${T('მეორე ნომერი')}</a>`:'';
    return `${heading(T('კონტაქტი'))}
    <section class="contactStage">
     <div class="contactVisual">
      ${pic(s.aboutImage,s.brand,'fetchpriority="high"')}
      <div class="contactVisualInner">
       <div class="contactBrand">${pic(s.logo,s.brand,'')}<span>${e(s.brand)}</span></div>
       <p class="contactLead">${e(s.slogan)}</p>
       <p>${T('მოგვწერე პირდაპირ WhatsApp-ში — ფასსა და დეტალებს წუთებში მოგწერთ.')}</p>
       <ul class="contactFacts">
        <li>${icon('MapPin',16)}<span>${e(s.address)}</span></li>
        <li>${icon('Clock3',16)}<span>${T('ყოველდღე · პირდაპირი კავშირი')}</span></li>
        <li>${icon('Globe',16)}<span>KA · EN · RU · IT</span></li>
       </ul>
      </div>
     </div>
     <div class="contactCard">
      <small>${T('კონტაქტი')}</small>
      <h1>${T('დაგვიკავშირდი')}</h1>
      <p>${e(s.brand)} · ${e(s.address)}</p>
      <div class="contactStack">${primaryCall}${primaryWa}${secondCall}${secondWa}</div>
      <div class="contactSocialWrap"><div class="socialRow">${social('dock')}</div></div>
     </div>
    </section>${questions()}`;
   }
   default:return missing();
  }
 }
 function missing(){return `<h1>${T('გვერდი ვერ მოიძებნა')}</h1><a class="btn" href="/">${T('მთავარზე დაბრუნება')}</a>`;}
 const title=current?.title||service?.title||(path==='/blog'?s.blogHeading:'')||(path==='/services'?s.servicesHeading:'')||(path==='/'?s.slogan:'')||navItems.find(([p])=>p===path)?.[1]||({'/saved':T('რჩეულები'),'/destinations':T('მიმართულებები')})[path]||T('იტალია');
 function render(){return header()+`<main class="${path==='/'?'home':'wrap inner'}">${path==='/'?home():inner()}</main>`+footer()}
 const links=renderFragment=>(...args)=>languageLinks(renderFragment(...args),lang);
 return {title,lang,data,path,service,current,shortlist,chat,filtered,catTitle,gallery,lightbox,message,messageText,quote,area,
  previewGuide:links(guide),previewCard:()=>`<main class="wrap block">${grid([current])}</main>`,render:links(render),menu:links(menu),suggestions:links(suggestions),searchBox:links(searchBox),stayGrid:links(stayGrid),results:links(results)};
}
