import marks from './marks.js';
import icons from 'embedded:icons';
import {chatLink} from './catalog.js';
import {groups,units} from './italy.js';

export const e=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
export const icon=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${marks[name]?`<path stroke="none" fill="currentColor" fill-rule="evenodd" d="${marks[name]}"/>`:icons[name]||icons.Compass}</svg>`;
export const action=(act,label,symbol,cls='round',text='',extra='')=>`<button type="button" class="${cls}" data-action="${act}" aria-label="${e(label)}" title="${e(label)}" ${extra}>${symbol?icon(symbol):''}${text}</button>`;
export const ext='target="_blank" rel="noopener noreferrer"';
const pic=(src,alt='',extra='loading="lazy"')=>`<img src="${e(src)}" alt="${e(alt)}" ${extra}>`;
const options=(list,value)=>Object.entries(list).map(([key,label])=>`<option value="${e(key)}"${key===value?' selected':''}>${e(label)}</option>`).join('');
const select=(key,label,items,value)=>`<label>${label}<select name="${key}">${options(items,value)}</select></label>`;
const uniq=list=>[...new Set(list.filter(Boolean))];
const cityNames={რომი:'roma rome',ვენეცია:'venice venezia',ფლორენცია:'florence firenze',მილანი:'milan milano',პოზიტანო:'positano amalfi ამალფი','კომოს ტბა':'como',პიზა:'pisa',ტოსკანა:'tuscany toscana',ვერონა:'verona',ბოლონია:'bologna',ნეაპოლი:'naples napoli','ჩინკვე ტერე':'cinque terre'};
const low=s=>s.toLowerCase().trim();
const contains=(q,...list)=>list.some(s=>s&&low(s).includes(low(q)));
const isStay=x=>x?.group==='stay';
const duration=x=>x.days+(isStay(x)?' ღამე':' დღე');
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
 const {settings:s,tours,services,posts,slides,faq}=model.data;
 const path=url.pathname.replace(/\/+$/,'')||'/';
 const query=Object.fromEntries(url.searchParams);
 const date=validDate(query.date),people=Math.min(50,Math.max(1,parseInt(query.people)||2));
 const all=[...tours,...posts];
 const current=all.find(x=>pathOf(x)===path);
 const service=services.find(x=>path==='/services/'+x.id);
 const number=s.whatsapp==='+393298156081'?'+39 329 815 6081':s.whatsapp;
 const msg=number?'WhatsApp':'Messenger', mark=number?'wa':'ms';
 const cities=uniq(tours.map(x=>x.city));
 const shortlist=saved.map(key=>all.find(x=>saveKey(x)===key)).filter(Boolean);
 const savedTitle=shortlist.map(x=>x.title).join(', ');
 const context=current?.title||service?.title||(path==='/saved'?savedTitle:'');
 const chat=(subject='',date='',n='')=>number?chatLink(s.whatsapp,subject,date,n):s.messenger;
 const baseChat=number?'https://wa.me/'+s.whatsapp.slice(1):s.messenger;
 const phone=(cls='')=>number?`<a class="${cls}" href="tel:${s.whatsapp}">${icon('Phone',18)}${number}</a>`:'';
 const contact=(cls='',label=msg,subject=context,when='',n='')=>`<a class="${cls}" href="${e(chat(subject,when,n))}" ${ext} aria-label="${msg}">${icon(mark,22)}${label}</a>`;
 const request=(label='ტურის მოთხოვნა',cls='btn')=>action('quote',label,'Send',cls,label);
 const navItems=[['/','მთავარი'],['/tours','ტურები'],['/services','სერვისები'],['/about',s.aboutHeading],['/blog','ბლოგი'],['/contact','კონტაქტი']];
 const active=p=>path===p||(p!=='/'&&path.startsWith(p+'/'))?' aria-current="page"':'';
 const nav=navItems.map(([p,l])=>`<a href="${p}"${active(p)}>${e(l)}</a>`).join('');
 const menu=()=>`<nav class="menuLinks">${nav}<a href="/saved">რჩეულები (${shortlist.length})</a>${adminLink()}</nav>${contact('btn wide')}`;
 const adminLink=()=>model.adminPath?`<a href="${e(model.adminPath)}">მართვის პანელი</a>`:'';
 function header(){
  return `<header><div class="wrap top">
   <a class="brand${s.logo==='/img/gocha.jpg'?'':' custom'}" href="/">${pic(s.logo,s.brand,'')}</a>
   <nav aria-label="მთავარი მენიუ">${nav}</nav>
   <div class="tools">
    ${action('theme','დღის / ღამის ხედი','Moon')}
    ${action('search','ძებნა','Search','round quick')}
    <a class="round favorite" aria-label="რჩეულები" href="/saved"${active('/saved')}>${icon('Heart',22)}<span data-count${shortlist.length?'':' hidden'}>${shortlist.length}</span></a>
    ${contact('btn topChat')}
    ${action('menu','მენიუ','Menu','round hamburger')}
   </div>
  </div></header>`;
 }
 const bar=()=>`<div class="tabs">
   <a href="/"${active('/')}>${icon('House')}მთავარი</a><a href="/tours"${active('/tours')}>${icon('Compass')}ტურები</a>
   ${contact('bubble','კავშირი')}
   ${action('search','ძებნა','Search','tab','ძებნა')}
   ${action('menu','მენიუ','Menu','tab','მენიუ')}
 </div>`;
 const social=()=>[['facebook','fb','Facebook'],['messenger','ms','Messenger'],['instagram','Instagram','Instagram'],['tiktok','Music2','TikTok']].filter(([k])=>s[k]).map(([key,i,label])=>`<a class="round" href="${e(s[key])}" aria-label="${label}" ${ext}>${icon(i)}</a>`).join('');
 function footer(){
  return `<footer><div class="wrap"><div class="footGrid"><div>${pic(s.logo,s.brand)}<p>იტალიის ტურები, ექსკურსიები და ტრანსფერები ქართულად.</p><div class="flex">${social()}</div></div>
   <div><h3>მოგზაურობა</h3><a href="/tours">იტალიის ტურები</a><a href="/tours?group=walk">ექსკურსიები</a><a href="/destinations">მიმართულებები</a><a href="/saved">რჩეულები</a></div>
   <div><h3>${e(s.brand)}</h3>${navItems.slice(2).map(([p,l])=>`<a href="${p}">${e(l)}</a>`).join('')}${adminLink()}</div>
   <div><h3>დაგვიკავშირდი</h3><p>${icon('MapPin',18)}${e(s.address)}</p>${phone()}<a href="${e(baseChat)}" ${ext}>${icon(mark)}${msg}</a>${request()}</div></div>
   <div class="copyright">© ${new Date().getFullYear()} ${e(s.brand)}<span class="flag"></span></div></div></footer>
   ${contact('waLink floatChat','') }${bar()}<dialog id="overlay" aria-label="დამატებითი ინფორმაცია"></dialog><div role="status" id="notice"></div>`;
 }
 function find(q,x){
  return !q||contains(q,x.city,x.region,cityNames[x.city],x.title,x.category,groups[x.group],x.group?'იტალია italia italy':'ბლოგი');
 }
 function suggestions(q){
  const items=[
   ...cities.filter(c=>contains(q,c,cityNames[c])).slice(0,3).map(c=>['/tours?group=all&city='+encodeURIComponent(c),c,'MapPin','მიმართულება']),
   ...services.filter(x=>contains(q,x.title)).map(x=>[serviceURL(x),x.title,svcIcon[x.icon],'სერვისი']),
   ...all.filter(x=>find(q,x)).map(x=>[pathOf(x),x.title,isStay(x)?'BedDouble':x.group?'Compass':'BookOpen',isStay(x)?'განთავსება':x.group?'ტური':'ბლოგი'])
  ];
  return items.slice(0,7).map(([p,label,i,kind])=>`<a href="${p}">${icon(i)}<span>${e(label)}</span><small>${kind}</small></a>`).join('')||'<p>ვერ მოიძებნა. სცადე სხვა ქალაქი.</p><a href="/tours">ყველა ტური</a>';
 }
 const searchBox=(modal=false)=>`<form data-search class="searchBox${modal?' modalSearch':''}" autocomplete="off">
   <label>${icon('MapPin',24)}<span>სად გსურს მოგზაურობა?<input name="q" type="search" enterkeyhint="search" maxlength="100" placeholder="ქალაქი, რეგიონი ან ტური" aria-label="მიმართულება" aria-expanded="false"></span></label>
   ${modal?'':`<label class="when">${icon('CalendarDays',22)}<span>თარიღი<input type="date" name="date" min="${today()}" aria-label="სასურველი თარიღი"><output>აირჩიე თარიღი</output></span></label>
   <label class="guests">${icon('UsersRound',22)}<span>მგზავრები<select name="people" aria-label="მგზავრები">${options(Object.fromEntries(Array.from({length:50},(_,i)=>[i+1,(i+1)+' მგზავრი'])),'2')}</select></span></label>`}
   <button class="btn" aria-label="ძებნა">${icon('Search',22)}<span>ძებნა</span></button>
   <div class="suggest" ${modal?'':'hidden'}>${modal?suggestions(''):''}</div>
  </form>`;
 function hero(){
  return `<section class="hero" aria-label="იტალიის ხედები" aria-roledescription="კარუსელი">
   <div class="scenes">${slides.map((x,i)=>pic(x.image,x.title,`class="scene" aria-hidden="${i>0}" ${i?'fetchpriority="low"':'fetchpriority="high"'}`)).join('')}</div>
   <div class="wrap heroBody"><div class="welcome">${e(s.welcome)}</div>
   <h1>${e(s.firstLine)} <em>${e(s.secondLine)}</em></h1><p>${e(s.slogan)}</p>
   ${searchBox()}
   <div class="contactRow">${request('ტურის მოთხოვნა','textLink') }${phone()}${contact()}</div></div>
   ${slides.length>1?['Left','Right'].map((dir,i)=>action(i?'next':'prev',i?'შემდეგი ფოტო':'წინა ფოტო','Chevron'+dir,'round edge '+dir)).join(''):''}
   <div class="wrap sceneTools"><div class="dots">${slides.length>1?slides.map((x,i)=>action('slide',x.title,'','dot','',`data-index="${i}" aria-pressed="${!i}"`)).join('')+(s.auto?action('pause','შეჩერება','Pause','pause'):''):''}</div><span>${icon('MapPin',17)}<b>${e(slides[0].title)}</b></span></div>
  </section>`;
 }
 const serviceURL=x=>x.id==='hotel'&&x.action==='contact'?'/tours?group=stay':x.action==='catalog'?'/tours':'/services/'+x.id;
 function strip(){
  const first=services.slice(0,4).map(x=>[svcIcon[x.icon],x.id==='tours'&&x.title==='ტურები და ექსკურსიები'?'ტურები':x.title,serviceURL(x)]);
  const list=[...first,['Landmark','ექსკურსიები','/tours?group=walk'],['Map','ქალაქები','/destinations'],['BookOpenText','ბლოგი','/blog'],['LayoutGrid','ყველა სერვისი','/services']];
  return `<div class="wrap"><div class="serviceBar" aria-label="${e(s.servicesHeading)}">${list.map(([symbol,title,p],i)=>`<a href="${p}" style="--delay:-${i*0.7}s">${icon(symbol,34)}<span>${title==='ავიაბილეთები'?'<span class="long">ავიაბილეთები</span><span class="short">ფრენები</span>':title==='სასტუმროები'?'<span class="long">სასტუმროები</span><span class="short">სასტუმრო</span>':e(title)}</span></a>`).join('')}</div></div>`;
 }
 function saveKey(x){return x.group?x.id:'blog:'+x.id}
 const heart=x=>action('save','რჩეული','Heart','round like','',`data-key="${e(saveKey(x))}" aria-pressed="${saved.includes(saveKey(x))}"`);
 function card(x,params={}){
  const article=!x.group,stay=isStay(x);
  const meta=article?[]:stay?[['BedDouble','ნომერი'],['CalendarDays','შენი თარიღით']]:[['Clock3',duration(x)],['CalendarDays','შენი თარიღით'],['Map',x.region],['Languages','ქართულად']];
  const url=pathOf(x)+carry(params);
  return `<article class="offer-card${article?' article':''}">
    <a href="${e(url)}"><div class="photo">${pic(x.image,x.title)}
     ${x.group==='walk'?`<span class="agency">${pic(s.logo)}${e(s.brand)}</span>`:''}
     <span class="loc">${icon(article?'BookOpen':'MapPin',16)}${e(x.city||x.category)}</span></div>
     <div class="cardBody"><h3>${e(x.title)}</h3>
     ${article?`<span class="read">წაიკითხე ${icon('ArrowRight',17)}</span>`:`<div class="metadata">${meta.map(([i,t])=>`<span>${icon(i,17)}${e(t)}</span>`).join('')}</div>
     <div class="cost"><span>${x.price&&x.unit!=='quote'?'1 '+(units[x.unit]||'ადამიანზე'):'ფასი'}</span><strong>${e(x.price||'შეთანხმებით')}</strong></div>`}
     </div></a>${heart(x)}${article?'':contact('cardChat',msg,x.title,params.date,params.people)}
    </article>`;
 }
 const grid=(items,params={})=>`<div class="grid">${items.map(x=>card(x,params)).join('')}</div>`;
 function carry(params){
  const search=new URLSearchParams();
  for(const key of ['date','people'])if(params[key])search.set(key,params[key]);
  return search.size?'?'+search:'';
 }
 const more=(url,text='ყველას ნახვა',cls='more')=>`<a class="${cls}" href="${url}">${text}${icon('ArrowRight',19)}</a>`;
 const head=(title,symbol,url)=>`<div class="sectionHead"><h2>${symbol?icon(symbol,28):''}${e(title)}</h2>${url?more(url):''}</div>`;
 const center=(pre,title,sub='')=>`<div class="center"><small>${e(pre)}</small><h2>${e(title)}</h2>${sub?`<p>${e(sub)}</p>`:''}</div>`;
 function collection(k,title,symbol,pre,sub,limit=4){
  const items=k==='blog'?posts:tours.filter(x=>x.group===k);
  if(!items.length)return '';
  const url=k==='blog'?'/blog':k==='tour'?'/tours':'/tours?group='+k;
  return `<section class="wrap block">${pre?center(pre,title,sub):head(title,symbol,url)}${grid(items.slice(0,limit))}${pre?more(url,k==='blog'?'ყველა სტატია':'ყველას ნახვა','btn outline all'):''}</section>`;
 }
 const tile=(label,src,href,count)=>`<a class="tile" href="${href}">${pic(src)}<span>${e(label)}${count?`<small>${count} შეთავაზება</small>`:''}</span></a>`;
 function tiles(limit){
  return `<div class="grid places">${cities.slice(0,limit).map(c=>{
   const list=tours.filter(x=>x.city===c),x=list[0];
   return tile(c,x.gallery[0]||x.image,'/tours?group=all&city='+encodeURIComponent(c),list.length);
  }).join('')}</div>`;
 }
 function regions(){
  const list=uniq(tours.map(x=>x.region)).slice(0,6);
  return `<section class="wrap block"><div class="showcase"><div><small>რეგიონები</small><h2>აღმოაჩინე იტალია</h2><p>ტოსკანის ვენახებიდან ამალფის სანაპირომდე</p><div class="flex"><a class="btn" href="/tours">ტურები</a><a class="btn outline" href="/tours?group=stay">სასტუმროები</a></div></div>
  <div class="mosaic">${list.map(r=>tile(r,tours.find(x=>x.region===r).image,'/tours?group=all&region='+encodeURIComponent(r))).join('')}</div></div></section>`;
 }
 const stays=tours.filter(isStay);
 const stayGrid=city=>grid(stays.filter(x=>!city||x.city===city).slice(0,8));
 function hotels(){
  return !stays.length?'':`<section class="soft"><div class="wrap block">${center('სასტუმროები და B&B','სად დავრჩეთ იტალიაში?','შეარჩიე უბანი. თავისუფალ ნომრებს და ფასს შენი თარიღებისთვის გადავამოწმებთ.')}
   <div class="chips">${['',...uniq(stays.map(x=>x.city))].map(c=>action('stay',c||'ყველა','','chip',e(c||'ყველა'),`data-city="${e(c)}" aria-pressed="${!c}"`)).join('')}</div>
   <div id="stays">${stayGrid('')}</div>${more('/tours?group=stay','ყველა ვარიანტი','btn outline all')}</div></section>`;
 }
 function trust(){
  const points=[['Languages','ქართულად იტალიაში','მარშრუტის შერჩევიდან აეროპორტში შეხვედრამდე ქართულად დაგელაპარაკებით.'],['Route','შენზე მორგებული ტური','მოგვწერე, რამდენი დღე გაქვს და რომელი ქალაქების ნახვა გსურს.'],['MessageCircle','პირდაპირი კავშირი','გოჩასთან წინასწარ შეათანხმე ფასი, დრო და შეხვედრის ადგილი.']];
  return `<section class="wrap block trust"><div class="values">${points.map(([i,t,d])=>`<div>${icon(i,30)}<h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
   ${questions()}<div class="banner"><div><h2>ვერ იპოვე სასურველი ტური?</h2><p>მოგვწერე თარიღები და ერთად შევადგინოთ მარშრუტი.</p></div><div class="flex">${request()}${phone()}${contact()}</div></div></section>`;
 }
 const questions=()=>faq.length?`<div class="faq"><h2>${e(s.faqHeading)}</h2>${faq.map(x=>`<details><summary>${e(x.title)}${icon('ChevronDown')}</summary><p>${e(x.body)}</p></details>`).join('')}</div>`:'';
 function home(){
  return hero()+strip()+collection('tour',s.popularHeading,'Flame','','',8)+collection('season',groups.season,'Sun')+collection('coast',groups.coast,'Waves')+
  collection('walk','რომი გოჩასთან ერთად','','ექსკურსიები','გაიარე გოჩას ჩანაწერებში აღწერილი ქუჩები ქართულენოვან გიდთან ერთად.')+
  collection('blog',s.blogHeading,'','მოგზაურობის იდეები','სასეირნო მარშრუტები და რჩევები იტალიიდან')+
  collection('route','რამდენიმე ქალაქი ერთ ტურში','','მარშრუტები','აირჩიე მოგზაურობის ხანგრძლივობა და სასურველი გაჩერებები.')+
  (cities.length?`<section class="soft"><div class="wrap block">${center('მიმართულებები','სად წავიდეთ?')}${tiles(12)}${more('/destinations','ყველა მიმართულება','btn outline all')}</div></section>`+regions():'')+hotels()+trust();
 }

 const heading=(label,parent='',href='/tours')=>`<div class="crumbs">${action('back','უკან დაბრუნება','ArrowLeft','textLink','უკან დაბრუნება')}<a href="/">მთავარი</a>${parent?`${icon('ChevronRight',15)}<a href="${href}">${e(parent)}</a>`:''}${icon('ChevronRight',15)}<span>${e(label)}</span></div>`;
 const categories={all:'ყველა კატეგორია',...Object.fromEntries(Object.entries(groups).filter(([k])=>tours.some(x=>x.group===k))),blog:'ბლოგი'};
 function filtered(q){
  const result=all.filter(x=>{
   const price=priceInfo(x);
   return (!q.group||q.group==='all'||(q.group==='trips'&&x.group&&!isStay(x))||q.group===(x.group||'blog'))&&(!q.city||q.city===x.city)&&(!q.region||x.region===q.region)&&find(q.q,x)&&
   (!q.max||(q.max==='ask'?!x.price:price&&price.symbol==='€'&&price.amount<=Number(q.max)*100));
  });
  if(q.sort==='az')result.sort((a,b)=>a.title.localeCompare(b.title,'ka'));
  if(['asc','desc'].includes(q.sort))result.sort((a,b)=>{
   const amount=x=>priceInfo(x)?.symbol==='€'?priceInfo(x).amount:null;
   const p=amount(a),r=amount(b);
   return p==null||r==null?Number(p==null)-Number(r==null):(p-r)*(q.sort==='asc'?1:-1);
  });
  return result;
 }
 function empty(saved=false){
  return `<div class="empty">${icon(saved?'Heart':'SearchX',36)}<h2>${saved?'რჩეულები ჯერ ცარიელია':'შედეგი ვერ მოიძებნა'}</h2><p>${saved?'ტურის ან სტატიის შესანახად გულს დააჭირე.':'შეცვალე ძიების პირობა ან ნახე ყველა მიმართულება.'}</p>
  <div class="flex"><a class="btn" href="/tours">ყველა ტური</a>${cities.slice(0,3).map(c=>`<a class="chip" href="/tours?city=${encodeURIComponent(c)}">${e(c)}</a>`).join('')}</div></div>`;
 }
 function results(q){
  const list=filtered(q);
  return `<p class="matches" role="status">ნაპოვნია ${list.length} შედეგი${q.date?' · '+e(q.date):''}${q.people?' · '+e(q.people)+' მგზავრი':''}</p>${list.length?grid(list,q):empty()}`;
 }
 const catTitle=q=>q.city||q.region||(q.group==='all'?'ყველა შეთავაზება':Object.hasOwn(categories,q.group)?categories[q.group]:'ტურები იტალიაში');
 function catalog(){
  const q={...query,group:query.group||'trips',date,people:query.people?people:''};
  const from=list=>Object.fromEntries(uniq(list).map(v=>[v,v]));
  return `${heading('ტურები')}<h1 id="catTitle">${e(catTitle(q))}</h1>
   ${q.group==='stay'?`<div class="stayCall"><p>ფოტოები საილუსტრაციოა. მოგვწერე ქალაქი და თარიღები ნომრის შესარჩევად.</p>${services.find(x=>x.id==='hotel')?'<a class="btn" href="/services/hotel">ნომრის მოთხოვნა</a>':request('ნომრის მოთხოვნა')}</div>`:''}
   <form id="filters" class="filters">
   <label>ძებნა<input type="search" placeholder="ქალაქი ან ტური" name="q" value="${e(q.q)}" maxlength="100"></label>
   ${select('group','კატეგორია',{trips:'ყველა ტური',...categories},q.group)}
   ${select('city','ქალაქი',{'':'ყველა ქალაქი',...from(cities)},q.city)}
   ${select('region','რეგიონი',{'':'ყველა რეგიონი',...from(tours.map(x=>x.region))},q.region)}
   ${select('max','ფასი',{'':'ყველა ფასი','50':'50 €-მდე','100':'100 €-მდე','200':'200 €-მდე','500':'500 €-მდე',ask:'შეთანხმებით'},q.max||'')}
   ${select('sort','დალაგება',{'':'პოპულარული',asc:'ფასი ზრდადობით',desc:'ფასი კლებადობით',az:'ანბანით'},q.sort)}
   ${date?`<input type="hidden" name="date" value="${date}">`:''}${q.people?`<input type="hidden" name="people" value="${people}">`:''}
   </form><div id="results">${results(q)}</div>`;
 }
 const gallery=x=>[x.image,...x.gallery];
 function album(x){
  const list=gallery(x);
  return `<div class="album layout${Math.min(list.length,5)}">${list.slice(0,5).map((src,i)=>`<button data-photo="${i}" aria-label="ფოტო ${i+1}">${pic(src,x.title,i?'':'fetchpriority="high"')}</button>`).join('')}
  <button class="photoCount" data-photo="0">${icon('Grid2X2',18)}ყველა ფოტო (${list.length})</button></div>`;
 }
 function lightbox(index){
  const list=gallery(current);
  return `<div class="light"><div><b aria-live="polite">${index+1} / ${list.length}</b>${action('close','დახურვა','X')}</div>
  <section>${list.length>1?action('prev','წინა ფოტო','ChevronLeft'):''}${pic(list[index],current.title,'class="full"') }${list.length>1?action('next','შემდეგი ფოტო','ChevronRight'):''}</section>
  <div class="thumbnails">${list.map((src,i)=>`<button data-photo="${i}" aria-label="ფოტო ${i+1}" aria-pressed="${index===i}">${pic(src)}</button>`).join('')}</div></div>`;
 }
 function steps(x){
  const stay=isStay(x),post=!x.group;
  const blocks=x.body.trim().split(/\n\s*\n/);
  return `<section class="program${post?' prose':''}">${post?'':`<h2>${stay?'ნომრები და სერვისები':'ტურის პროგრამა'}</h2>`}${blocks.map((part,i)=>{
   const [title,...rest]=part.split('\n');
   const slot=j=>Math.min(x.days,Math.floor(j*x.days/blocks.length)+1);
   const day=!post&&!stay&&x.days>1&&slot(i)!==slot(i-1)?slot(i):0;
   return `<div>${day?`<small>დღე ${day}</small>`:''}${rest.length?`<h3>${e(title)}</h3>`:''}<p>${e(rest.join('\n')||title)}</p></div>`;
  }).join('')}</section>`;
 }
 function checks(x){
  const column=(title,lines,sym)=>`<div><h3>${title}</h3>${lines.split('\n').filter(Boolean).map(l=>`<p>${icon(sym,18)}${e(l)}</p>`).join('')}</div>`;
  return `<section class="checks">${column(x.included?'ფასში შედის':'წინასწარ შევათანხმებთ',x.included||(isStay(x)?'ნომრის ტიპი\nსტუმრების რაოდენობა\nშესვლის და გასვლის დრო':'მარშრუტი და ხანგრძლივობა\nშეხვედრის ადგილი\nჯგუფის ზომა'),'Check')}
   ${column(x.excluded?'ფასში არ შედის':'დასაზუსტებელია',x.excluded||(isStay(x)?'საუზმე\nქალაქის გადასახადი\nგაუქმების პირობები':'შესასვლელი ბილეთები\nტრანსპორტის საფასური\nკვება'),'Info')}</section>`;
 }
 const counter=(name,label,value)=>`<div class="quantity"><span>${label}</span><div>${action('minus','შემცირება','Minus','round')}<input name="${name}" aria-label="${label}" readonly value="${value}">${action('plus','დამატება','Plus','round')}</div></div>`;
 const dates=(x,when=date,n=people,nights=x?.days||1)=>`<label>${isStay(x)?'შესვლის თარიღი':'სასურველი თარიღი'}<input type="date" min="${today()}" name="date" value="${e(when)}"></label>
  ${counter('people',isStay(x)?'სტუმრები':'მგზავრები',n)}${isStay(x)||x?.unit==='night'?counter('nights','ღამე',nights):''}`;
 const bill=(x,n=people,nights=x?.days||1)=>priceInfo(x)?`<div class="sum">ჯამი <strong data-total>${total(x,n,nights)}</strong></div>`:'';
 function booking(x){
  const label=isStay(x)?'ნომრის მოთხოვნა':'ტურის მოთხოვნა';
  return `<aside class="booking"><form id="booking">
   <span>${x.price&&x.unit!=='quote'?'1 '+units[x.unit]:'ღირებულება'}</span>
   <h2>${e(x.price||'ფასი შეთანხმებით')}</h2><p>თარიღსა და საბოლოო ფასს გოჩა დაგიდასტურებს.</p>
   ${dates(x)}${bill(x)}
   <button class="btn wide">${icon('Send')}${label}</button></form>
   <div class="options">${phone()}${contact()}</div></aside>`;
 }
 function detail(x){
  const post=!x.group,stay=isStay(x);
  const category=post?'ბლოგი':stay?'განთავსება':'ტურები';
  const list=(post?posts:tours).filter(y=>x.id!==y.id).sort((a,b)=>Number(b.group===x.group)-Number(a.group===x.group)||Number(b.region===x.region)-Number(a.region===x.region));
  return `${heading(x.title,category,post?'/blog':stay?'/tours?group=stay':'/tours')}${album(x)}
   ${stay?'<p class="note">ფოტოები საილუსტრაციოა. კონკრეტულ ნომერს თარიღისა და ბიუჯეტის მიხედვით შეგირჩევთ.</p>':''}
   <div class="detail"><article>
    <div class="organizer"><a href="/about">${pic(s.logo,s.brand)}${e(s.brand)}</a>${action('share','გაზიარება','Share2')}${heart(x)}</div>
    <h1>${e(x.title)}</h1>
    ${post?`<span class="category">${e(x.category)}</span>`:`<div class="facts">${[['Clock3',duration(x)],['CalendarDays','შენი თარიღით'],['MapPin',x.city],['Languages','ქართულად']].map(([i,t])=>`<span>${icon(i)}${e(t)}</span>`).join('')}</div>`}
    ${x.overview?`<h2>აღწერა</h2><p>${e(x.overview)}</p>`:''}${steps(x)}
    ${post?(x.source?`<a class="more" href="${e(x.source)}" ${ext}>${icon('fb')}გოჩას პოსტი Facebook-ზე</a>`:''):checks(x)}
   </article>${booking(x)}</div>
   ${list.length?`<section class="related">${head(post?'სხვა ჩანაწერები':'მსგავსი შეთავაზებები','',post?'/blog':'/tours')}${grid(list.slice(0,4))}</section>`:''}`;
 }
 const formField=(name,label,type='text',sample='',required=true)=>`<label>${label}<input name="${name}" type="${type}" placeholder="${e(sample)}" maxlength="100" ${required?'required':''}></label>`;
 function quote(x=current,selected=service,values={}){
  const kind=selected?.icon;
  const stay=isStay(x)||kind==='hotel'||(path==='/tours'&&query.group==='stay');
  const target=selected||x;
  const title=selected?.title||x?.title||(stay?'ნომრის მოთხოვნა':path==='/saved'&&savedTitle?'რჩეული მარშრუტები':'ტურის მოთხოვნა');
  const n=values.people||people,days=values.nights||x?.days||1;
  const route=kind==='car'||kind==='plane';
  return `<form class="quote" id="request">
    <h2>${e(title)}</h2>
    ${selected?`<p>${e(selected.body)}</p>${selected.price?`<strong>${e(selected.price)}</strong>`:''}
`:!target&&context?`<p>${e(context)}</p>`:''}
    ${route?`<div class="pair">${formField('from',kind==='car'?'დახვედრის ადგილი':'საიდან') }${formField('to',kind==='car'?'მისამართი':'სად')}</div>`:
     !target&&!context||kind==='hotel'?formField('city','მიმართულება','text','მაგ. რომი',false):''}
    ${kind==='car'?`<div class="pair">${formField('flight','რეისის ნომერი','text','',false)}${formField('time','დრო','time','',false)}</div>`:''}
    ${dates(stay?{group:'stay'}:x,values.date||date,n,days)}
    ${kind==='plane'?'<label>დაბრუნება (სურვილისამებრ)<input name="returnDate" type="date" min="'+today()+'"></label>':''}
    <label>დამატებითი სურვილები<textarea name="notes" placeholder="${stay?'ნომრის ტიპი, ბიუჯეტი':kind==='car'?'ბარგი, ბავშვის სავარძელი':'რა გაინტერესებს?'}" maxlength="700" rows="2"></textarea></label>
    ${bill(x,n,days)}
    <button class="btn wide">${icon(mark)}შეტყობინების მომზადება</button>
    <small>გაგზავნას ${msg}-ში დაადასტურებ.</small>
   </form>`;
 }
 function message(v){
  const fields={from:'საიდან',to:'სად',city:'მიმართულება',flight:'რეისი',time:'დრო',date:'თარიღი',returnDate:'დაბრუნება',people:'მგზავრები',nights:'ღამე',notes:'სურვილები'};
  const amount=total(current,v.people,v.nights);
  const topic=context||(path==='/tours'&&query.group==='stay'?'სასტუმროს შერჩევა':'მოგზაურობა იტალიაში');
  const body=['გამარჯობა! მაინტერესებს '+topic+'.',...Object.entries(fields).filter(([k])=>v[k]?.trim()).map(([k,l])=>l+' — '+v[k]),amount?'ჯამი — '+amount:'','გთხოვთ, დამიდასტუროთ ფასი და ხელმისაწვდომობა.'].filter(Boolean).join('\n');
  return `<div class="confirm">${icon('CircleCheck',38)}<h2>შეტყობინება მზადაა</h2><p>გაგზავნე ${msg}-ში. ჯავშანს გოჩა დაგიდასტურებს.</p>
    <textarea readonly rows="6" aria-label="შეტყობინება">${e(body)}</textarea><a class="btn wide" href="${e(number?baseChat+'?text='+encodeURIComponent(body):baseChat)}" ${ext}>${icon(mark)}${msg}-ის გახსნა</a>
    <div class="flex">${action('edit','შეცვლა','Pencil','textLink','შეცვლა')}${action('copy','კოპირება','Copy','textLink','კოპირება')}</div></div>`;
 }
 function inner(){
  if(current)return detail(current);
  if(service)return `${heading(service.title,s.servicesHeading,'/services')}<div class="pair inquiry"><div>${pic(service.icon==='car'?'/img/it3.webp':service.icon==='hotel'?'/img/room2.webp':s.cover,service.title)}${phone()}${contact()}</div>${quote()}</div>`;
  switch(path){
   case '/tours':return catalog();
   case '/destinations':return heading('მიმართულებები')+'<h1>მიმართულებები იტალიაში</h1>'+tiles();
   case '/blog':return heading('ბლოგი')+'<h1>'+e(s.blogHeading)+'</h1>'+(posts.length?grid(posts):empty());
   case '/saved':return heading('რჩეულები')+'<h1>რჩეულები</h1>'+(shortlist.length?`<div class="stayCall"><p>მონიშნული ადგილები ერთ მარშრუტში გააერთიანე.</p>${request('ერთად მოთხოვნა')}</div>`+grid(shortlist):empty(true));
   case '/services':return heading(s.servicesHeading)+'<h1>'+e(s.servicesHeading)+'</h1><div class="grid services">'+services.map(x=>`<a href="${serviceURL(x)}">${icon(svcIcon[x.icon],36)}<h3>${e(x.title)}</h3><p>${e(x.body)}</p><strong>${e(x.price)}</strong></a>`).join('')+'</div>'+questions();
   case '/about':return `${heading(s.aboutHeading)}<div class="pair about">${pic(s.aboutImage,s.aboutHeading)}<div><h1>${e(s.aboutHeading)}</h1><p>${e(s.about)}</p>${contact('btn','დაგვიკავშირდი')}</div></div>${questions()}`;
   case '/contact':return `${heading('კონტაქტი')}<div class="pair inquiry"><div class="contact"><h1>დაგვიკავშირდი</h1><p>${e(s.brand)} · ${e(s.address)}</p>${phone()}${contact('btn')}<div class="flex">${social()}</div></div>${quote()}</div>${questions()}`;
   default:return '<h1>გვერდი ვერ მოიძებნა</h1><a class="btn" href="/">მთავარზე დაბრუნება</a>';
  }
 }
 const title=current?.title||service?.title||navItems.find(([p])=>p===path)?.[1]||({'/saved':'რჩეულები','/destinations':'მიმართულებები'})[path]||'იტალია';
 function render(){return header()+`<main class="${s.motion?'motion ':''}${path==='/'?'home':'wrap inner'}">${path==='/'?home():inner()}</main>`+footer()}
 return {render,title,path,service,current,shortlist,menu,chat,suggestions,searchBox,stayGrid,results,catTitle,quote,message,lightbox,gallery};
}
