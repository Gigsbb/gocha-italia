import React,{useState,useEffect,useRef,createContext,useContext} from 'react';
import {chatLink,swipeStep,slideIndex} from "./catalog.js";
import {Pause,Play,Ticket,Utensils,Wine,Camera,Map as RouteMap,House,MapPinned,ConciergeBell,BookOpenText,Phone,Menu,X,ChevronLeft,ChevronRight,ChevronDown,Heart,CalendarDays,Search,MapPin,UsersRound,Plane,Clock3,CarFront,BedDouble,Compass,Check,Minus,Plus,Share2,Copy,LayoutGrid,LockKeyhole,BookOpen} from 'lucide-react';
export function makeView(model,location){
const {settings:s,tours,posts,services,slides,faq}=model.data;
const path=location.pathname.replace(/\/+$/,'')||'/';
const query=new URLSearchParams(location.search);
const Ctx=createContext();
const dateLabel=d=>d?d.split('-').reverse().join('.'):'აირჩიე თარიღი';
const dateISO=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=dateISO(new Date());
const validDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>=today&&!isNaN(Date.parse(v))&&dateISO(new Date(v+'T12:00'))===v?v:'';
const initial={city:query.get('city')||'',date:validDate(query.get('date')),people:Math.max(1,Math.min(50,parseInt(query.get('people'))||2))};
const number=s.whatsapp==='+393298156081'?'+39 329 815 6081':s.whatsapp;
const iconProps={size:21,strokeWidth:1.8};
function Mark({type=s.whatsapp?'wa':'ms',size=22}){
 return <svg aria-hidden="true" fill="currentColor" width={size} height={size} viewBox="0 0 24 24">{type==='wa'?<path fillRule="evenodd" d="M12 1a10.8 10.8 0 0 0-9.4 16.1L1 23l6-1.6A10.8 10.8 0 1 0 12 1Zm0 1.95a8.85 8.85 0 1 1-4.54 16.44l-.35-.2-3.36.9.9-3.26-.23-.4A8.85 8.85 0 0 1 12 2.95ZM8.2 6.7c-.36 0-1.5.89-1.5 2.54 0 2.08 2.96 6.29 7.19 7.46 1.15.32 3.24-.04 3.62-1.53.12-.47.2-1.05-.06-1.18l-2.57-1.25c-.3-.14-.5-.07-.66.18l-1.02 1.2c-.18.22-.37.23-.67.1-1.35-.6-2.45-1.55-3.29-2.91-.19-.32-.09-.47.13-.71l.69-.89c.15-.24.2-.39.09-.67l-.94-2.09c-.15-.29-.31-.28-1.01-.25Z"/>:type==='fb'?<path d="M24 12a12 12 0 1 0-13.9 11.85v-8.4H7V12h3.1V9.37c0-3.01 1.77-4.69 4.52-4.69 1.31 0 2.7.23 2.7.23v2.96h-1.51c-1.5 0-1.96.93-1.96 1.87V12h3.33l-.52 3.45h-2.81v8.4A12 12 0 0 0 24 12Z"/>:<path fillRule="evenodd" d="M12 1C5.8 1 1 5.53 1 11.64c0 3.2 1.32 5.96 3.48 7.86.17.16.27.36.28.59l.06 1.94c.02.64.69 1.05 1.28.79l2.19-.97a.92.92 0 0 1 .6-.04c1 .29 2.04.44 3.11.44 6.2 0 11-4.54 11-10.61C23 5.54 18.2 1 12 1ZM5.5 14.6l3.24-5.14a1.66 1.66 0 0 1 2.4-.44l2.6 1.95c.24.16.51.16.74 0l3.56-2.72c.47-.35 1.01.2.71.68l-3.37 5.1a1.65 1.65 0 0 1-2.4.43l-2.59-1.95a.66.66 0 0 0-.75 0L6.1 15.3c-.45.31-.95-.2-.6-.7Z"/>}</svg>
}
function Brand(){return <a className="brand" href="/" aria-label={s.brand}><img className={s.logo!=="/img/gocha.jpg"?"customLogo":undefined} src={s.logo} alt={s.brand}/></a>}
const nav=[
 ['/', 'მთავარი', House], ['/tours', 'ტურები', MapPinned],
 ['/#services', 'სერვისები', ConciergeBell], ['/#about', 'ჩვენ შესახებ', UsersRound],
 ['/blog', 'ბლოგი', BookOpenText], ['/#contact', 'კონტაქტი', Phone]
].filter(([url])=>url!=='/#services'||services.length);
const souvenirs=new Map([
 ['რომი','scooter'],['ვენეცია','mask'],['ფლორენცია','david'],['კომოს ტბა','boat'],
 ['პოზიტანო','lemons'],['მილანი','handbag'],['პიზა','tower'],['ტოსკანა','grapes']
]);
function Souvenir({city,compact=false}){
 const image=souvenirs.get(city);
 if(!image&&!compact)return null;
 return <img className={compact?'miniIcon':'souvenir'} loading="lazy" src={'/icons/'+(image||'suitcase')+'.webp'} alt="" draggable="false"/>;
}
function Header(){
 const {saved}=useContext(Ctx);
 const [open,setOpen]=useState(false);
 const [hash,setHash]=useState('');
 const bar=useRef(null),toggle=useRef(null);
 const current=path==='/'?(nav.some(([href])=>href==='/'+hash)?'/'+hash:'/'):'/'+path.split('/')[1];
 useEffect(()=>{
  const sync=()=>{setHash(location.hash);setOpen(false)};
  sync();window.addEventListener('hashchange',sync);
  return()=>window.removeEventListener('hashchange',sync);
 },[]);
 useEffect(()=>{
  if(!open)return;
  const dismiss=e=>{
   if(e.key==='Escape'){setOpen(false);toggle.current?.focus()}
   else if(!bar.current?.contains(e.target))setOpen(false);
  };
  document.addEventListener('keydown',dismiss);
  document.addEventListener('pointerdown',dismiss);
  document.addEventListener('focusin',dismiss);
  return()=>{
   document.removeEventListener('keydown',dismiss);
   document.removeEventListener('pointerdown',dismiss);
   document.removeEventListener('focusin',dismiss);
  };
 },[open]);
 return <header ref={bar}><div className="shell head"><Brand/>
  <nav id="menu" aria-label="მთავარი მენიუ" className={open?'open':''}>
   {nav.map(([href,label,Icon])=><a key={href} href={href} aria-current={current===href?(href.includes('#')?'location':'page'):undefined} onClick={()=>setOpen(false)}>
    <Icon size={19} strokeWidth={1.8} aria-hidden="true"/>{label}
   </a>)}
  </nav>
  <div className="actions">
   <a className="favorites" aria-label={'რჩეული ტურები, '+saved.length} aria-current={path==='/saved'?'page':undefined} href="/saved"><Heart size={21} strokeWidth={1.8} fill={path==='/saved'?'currentColor':'none'}/>{saved.length>0&&<b>{saved.length}</b>}</a>
   <a className="btn topCta" target="_blank" rel="noopener noreferrer" href={s.whatsapp?'https://wa.me/'+s.whatsapp.slice(1):s.messenger}><Mark/>{s.whatsapp?'WhatsApp':'მოგვწერე'}</a>
   <button ref={toggle} aria-controls="menu" aria-label={open?'მენიუს დახურვა':'მენიუს გახსნა'} className="hamburger" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </div>
 </div></header>
}
function useSwipe(count){
 const [index,show]=useState(0);
 const start=useRef(null);
 const move=dir=>show(i=>slideIndex(i,dir,count));
 const finish=(e,cancel=false)=>{
  const active=start.current;
  if(!active||active.id!==e.pointerId)return;
  start.current=null;
  const target=e.currentTarget;
  target.classList.remove('dragging');
  target.style.removeProperty('--pan');
  if(cancel)return;
  const step=swipeStep(e.clientX-active.x,e.clientY-active.y,target.clientWidth);
  if(step)move(step);
 };
 const handlers=count<2?{}:{
  onPointerDown(e){
   if(!e.isPrimary||e.button!==0||e.target.closest('button,a,input'))return;
   start.current={id:e.pointerId,x:e.clientX,y:e.clientY};
   e.currentTarget.setPointerCapture(e.pointerId);
  },
  onPointerMove(e){
   if(start.current?.id!==e.pointerId)return;
   const dx=e.clientX-start.current.x;
   if(Math.abs(dx)<6)return;
   e.currentTarget.classList.add('dragging');
   e.currentTarget.style.setProperty('--pan',Math.max(-23,Math.min(23,dx*.19))+'px');
  },
  onPointerUp:e=>finish(e),onPointerCancel:e=>finish(e,true),onLostPointerCapture:e=>finish(e,true),
  onKeyDown(e){
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();move(e.key==='ArrowLeft'?-1:1);
  }
 };
 return {index,move,show,handlers};
}
function Hero(){
 const root=useRef(null);
 const {paused,setPaused}=useContext(Ctx);
 const {index:i,move,show,handlers}=useSwipe(slides.length);
 const [visible,setVisible]=useState(true);
 const [interacting,setInteracting]=useState(false);
 const autoplay=s.auto&&!paused&&slides.length>1;
 useEffect(()=>{
  if(!('IntersectionObserver' in window))return;
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));
  observer.observe(root.current);
  return()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  if(!autoplay||!visible||interacting)return;
  const timer=setInterval(()=>{
   if(!document.hidden&&!root.current?.classList.contains('dragging')&&!document.querySelector('dialog[open]'))move(1);
  },s.interval*1000);
  return()=>clearInterval(timer);
 },[i,visible,autoplay,interacting]);
 return <section className="hero" ref={root} aria-label="იტალიის ხედები" aria-roledescription="კარუსელი" {...handlers}>
  {slides.map(({image,title,id},j)=><img key={id} src={image} alt={title} draggable="false" aria-hidden={j!==i} fetchPriority={j?'low':'high'} className={'scene'+(image==='/img/roma.webp'?' rome':'')+(j===i?' show':'')}/>)}
  <div className="shade"/><div className="shell heroInner"><div className="headline">
  <div className="welcome">{s.welcome}</div>
  <h1 style={{'--length':Math.max(s.firstLine.length,s.secondLine.length+3.5,9)}}>{s.firstLine}<br/><span>{s.secondLine}</span><span className="flight" aria-hidden="true">
   <svg viewBox="0 0 120 65"><path d="M2 51C43 63 79 39 64 25C49 12 30 52 73 49Q97 46 116 28" stroke="currentColor" fill="none" strokeDasharray="5 6" strokeLinecap="round" strokeWidth="2.4"/></svg>
   <img src="/icons/airplane.webp" alt="" draggable="false"/>
  </span></h1>
  <p>{s.slogan}</p></div>
  <div className="slideControl" onPointerEnter={e=>{if(e.pointerType==='mouse')setInteracting(true)}} onPointerLeave={()=>setInteracting(false)}>
   {(s.auto||s.motion)&&<button className="motionToggle" onClick={()=>setPaused(!paused)} aria-label={paused?'მოძრაობის ჩართვა':'მოძრაობის შეჩერება'}>{paused?<Play size={14} fill="currentColor"/>:<Pause size={14} fill="currentColor"/>}</button>}
   <div className="dots">{slides.length>1&&slides.map((v,j)=><button key={v.id} aria-pressed={i===j} aria-label={v.title} onClick={()=>show(j)}/>)}</div>
   <div className="where" aria-live={autoplay?'off':'polite'}><MapPin size={18}/><span key={slides[i].id}>{slides[i].title}</span></div>
   {slides.length>1&&<><button className="round" aria-label="წინა ფოტო" onClick={()=>move(-1)}><ChevronLeft/></button><button className="round" aria-label="შემდეგი ფოტო" onClick={()=>move(1)}><ChevronRight/></button></>}
  </div>
  </div></section>
}
function Photos({item,tour}){
 const gallery=[item.image,...item.gallery];
 const {index,move,handlers}=useSwipe(gallery.length);
 return <div className="detailPhoto" {...handlers}>
  <div className="galleryClip">{gallery.map((src,i)=><img src={src} key={src} className={'scene'+(i===index?' show':'')} alt={item.title+' · '+(i+1)} aria-hidden={index!==i} draggable="false"/>)}</div>
  {tour&&<Souvenir city={item.city}/>}
  {gallery.length>1&&<><div className="galleryButtons">
    <button className="round" aria-label="წინა ფოტო" onClick={()=>move(-1)}><ChevronLeft/></button>
    <button className="round" aria-label="შემდეგი ფოტო" onClick={()=>move(1)}><ChevronRight/></button>
   </div><span className="photoCount" aria-live="polite">{index+1} / {gallery.length}</span></>}
 </div>
}
function Month({value,onPick}){
 const [month,set]=useState(()=>new Date((value||today).slice(0,7)+'-01T12:00'));
 const y=month.getFullYear(),m=month.getMonth(),count=new Date(y,m+1,0).getDate();
 const name=['იანვარი','თებერვალი','მარტი','აპრილი','მაისი','ივნისი','ივლისი','აგვისტო','სექტემბერი','ოქტომბერი','ნოემბერი','დეკემბერი'][m];
 return <div className="month"><div className="row"><button aria-label="წინა თვე" disabled={dateISO(month).slice(0,7)<=today.slice(0,7)} onClick={()=>set(new Date(y,m-1,1))}><ChevronLeft/></button><b>{name} {y}</b><button aria-label="შემდეგი თვე" onClick={()=>set(new Date(y,m+1,1))}><ChevronRight/></button></div><div className="calendar">{['ორ','სა','ოთ','ხუ','პა','შა','კვ'].map(d=><span key={d}>{d}</span>)}{Array.from({length:count},(_,i)=>{const d=dateISO(new Date(y,m,i+1));return <button key={d} style={i===0?{gridColumn:1+(month.getDay()+6)%7}:{}} onClick={()=>onPick(d)} disabled={d<today} aria-pressed={value===d}>{i+1}</button>})}</div><button className="reset" onClick={()=>onPick('')}>თარიღის გასუფთავება</button></div>
}
function Counter({value,change}){
 return <div className="counter"><button aria-label="შემცირება" disabled={value<=1} onClick={()=>change(value-1)}><Minus size={17}/></button><b>{value}</b><button aria-label="დამატება" disabled={value>=50} onClick={()=>change(value+1)}><Plus size={17}/></button></div>
}
function SearchBar({home=false}){
 const [values,set]=useState(initial);const [open,show]=useState('');const box=useRef();
 useEffect(()=>{const click=e=>{if(!box.current?.contains(e.target)||e.key==='Escape')show('')};document.addEventListener('pointerdown',click);document.addEventListener('keydown',click);return()=>{document.removeEventListener('pointerdown',click);document.removeEventListener('keydown',click)}},[]);
 const pick=(key,x)=>{set(v=>({...v,[key]:x}));show('')};
 const options=[...new Set(tours.map(x=>x.city))];
 const fields=[['city',MapPin,'მიმართულება',values.city||'სად გსურს წასვლა?'],['date',CalendarDays,'თარიღი',dateLabel(values.date)],['people',UsersRound,'მგზავრები',values.people+' მგზავრი']];
 return <div className={'shell barWrap'+(home?' overlap':'')}><div ref={box} className="searchBar">
 {fields.map(([id,Icon,label,display])=><div key={id} className={'field '+id}><button className="trigger" aria-expanded={open===id} onClick={()=>show(open===id?'':id)}>
 <Icon size={26} strokeWidth={1.7}/><span><b>{label}</b><small>{display}</small></span><ChevronDown size={17}/></button>
 {open===id&&<div className="popover">
 {id==='city'?<div className="cities">{['',...options].map(x=><button key={x} onClick={()=>pick(id,x)}><Souvenir city={x} compact/>{x||'ყველა მიმართულება'}{values.city===x&&<Check size={17}/>}</button>)}</div>:id==='date'?<Month value={values.date} onPick={d=>pick(id,d)}/>:<div className="guests"><div className="row">მგზავრები <Counter value={values.people} change={n=>set({...values,people:n})}/></div><button className="btn" onClick={()=>show('')}>არჩევა</button></div>}
 </div>}</div>)}
 <a className="btn find" href={'/tours?'+new URLSearchParams(Object.fromEntries(Object.entries(values).filter(([,v])=>v)))}><Search size={22} strokeWidth={2.4}/>ძებნა</a></div></div>
}
function WhatsApp({subject='',className='',children}){
 if(!s.whatsapp)return null;
 const link=chatLink(s.whatsapp,subject,initial.date?dateLabel(initial.date):'',query.has('people')?initial.people:'');
 return <a className={'waLink '+className} href={link} target="_blank" rel="noreferrer" aria-label={subject?'WhatsApp • '+subject:'WhatsApp-ზე დაკავშირება'}>
  <Mark type="wa" size={className==='floatChat'?30:21}/>{children}
 </a>;
}
function QuickChat(){
 const entry=[...tours,...posts].find(x=>path.endsWith('/'+x.id));
 const city=path==='/tours'&&tours.some(x=>x.city===initial.city)?initial.city:'';
 return <WhatsApp subject={entry?.title||city} className="floatChat"><span>მოგვწერე</span></WhatsApp>;
}
function Cards({items}){
 const {saved,toggle}=useContext(Ctx);
 return <div className="grid tours">{items.map(t=>{
 const liked=saved.includes(t.id);
 return <article className="tourCard" key={t.id}><a className="tourLink" href={'/tours/'+t.id+location.search}>
 <div className="photo"><img src={t.image} loading="lazy" alt={t.city}/><span className="time"><Clock3 size={15}/>{t.days} დღე</span></div>
 <div className="cardInfo"><Souvenir city={t.city}/><span className="meta"><MapPin size={16}/>{t.region}, იტალია</span><h3>{t.title}</h3></div></a>
 <div className="price"><a href={'/tours/'+t.id+location.search}>{t.price||'ფასი შეთანხმებით'}</a><WhatsApp subject={t.title} className="cardChat"/></div>
 <button aria-label={(liked?'რჩეულებიდან ამოშლა — ':'რჩეულებში დამატება — ')+t.title} aria-pressed={liked} className="like" onClick={()=>toggle(t.id)}><Heart size={20} strokeWidth={2} fill={liked?'currentColor':'none'}/></button>
 </article>})}</div>
}
function Title({children,href,label}){
 return <div className="sectionTitle"><h2>{children}</h2>{href&&<a className="seeAll" href={href}><LayoutGrid size={18}/>{label}</a>}</div>
}
function Services(){
 const {ask}=useContext(Ctx);
 return <section id="services" className="services"><div className="shell"><h2>{s.servicesHeading}</h2><div className="ornament"/><div className="grid">
 {services.map(x=>{const Icon=({tours:Compass,plane:Plane,hotel:BedDouble,car:CarFront,ticket:Ticket,food:Utensils,wine:Wine,guide:UsersRound,photo:Camera,map:RouteMap})[x.icon]||Compass;
 return <button className="service" key={x.id} onClick={()=>x.action==='catalog'?location.assign('/tours'):ask(x.title)}><i><Icon strokeWidth={1.65} size={29}/></i><h3>{x.title}</h3><p>{x.body}</p>{x.price&&<strong>{x.price}</strong>}</button>})}
 </div></div></section>
}
function About(){
 const {ask}=useContext(Ctx);
 return <section id="about" className="shell about"><div className="aboutImg"><img loading="lazy" src={s.aboutImage} alt={s.aboutHeading}/><img className="suitcase" src="/icons/suitcase.webp" loading="lazy" alt=""/></div><div><div className="welcome">{s.brand}</div><h2>{s.aboutHeading}</h2><p>{s.about}</p><button className="btn" onClick={()=>ask('მოგზაურობა იტალიაში')}><Mark/>დაგვიკავშირდი</button></div></section>
}
function BlogCards({items}){
 return <div className="grid blogs">{items.map(x=><a key={x.id} href={'/blog/'+x.id}><div className="photo"><img src={x.image} alt="" loading="lazy"/></div><span className="meta"><BookOpen size={16}/>{x.category}</span><h3>{x.title}</h3></a>)}</div>
}
function Footer(){
 return <footer id="contact"><div className="shell"><div className="foot"><div><img width="97" height="97" alt={s.brand} src={s.logo}/><p><MapPin size={18}/>{s.address}</p></div><div><h3>ნავიგაცია</h3>{nav.slice(1,-1).map(([url,title])=><a key={url} href={url}>{title}</a>)}{faq.length>0&&<a href="/#faq">{s.faqHeading}</a>}</div><div><h3>კონტაქტი</h3>{s.whatsapp&&<a target="_blank" rel="noreferrer" href={'https://wa.me/'+s.whatsapp.slice(1)}><Mark type="wa"/> {number}</a>}<a href={s.messenger} target="_blank" rel="noreferrer"><Mark type="ms"/> Messenger</a><a href={s.facebook} target="_blank" rel="noreferrer"><Mark type="fb"/> Facebook</a>{s.instagram&&<a href={s.instagram} target="_blank" rel="noreferrer">Instagram</a>}{s.tiktok&&<a href={s.tiktok} target="_blank" rel="noreferrer">TikTok</a>}</div></div>
 <div className="copyright">© {new Date().getFullYear()} {s.brand} {model.adminPath&&<a href={model.adminPath}><LockKeyhole size={15}/>მართვის პანელი</a>}</div></div></footer>
}
function Questions(){
 return <section id="faq" className="shell faq"><div><h2>{s.faqHeading}</h2><WhatsApp className="askChat">სხვა კითხვა გაქვს?</WhatsApp></div>
  <div>{faq.map(x=><details key={x.id} name="faq"><summary>{x.title}<Plus size={21}/></summary><p>{x.body}</p></details>)}</div></section>
}
function Home(){return <><Hero/><SearchBar home/>{tours.length>0&&<section className="shell popular"><Title href="/tours" label="ყველა ტური">{s.popularHeading}</Title><Cards items={tours.slice(0,4)}/></section>}{services.length>0&&<Services/>}<About/>{posts.length>0&&<section className="shell posts"><Title href="/blog" label="ყველა სტატია">{s.blogHeading}</Title><BlogCards items={posts.slice(0,3)}/></section>}{faq.length>0&&<Questions/>}</>}
function Listing(){
 const {saved,ask}=useContext(Ctx);
 const fav=path==='/saved',blog=path==='/blog';
 const items=fav?tours.filter(x=>saved.includes(x.id)):tours.filter(x=>!initial.city||x.city===initial.city);
 return <main className="listing"><div className="shell"><a className="crumb" href="/">მთავარი</a><h1>{fav?'რჩეული ტურები':blog?s.blogHeading:initial.city?'ტურები • '+initial.city:'ყველა ტური'}</h1></div>
 {!fav&&!blog&&<SearchBar/>}
 <div className="shell">
 {fav&&items.length>0&&<div className="savedContact"><b>არჩეული ტურები · {items.length}</b><button className="btn" onClick={()=>ask(items.map(t=>t.title).join(', '))}><Mark/>ერთად დაგეგმვა</button></div>}
 {!fav&&!blog&&location.search&&<div className="row filtered"><span>{items.length} ტური · თარიღი და ფასი ზუსტდება მიმოწერით</span><a className="reset" href="/tours">გასუფთავება</a></div>}
 {blog?<>{posts.length?<BlogCards items={posts}/>:<p>ჯერ სტატიები არ არის.</p>}</>:items.length?<Cards items={items}/>:<div className="empty">{fav?<Heart size={38}/>:<Compass size={38}/>}<p>{fav?'აქ გამოჩნდება ტურები, რომლებსაც გულით მონიშნავ.':'ტური ვერ მოიძებნა.'}</p>{fav?<a className="btn" href="/tours">ტურების ნახვა</a>:<button className="btn" onClick={()=>ask('ინდივიდუალური მარშრუტი')}>მარშრუტის მოთხოვნა</button>}</div>}</div></main>
}
function Detail(){
 const {ask}=useContext(Ctx);const tour=path.startsWith('/tours/');
 const item=(tour?tours:posts).find(t=>t.id===path.split('/')[2]);
 const [shared,set]=useState('');
 async function share(){try{if(navigator.share)await navigator.share({title:item.title,url:location.href});else{await navigator.clipboard.writeText(location.href);set('ბმული დაკოპირდა')}}catch(e){if(e.name!=='AbortError')set(location.href)}}
 return <main className="shell detail"><a className="crumb" href={tour?'/tours'+location.search:'/blog'}><ChevronLeft size={17}/>{tour?'ტურები':'ბლოგი'}</a>
 <div className="detailGrid"><Photos item={item} tour={tour}/>
 <div><div className="meta">{tour?<><MapPin size={18}/>{item.region}, იტალია · {item.days} დღე</>:item.category}</div><h1>{item.title}</h1>
 {tour&&<div className="reserve"><strong>{item.price||'ფასი შეთანხმებით'}</strong><button className="btn" onClick={()=>ask(item.title)}><Mark/>ტურის მოთხოვნა</button></div>}
 {tour&&<p className="fine">მარშრუტი საორიენტაციოა. შეხვედრის დროს, ფასსა და ბილეთების პირობებს წინასწარ შევათანხმებთ.</p>}
 <div className={'prose '+(tour?'route':'')}>{item.body.trim().split(/\n\s*\n/).map((part,i)=>{const [title,...rest]=part.split('\n');return <section key={i}>{rest.length>0&&<h3>{title}</h3>}<p>{rest.length?rest.join('\n'):title}</p></section>})}</div>
 <WhatsApp subject={item.title} className="askChat">მოგვწერე WhatsApp-ზე</WhatsApp>
 {!tour&&item.source&&<a className="source" href={item.source} target="_blank" rel="noreferrer"><Mark type="fb" size={18}/>პოსტი Facebook-ზე</a>}
 <button className="share" onClick={share}><Share2 size={18}/>გაზიარება</button> <span role="status">{shared}</span></div></div>
 {tour&&tours.length>1&&<section className="other"><Title>სხვა ტურები</Title><Cards items={tours.filter(t=>t.id!==item.id).slice(0,4)}/></section>}</main>
}
function RequestDialog({subject,close}){
 const ref=useRef();const [date,setDate]=useState(initial.date);const [people,count]=useState(initial.people);const [note,setNote]=useState('');const [copied,set]=useState(false);
 useEffect(()=>{const node=ref.current;node.showModal();return()=>node.close()},[]);
 const message=['გამარჯობა, მაინტერესებს „'+subject+'“.',date?'თარიღი — '+dateLabel(date):'','მგზავრების რაოდენობა — '+people+'.',note.trim(),'გთხოვთ, მომწეროთ ფასი და დეტალები.'].filter(Boolean).join('\n');
 const copy=async()=>{try{await navigator.clipboard.writeText(message);set(true)}catch{const el=ref.current.querySelector('textarea[readonly]');el?.select()}};
 return <dialog ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><section className="modal"><button className="close" aria-label="დახურვა" onClick={close}><X/></button><h2>{subject.length>130?"არჩეული ტურები":subject}</h2>{subject.length>130&&<p>{subject}</p>}
 <div className="row"><label>თარიღი<input type="date" min={today} value={date} onChange={e=>setDate(validDate(e.target.value))}/></label><div>მგზავრები<Counter value={people} change={count}/></div></div>
 <label>დამატებითი ინფორმაცია<textarea maxLength="800" placeholder="მაგ. შეხვედრის ადგილი, ფრენის ნომერი…" value={note} onChange={e=>setNote(e.target.value)}/></label>
 {!s.whatsapp&&<><p>დააკოპირე მოთხოვნა და გამოგვიგზავნე Messenger-ში.</p><textarea className="msg" readOnly value={message}/><button className="copy" onClick={copy}>{copied?<Check size={18}/>:<Copy size={18}/>}{copied?'დაკოპირდა':'მოთხოვნის კოპირება'}</button></>}
 <a className="btn" href={s.whatsapp?'https://wa.me/'+s.whatsapp.slice(1)+'?text='+encodeURIComponent(message):s.messenger} target="_blank" rel="noreferrer"><Mark/>{s.whatsapp?'WhatsApp-ზე გაგრძელება':'Messenger-ის გახსნა'}</a></section></dialog>
}
function Site(){
 const [saved,setSaved]=useState([]);
 const [paused,updatePaused]=useState(false);
 const setPaused=value=>{updatePaused(value);try{localStorage.setItem('pause-motion',String(value))}catch{}};
 useEffect(()=>{
  const pref=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>{let stopped=false;try{stopped=localStorage.getItem('pause-motion')==='true'}catch{}updatePaused(pref.matches||stopped)};
  sync();pref.addEventListener('change',sync);return()=>pref.removeEventListener('change',sync);
 },[]);
 useEffect(()=>{try{setSaved(JSON.parse(localStorage.getItem('saved')||'[]').filter(id=>tours.some(t=>t.id===id)))}catch{}},[]);
 const [subject,ask]=useState('');
 const toggle=id=>{const ids=saved.includes(id)?saved.filter(i=>i!==id):[...saved,id];setSaved(ids);try{localStorage.setItem('saved',JSON.stringify(ids))}catch{}};
 useEffect(()=>{if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()},[]);
 return <Ctx.Provider value={{saved,toggle,ask,paused,setPaused}}><div className={paused||!s.motion?"site still":"site animated"}><Header/>{!model.found?<main className="denied"><h1>გვერდი ვერ მოიძებნა</h1><a href="/">მთავარ გვერდზე დაბრუნება</a></main>:path==='/'?<main><Home/></main>:['/tours','/blog','/saved'].includes(path)?<Listing/>:<Detail/>}<Footer/><QuickChat/>{subject&&<RequestDialog subject={subject} close={()=>ask('')}/>}</div></Ctx.Provider>
}
return Site;
}
