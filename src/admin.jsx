import {translatedCopy} from './translate.js';
import {italyToday} from './journey.js';
import {CropPhoto,SortGrip,PriceGrid,Notice} from './admin-tools';
import {Crop,TableProperties} from './admin-icons';
import {portal} from './view.js';
import {published} from './catalog.js';
import {flagImages} from './flags.js';
import {languages,fields} from './locales.js';
import {groups,units} from './italy';
import React,{useState,useEffect,useRef} from 'react';
import {UserRound,Pencil,Plus,Save,Check,Trash2,Settings2,Newspaper,MapPinned,ImagePlus,Eye,EyeOff,X,BriefcaseBusiness,Images,MessageCircleQuestion,Search,ChevronUp,ChevronDown,Phone,LayoutTemplate,Copy,Undo2,Image as Picture} from './admin-icons';
import {photos,sections,serviceIcons,listIssue,reorder,upgrade} from './catalog';

const pages={
 tours:['ტურები',MapPinned,'ახალი ტური','ახალი ტურის დასამატებლად აირჩიე „ახალი ტური“. არსებული ტურისთვის დააჭირე „შეცვლას“.'],
 posts:['ბლოგი',Newspaper,'ახალი სტატია','პირველი ოთხი გამოქვეყნებული სტატია მთავარ გვერდზეც ჩანს.'],
 slides:['სლაიდები',Images,'ახალი სლაიდი','პირველი ხილული ფოტო საიტის გახსნისას გამოჩნდება.'],
 services:['სერვისები',BriefcaseBusiness,'ახალი სერვისი','თითოეულ სერვისს შეგიძლია ფასი და შესაბამისი აიქონი დაუმატო.'],
 faq:['კითხვები და პასუხები',MessageCircleQuestion,'ახალი კითხვა','მთავარი გვერდის ბოლოს ხშირად დასმული კითხვები გამოჩნდება.'],
 home:['მთავარი გვერდი',LayoutTemplate],
 guide:['გაიცანი გოჩა',UserRound],
 about:['ჩვენ შესახებ',Picture],
 contacts:['კონტაქტი',Phone],
 brand:['საიტის პარამეტრები',Settings2]
};

async function post(endpoint,body){
 const isFile=body instanceof File;
 const res=await fetch('/api/'+endpoint,{method:'POST',headers:{'X-Site-Editor':'1','Content-Type':isFile?body.type:'application/json'},body:isFile?body:JSON.stringify(body)});
 const answer=await res.json().catch(()=>({}));
 if(!res.ok)throw Error(answer.error||({409:'სხვა ფანჯარაში მონაცემები შეიცვალა. დააკოპირე ცვლილებები და განაახლე გვერდი.',400:'შეამოწმე ველები, ნომერი და ბმულები.',403:'შედი საიტის მფლობელის ანგარიშით.',413:'ფაილი ან ტექსტი ძალიან დიდია.',415:'აირჩიე JPG, PNG ან WebP ფოტო.'})[res.status]||'შენახვა ვერ მოხერხდა. სცადე ხელახლა.');
 return answer;
}

function newItem(kind,data){
 const id=crypto.randomUUID(),visible=true;
 const base={id,title:'',visible,body:''};
 const photo=photos.find(p=>!data.slides.some(x=>x.image===p.image));
 const article={...base,image:photos[0].image,gallery:[]};
 return {
  slides:{id,visible,title:photo?.title||'',image:photo?.image||''},
  tours:{...article,image:'',group:'tour',unit:'person',city:'',region:'',days:1,price:''},
  posts:{...article,category:'რჩევები',source:''},
  services:{...base,icon:'guide',action:'contact',price:''},
  faq:base
 }[kind];
}
function Media({kind,field,title,value,update,library,taken,busy,setUpload,showError}){
 const gallery=field==='gallery';
 const selection=gallery?value.gallery:[value[field]];
 const options=field==='guideImage'?[{image:'/img/guide.webp',title:'AI ილუსტრაცია'},...library]:kind==='brand'?[{image:'/img/roma-transfer.jpg',title:'Roma & Transfer'},...library]:library;
 const selected=src=>selection.includes(src);
 function choose({image,title}){
  if(gallery){
   if(!selected(image)&&selection.length>=12)return showError('გალერეაში მაქსიმუმ 12 დამატებითი ფოტო ეტევა.');
   update({gallery:selected(image)?selection.filter(src=>src!==image):[...selection,image]});
  }else{
   const patch={[field]:image};
   if(kind==='slides')patch.title=title||'';
   if(field==='image'&&value.gallery)patch.gallery=value.gallery.filter(src=>src!==image);
   update(patch);
  }
  showError('');
 }
 const [crop,setCrop]=useState(null),[over,hover]=useState(false),[result,status]=useState('');
 const ratio=kind==='brand'?1:kind==='slides'||kind==='home'?3:kind==='posts'?16/9:4/3;
 async function upload(files){
  if(!files.length||busy)return;
  if(!gallery&&files.length>1)return showError('აირჩიე ერთი ფოტო.');
  if(gallery&&selection.length+files.length>12)return showError('გალერეაში მაქსიმუმ 12 დამატებითი ფოტო ეტევა.');
  setUpload(field);showError('');status('');
  const paths=[];
  try{
   for(const file of files){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>6*1024*1024)throw Error('აირჩიე JPG, PNG ან WebP ფოტო 6 მბ-მდე.');
    const check=new Image(),url=URL.createObjectURL(file);
    try{check.src=url;await check.decode()}catch{throw Error('ფოტო ვერ გაიხსნა. სცადე სხვა ფაილი.')}finally{URL.revokeObjectURL(url)}
    paths.push((await post('upload',file)).path);
   }
   status('ატვირთულია · '+paths.length);
  }catch(err){showError(err.message)}finally{
   if(gallery&&paths.length)update({gallery:[...selection,...paths]});
   if(!gallery&&paths.length)choose({image:paths[0],title:value.title});
   setUpload('');
  }
 }
 async function openCrop(src){
  if(busy)return;
  const image=new Image();image.src=src;
  try{await image.decode();setCrop(image)}catch{showError('ფოტო ვერ გაიხსნა.')}
 }
 async function replace(file){
  const old=crop.src;setCrop(null);setUpload(field);showError('');
  try{
   const {path}=await post('upload',file);
   if(gallery)update({gallery:selection.map(src=>new URL(src,location.href).href===old?path:src)});
   else choose({image:path,title:value.title});
   status('ფოტო მოიჭრა. ცვლილების დასადასტურებლად შეინახე ჩანაწერი.');
  }catch(err){showError(err.message)}finally{setUpload('')}
 }
 const picker=<div className="picker">{options.map(({image,title},i)=>{
  const disabled=taken.includes(image)||gallery&&value.image===image;
  const name=(title||'ატვირთული ფოტო '+(i+1))+(disabled?' · უკვე გამოყენებულია':'');
  return <button key={image} type="button" title={name} aria-label={name} disabled={disabled||!!busy} aria-pressed={selected(image)} onClick={()=>choose({image,title})}>
   <img src={image} alt="" loading="lazy"/>{selected(image)&&<Check size={18}/>}
  </button>
 })}</div>;
 return <fieldset className="mediaPicker"><legend>{title}</legend>
 {crop&&<CropPhoto source={crop} startRatio={ratio} onReady={replace} onCancel={()=>setCrop(null)}/>}
 {gallery?<div className="galleryList">{selection.map((src,i)=><div key={src}>
 <button type="button" disabled={!!busy} onClick={()=>choose({image:src})} aria-label={'ფოტოს ამოღება '+(i+1)}><img src={src} alt=""/><X size={18}/></button>
 <button type="button" disabled={!!busy} className="cut" onClick={()=>openCrop(src)} aria-label={'მოჭრა '+(i+1)}><Crop size={16}/>მოჭრა</button>
 </div>)}</div>:value[field]&&<>
 <img className={'selectedPhoto '+(kind==='brand'?'logoPhoto':'')} src={value[field]} alt="არჩეული ფოტო"/>
 <button type="button" disabled={!!busy} className="cut" onClick={()=>openCrop(value[field])}><Crop size={17}/>ფოტოს მოჭრა</button></>}
 {kind==='tours'?<details className="photoLibrary"><summary>აირჩიე არსებული ფოტოებიდან</summary>{picker}</details>:picker}
 <label className={'upload'+(over?' over':'')} onDragOver={e=>{e.preventDefault();hover(true)}} onDragLeave={()=>hover(false)}
 onDrop={e=>{e.preventDefault();hover(false);upload([...e.dataTransfer.files])}}>
 <ImagePlus size={20}/>{busy===field?'იტვირთება…':'გადმოათრიე ან აირჩიე '+(gallery?'ფოტოები':'ფოტო')}
 <input type="file" multiple={gallery} disabled={!!busy} accept="image/jpeg,image/png,image/webp" onChange={e=>{upload([...e.target.files]);e.target.value=''}}/></label>
 {result&&<div className="uploadResult" role="status">{result}</div>}
 <p>JPG, PNG ან WebP · მაქსიმუმ 6 მბ</p></fieldset>
}
function DraftPreview({kind,value,data,locale,dismiss}){
 const dialog=useRef(),box=useRef();
 const [mobile,setMobile]=useState(true),[width,setWidth]=useState(0);
 const [card,setCard]=useState(false);
 useEffect(()=>{
  const node=dialog.current;
  node.showModal();
  const observer=new ResizeObserver(([entry])=>setWidth(entry.contentRect.width));
  observer.observe(box.current);
  return ()=>{observer.disconnect();node.close()};
 },[]);
 const slide=kind==='slides',profile=kind==='guide'||kind==='about';
 const draft={...value,visible:true,days:Number(value.days)||1};
 const model=published(profile?{...data,settings:value}:{...data,[kind]:[draft,...data[kind].filter(x=>x.id!==draft.id)]});
 const route=profile?(kind==='about'?'/about':'/'):slide?'/':(kind==='posts'?'/blog/':'/tours/')+draft.id;
 const view=portal({data:model,lang:locale},new URL(route,location.origin));
 const content=kind==='guide'?view.previewGuide():card?view.previewCard():view.render();
 const size=mobile?390:1280;
 const scale=Math.min(1,width/size);
 const doc='<!doctype html><html lang="'+locale+'"><head><link rel="stylesheet" href="/app.css"><style>body{pointer-events:none}*{animation:none!important;transition:none!important}</style></head><body><div id="root" inert>'+content+'</div></body></html>';
 return <dialog ref={dialog} className="draftPreview" aria-label="წინასწარი ნახვა" onCancel={e=>{e.preventDefault();e.stopPropagation();dismiss()}}>
 <div className="previewBar">
 <button type="button" aria-pressed={mobile} onClick={()=>setMobile(true)}>ტელეფონი</button>
 <button type="button" aria-pressed={!mobile} onClick={()=>setMobile(false)}>კომპიუტერი</button>
 {!slide&&!profile&&<button type="button" onClick={()=>setCard(!card)}>{card?'სრული გვერდი':'ბარათი'}</button>}
 <button type="button" onClick={dismiss}>დახურვა ×</button>
 </div>
 <div ref={box} className="previewBox">{width>0&&<iframe key={String(mobile)+card} title="წინასწარი ნახვა" sandbox="allow-same-origin" srcDoc={doc} style={{width:size,height:box.current.clientHeight/scale,transform:'scale('+scale+')'}}/>}</div>
 </dialog>
}

function Editor({kind,item,data,onSave,onClose,busy:saving}){
 const [automatic,setAutomatic]=useState(true),[translating,setTranslating]=useState(false);
 const busy=saving||translating;
 const [value,set]=useState(item),[uploading,upload]=useState(''),[error,showError]=useState('');
 const ref=useRef(),collection=sections.includes(kind),tour=kind==='tours',postItem=kind==='posts',service=kind==='services',faq=kind==='faq',slide=kind==='slides';
 const [preview,setPreview]=useState(false);
 const isNew=collection&&!data[kind].some(x=>x.id===item.id);
 const dirty=JSON.stringify(item)!==JSON.stringify(value);
 useEffect(()=>{const dialog=ref.current;dialog.showModal();return()=>dialog.close()},[]);
 useEffect(()=>{
  if(!dirty)return;
  const warn=e=>{e.preventDefault();e.returnValue=''};
  window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);
 },[dirty]);
 const update=patch=>set(v=>({...v,...patch}));
 const [locale,changeLocale]=useState('ka');
 const translate=(name,text)=>{
  const map=value.translations||{};
  update({translations:{...map,[locale]:{...map[locale],[name]:text}}});
 };
 const field=(name,label,more={})=>{
  const localized=locale!=='ka'&&fields[kind]?.includes(name);
  const Tag=more.rows?'textarea':'input';
  if(localized)return <label>{label} · {languages[locale]}<Tag lang={locale} {...more} required={false}
   maxLength={more.rows?more.maxLength:240} value={value.translations?.[locale]?.[name]||''}
   placeholder={value[name]||label} onChange={e=>translate(name,e.target.value)}/></label>;
  return <label>{label}<Tag value={value[name]??''} required maxLength={collection?160:80} {...more} onChange={e=>update({[name]:e.target.value})}/></label>
 };
 const toggle=(name,label)=><label className="check"><input type="checkbox" checked={value[name]} onChange={e=>update({[name]:e.target.checked})}/>{label}</label>;
 const dropdown=(name,label,choices)=><label>{label}<select value={value[name]} onChange={e=>update({[name]:e.target.value})}>{Object.entries(choices).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>;
 const library=[...photos,...Array.from(new Set([...data.tours,...data.posts,...data.slides,data.settings].flatMap(x=>[x.image,...(x.gallery||[]),x.logo,x.aboutImage,x.guideImage]).filter(x=>x?.startsWith('/media/')))).map(image=>({image}))];
 const taken=slide?data.slides.filter(x=>x.id!==item.id).map(x=>x.image):[];
 const media=(field,title)=><Media {...{kind,field,title,library,taken,value,update,showError}} busy={uploading||busy} setUpload={upload}/>;
 async function submit(e){
  e.preventDefault();
  if(busy||uploading)return;
  showError('');
  const copy=Object.fromEntries(Object.entries(value).map(([k,v])=>[k,typeof v==='string'?v.trim():v]));
  if(locale!=='ka'&&fields[kind].some(k=>!['overview','included','excluded','city','region'].includes(k)&&!copy[k]?.trim())){
   changeLocale('ka');return showError('ჯერ შეავსე სავალდებულო ველები ქართულად. თარგმანები შენარჩუნებულია.');
  }
  if(kind==='contacts'){
   copy.whatsapp2=copy.whatsapp2.replace(/[ ()-]/g,'').replace(/^00/,'+');
   if(copy.whatsapp2&&!copy.whatsapp2.startsWith('+'))copy.whatsapp2='+'+copy.whatsapp2;
   if(copy.whatsapp2&&!/^\+[1-9][0-9]{7,14}$/.test(copy.whatsapp2))return showError('მეორე ნომერი ქვეყნის კოდით მიუთითე.');
   const digits=copy.whatsapp.replace(/[ ()-]/g,'').replace(/^00/,'+');
   copy.whatsapp=digits&&!digits.startsWith('+')?'+'+digits:digits;
   if(copy.whatsapp&&!/^\+[1-9][0-9]{7,14}$/.test(copy.whatsapp))return showError('მიუთითე ნომერი ქვეყნის კოდით, მაგალითად +39 და სრული ნომერი.');
  }
  if(tour){
   if(!copy.title||!copy.body)return showError('ჩაწერე ტურის დასახელება და მარშრუტი.');
   if(!copy.image)return showError('ატვირთე მთავარი ფოტო ან აირჩიე არსებული ფოტოებიდან.');
   copy.days=Number(copy.days);
  }
  if(kind==='home')copy.interval=Number(copy.interval);
  if(slide&&!copy.image)return showError('აირჩიე ან ატვირთე ფოტო.');
  try{
   let ready=copy;
   if(automatic&&fields[kind]){
    setTranslating(true);
    ready=await translatedCopy(kind,item,copy,post);
   }
   await onSave(ready);
  }catch(err){showError(err.message)}finally{setTranslating(false)}
 }
 const display=locale==='ka'?value:{...value,...value.translations?.[locale]};
 const close=()=>{if(!busy&&!uploading&&(!dirty||confirm('დახურო ცვლილებების შენახვის გარეშე?')))onClose()};
 return <dialog ref={ref} className="editor" aria-busy={busy} onCancel={e=>{e.preventDefault();close()}}><form onSubmit={submit} inert={busy?true:undefined}>
 <div className="row editorTop"><h2>{isNew?pages[kind][2]:pages[kind][0]}</h2><button type="button" onClick={close} aria-label="დახურვა"><X size={18}/></button></div>
 {fields[kind]&&<div className="languageEditor">
  <div role="group" aria-label="ტექსტის ენა">{Object.entries(languages).map(([code,label])=><button type="button" key={code} aria-pressed={locale===code} onClick={()=>changeLocale(code)} lang={code}><img src={flagImages[code]} alt="" width="21" height="14"/>{label}</button>)}</div>
  <label className="check"><input type="checkbox" checked={automatic} onChange={e=>setAutomatic(e.target.checked)}/>ავტომატური თარგმნა</label>
  {automatic&&<p>შენახვისას შეცვლილი ქართული ტექსტის თარგმანები განახლდება. იმავე დროს ხელით ჩასწორებული თარგმანი შენარჩუნდება.</p>}
  {locale!=='ka'&&<p>ცარიელ ველში ქართული ტექსტი გამოჩნდება. ფასი და ფოტოები ყველა ენისთვის საერთოა.</p>}
 </div>}
 {kind==='contacts'&&<>
  {field('whatsapp2','მეორე ნომერი · WhatsApp და ზარები',{type:'tel',required:false,maxLength:24})}
  {field('whatsapp','მთავარი ნომერი · WhatsApp და ზარები',{type:'tel',required:false,maxLength:24,placeholder:'+39 …'})}
  <p>ცარიელი ველის შემთხვევაში WhatsApp-ის ნაცვლად სტუმრები Messenger-ით დაგიკავშირდებიან.</p>
  {field('address','ქალაქი და ქვეყანა')}
  {field('facebook','Facebook',{type:'url',maxLength:500})}{field('messenger','Messenger (m.me)',{type:'url',maxLength:500})}
  {field('instagram','Instagram',{type:'url',required:false,maxLength:500})}{field('tiktok','TikTok',{type:'url',required:false,maxLength:500})}
 </>}
 {kind==='home'&&<>
  {field('welcome','მისალმება',{maxLength:45})}
  <div className="pair">{field('firstLine','სათაურის პირველი ხაზი',{maxLength:12})}{field('secondLine','მეორე ხაზი',{maxLength:12})}</div>
  {field('slogan','ქვესათაური',{maxLength:130})}
  <div className="slidePreview"><img src={data.slides.find(x=>x.visible).image} alt=""/><div><span>{display.welcome}</span><b>{display.firstLine} <em>{display.secondLine}</em></b>{display.slogan}</div></div>
  {toggle('auto','სლაიდების ავტომატური ცვლა')}{value.auto&&field('interval','ცვლის ინტერვალი წამებში (4–30)',{type:'number',min:4,max:30})}
  <details className="moreEdit"><summary>განყოფილებების სათაურები</summary>
   {field('popularHeading','ტურები')}{field('servicesHeading','სერვისები')}{field('blogHeading','ბლოგი')}{field('faqHeading','კითხვები და პასუხები')}
  </details></>}
 {kind==='about'&&<>{field('aboutHeading','სათაური')}{field('about','ტექსტი',{rows:7,maxLength:5000})}{media('aboutImage','ფოტო')}
 </>}
 {kind==='guide'&&<>
  <h3>გაიცანი გოჩა · მთავარი გვერდი</h3>
  {media('guideImage','გოჩას ფოტო')}
  {field('guideTitle','სათაური')}
  {field('guideIntro','გოჩას შესახებ',{rows:5,maxLength:900})}
  {field('guideYears','რამდენი წელია გოჩა იტალიაში ცხოვრობს?',{required:false,type:'number',min:1,max:99,placeholder:'მაგ. 10'})}
  <p>{value.guideYears?value.guideYears+' წელია იტალიაში ვცხოვრობ':'მაგალითი — „10 წელია იტალიაში ვცხოვრობ“. ცარიელი ველი საიტზე არ გამოჩნდება.'}</p>
  {value.guideImage==='/img/guide.webp'&&<p>დროებითი AI ილუსტრაცია. სხვა ფოტოს არჩევისას წარწერა ავტომატურად გაქრება.</p>}
 </>}
 {kind==='brand'&&<>{field('brand','ბიზნესის სახელი')}{media('logo','საიტის ლოგო')}</>}
 {collection&&<>
  {slide&&<>{media('image','სლაიდის ფოტო')}<p>უკვე გამოყენებული ფოტოები დაბინდულია. ახალი ფოტოს ატვირთვისას მიუთითე შესაბამისი ადგილი.</p></>}
  {field('title',tour?'ტურის დასახელება':slide?'ადგილის დასახელება':faq?'კითხვა':'სათაური',{maxLength:slide?80:160})}
  {service&&<div className="pair">{dropdown('icon','აიქონი',serviceIcons)}{dropdown('action','დაჭერისას გაიხსნას',{contact:item.id==='hotel'?'განთავსება და მოთხოვნის ფორმა':'მოთხოვნის ფორმა',catalog:'ტურების სია'})}</div>}
  {service&&field('price','ფასი ვალუტით',{name:'price',maxLength:55,required:false,placeholder:'მაგ. 90 € / ადამიანი'})}
  {tour&&<>
   <div className="pair">
    {field('price','ფასი · '+units[value.unit],{name:'price',maxLength:55,required:false,placeholder:'მაგ. 90 €'})}
    {field('days',value.group==='stay'?'ღამეების რაოდენობა':'დღეების რაოდენობა',{type:'number',min:1,max:365})}
   </div>
   <p>თუ ფასს ცარიელს დატოვებ, საიტზე გამოჩნდება „შეთანხმებით“.</p>
   {field('overview','მოკლე აღწერა',{rows:2,required:false,maxLength:1000})}
   {field('body','მარშრუტი',{rows:5,maxLength:40000,placeholder:'მაგ. დილით კოლიზეუმთან შევხვდებით, შემდეგ პანთეონს მოვინახულებთ.'})}
   <p>წერე ჩვეულებრივად. ახალი პუნქტისთვის ერთი ხაზი ცარიელი დატოვე.</p>
   {media('image','მთავარი ფოტო')}
   <details className="moreEdit"><summary>დამატებითი ფოტოები · {value.gallery.length} / 12</summary>{media('gallery','ფოტოგალერეა')}</details>
   <details className="moreEdit"><summary>დამატებითი პარამეტრები</summary>
    <p>ქალაქი და რეგიონი მიუთითე, რომ ტური ამ ფილტრებითაც მოიძებნოს.</p>
    {field('city','ქალაქი ან მიმართულება',{maxLength:80,required:false})}
    {field('region','რეგიონი',{maxLength:80,required:false})}
    {dropdown('group','განყოფილება',groups)}
    {dropdown('unit','ფასის ერთეული',units)}
    {field('included','ფასში შედის · თითო პუნქტი ახალ ხაზზე',{rows:3,maxLength:1500,required:false})}
    {field('excluded','ფასში არ შედის · თითო პუნქტი ახალ ხაზზე',{rows:3,maxLength:1500,required:false})}
   </details>
  </>}
  {postItem&&field('category','კატეგორია',{maxLength:60})}
  {postItem&&field('source','Facebook პოსტის ბმული',{type:'url',required:false,maxLength:600})}
  {!slide&&!tour&&field('body',service?'მოკლე აღწერა':faq?'პასუხი':'სტატიის ტექსტი',{rows:service||faq?4:8,maxLength:40000})}
  {postItem&&<>
   <p>სათაურის შემდეგ ტექსტი ახალი ხაზიდან დაიწყე. აბზაცები ცარიელი ხაზით გამოყავი.</p>
   {media('image','მთავარი ფოტო')}
   <details className="moreEdit" open={value.gallery.length>0||undefined}><summary>ფოტოგალერეა · {value.gallery.length} / 12</summary>{media('gallery','დამატებითი ფოტოები')}</details>
  </>}
  {toggle('visible','გამოჩნდეს საიტზე')}
 </>}
 {preview&&<DraftPreview kind={kind} value={value} data={data} locale={locale} dismiss={()=>setPreview(false)}/>}
 <div className="editorFoot">{(tour||postItem||slide||kind==='guide'||kind==='about')&&<button type="button" disabled={(collection&&!value.image)||!!uploading} onClick={()=>setPreview(true)}><Eye size={18}/>წინასწარი ნახვა</button>}{error&&<div className="warning" role="alert">{error}</div>}<div className="row"><button type="button" onClick={close}>გაუქმება</button><button type="submit" disabled={busy||!!uploading} className="btn"><Save size={18}/>{translating&&!saving?'ითარგმნება…':busy?'ინახება…':'შენახვა'}</button></div></div>
 </form></dialog>
}
const summaries={
 home:s=>s.firstLine+' '+s.secondLine,brand:s=>s.brand,contacts:s=>s.whatsapp||'Messenger',guide:s=>s.guideTitle,about:s=>s.aboutHeading
};
export default function Admin({model}){
 const [data,set]=useState(model.data),[rev,setRev]=useState(model.revision),[kind,tab]=useState('tours'),[item,edit]=useState(null),[busy,lock]=useState(false),[msg,notify]=useState(''),[error,warn]=useState('');
 const [group,pickGroup]=useState(''),[query,search]=useState(''),[undo,back]=useState(null);
 const [prices,showPrices]=useState(false);
 const [visibility,setVisibility]=useState('all');
 const collection=sections.includes(kind),items=collection?data[kind]:[],tour=kind==='tours',setting=data.settings;
 const list=items.filter(x=>visibility==='all'||x.visible===(visibility==='visible')).filter(x=>!tour||!group||group===x.group).filter(x=>[x.title,x.city,x.region,x.category].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
 const [label,Icon,createLabel,help]=pages[kind];
 function choose(k){setVisibility('all');pickGroup('');tab(k);warn('');notify('');search('')}
 async function commit(next,restoring=false){
  if(busy)return;
  const issue=listIssue(next);
  if(issue)throw Error(issue);
  lock(true);warn('');notify('');
  try{
   const normalized=upgrade(next);
   if(!restoring&&kind==='tours'){
    const previous=new Map(data.tours.map(t=>[t.id,t]));
    normalized.tours=normalized.tours.map(t=>{
     const old=previous.get(t.id);
     return old?.price===t.price&&old?.unit===t.unit?t:{...t,priceDate:t.price?italyToday():''};
    });
   }
   const {revision}=await post('content',{data:normalized,revision:rev});
   back(restoring?null:data);setRev(revision);set(normalized);edit(null);notify(restoring?'ცვლილება გაუქმდა':'შენახულია');
  }finally{lock(false)}
 }
 async function save(value){
  if(!collection)return commit({...data,settings:value});
  const existing=items.some(i=>i.id===value.id);
  const next=existing?items.map(i=>i.id===value.id?value:i):kind==='slides'?[...items,value]:[value,...items];
  await commit({...data,[kind]:next});
  if(!existing){search('');setVisibility('all')}if(tour&&group&&group!==value.group)pickGroup('');
 }
 function change(items){commit({...data,[kind]:items}).catch(e=>warn(e.message))}
 function remove(x){if(confirm('წაიშალოს „'+x.title+'“?'))change(items.filter(y=>y.id!==x.id))}
 function duplicate(x){edit({...x,id:crypto.randomUUID(),title:(x.title+' (ასლი)').slice(0,160),visible:false})}
 const settingImage={brand:setting.logo,home:setting.cover,guide:setting.guideImage,about:setting.aboutImage}[kind];
 return <div className="admin"><header><div className="shell row"><img width="58" height="58" src={setting.logo} alt={setting.brand}/><h1>მართვის პანელი</h1><a href="/" target="_blank" rel="noreferrer"><Eye size={18}/>საიტის ნახვა</a></div></header>
 <main className="shell"><aside>{Object.entries(pages).map(([k,[label,Symbol]])=><button key={k} aria-pressed={k===kind} disabled={busy} onClick={()=>choose(k)}><Symbol size={18}/>{label}{sections.includes(k)&&<span>{data[k].length}</span>}</button>)}</aside>
 <section><div className="row pageTitle"><h2>{label}</h2>{collection&&<button className="btn" disabled={busy} onClick={()=>edit(newItem(kind,data))}><Plus size={18}/>{createLabel}</button>}</div>
 {(error||msg)&&<Notice text={error||msg} error={!!error} dismiss={()=>{warn('');notify('')}}/>}
 {undo&&<div className="status"><button disabled={busy} onClick={()=>commit(undo,true).catch(e=>warn(e.message))}><Undo2 size={18}/>ბოლო ცვლილების გაუქმება</button></div>}
 {tour&&<button className="priceOpen" disabled={busy} onClick={()=>showPrices(true)}><TableProperties size={18}/>ფასების ცხრილი</button>}
 {prices&&<PriceGrid rows={items} busy={busy} close={()=>showPrices(false)} save={async changes=>{
  await commit({...data,tours:items.map(x=>Object.hasOwn(changes,x.id)?{...x,price:changes[x.id]}:x)});
  showPrices(false);
 }}/>}
 {!collection?<div className="options">
 {settingImage?<img className={kind==='brand'?'logoPhoto':''} src={settingImage} alt=""/>:<Icon size={18}/>}
 <h3>{summaries[kind](setting)}</h3><p>{kind==='home'?setting.slogan:kind==='contacts'?setting.address:kind==='guide'?setting.guideIntro:kind==='about'?setting.about:'ლოგო და ბიზნესის სახელი'}</p>
 <div className="actions"><button className="btn" disabled={busy} onClick={()=>edit(setting)}><Pencil size={18}/>რედაქტირება</button>
 {(kind==='home'||kind==='about')&&<button onClick={()=>choose('guide')}><UserRound size={18}/>გაიცანი გოჩა</button>}
 {kind==='home'&&<button onClick={()=>choose('slides')}><Images size={18}/>სლაიდები</button>}</div>
 </div>:<>
 <p className="help">{help}</p>
 {tour&&<select aria-label="ტურის კატეგორია" value={group} onChange={e=>pickGroup(e.target.value)}><option value="">ყველა კატეგორია</option>{Object.entries(groups).map(([k,g])=><option key={k} value={k}>{g}</option>)}</select>}
 <div className="filterBar"><label><Search size={18}/><input placeholder="ძებნა" type="search" value={query} onChange={e=>search(e.target.value)} aria-label="ჩანაწერების ძებნა"/></label><div className="visibility" role="group" aria-label="ხილვადობა">
 {Object.entries({all:'ყველა',visible:'ხილული',hidden:'დამალული'}).map(([key,name])=><button type="button" key={key} aria-pressed={key===visibility} onClick={()=>setVisibility(key)}>{name} <b>{key==='all'?items.length:items.filter(x=>x.visible===(key==='visible')).length}</b></button>)}
 </div></div>
 {list.map(x=>{
  const index=items.indexOf(x);
  return <article key={x.id} data-row={index} className={!x.visible?'draft':''}>
   {visibility==='all'&&!group&&!query&&<SortGrip disabled={busy} move={offset=>change(reorder(items,x.id,offset))}/>}
   {x.image?<img src={x.image} alt=""/>:<div className="itemIcon"><Icon size={18}/></div>}
   <div className="description"><h3>{x.title}</h3><span>{tour?groups[x.group]+' · '+x.days+(x.group==='stay'?' ღამე · ':' დღე · ')+(x.price||'ფასი შეთანხმებით'):kind==='slides'?(data.slides.find(y=>y.visible)?.id===x.id?'მთავარი ფოტო':'სლაიდი '+(index+1)):x.category||x.price||x.body}</span>{!x.visible&&<span className="hidden"><EyeOff size={18}/>დამალულია</span>}</div>
   <div className="tools">
    <button className="editItem" disabled={busy} onClick={()=>edit(x)}><Pencil size={18}/>შეცვლა</button>
    <button className={x.visible?'':'showItem'} aria-label={x.visible?'დამალვა':'გამოჩენა'} title={x.visible?'დამალვა':'გამოჩენა'} disabled={busy} onClick={()=>save({...x,visible:!x.visible}).catch(e=>warn(e.message))}>{x.visible?<EyeOff size={18}/>:<><Eye size={18}/>გამოჩენა</>}</button>
    <button aria-label="ზემოთ გადატანა" title="ზემოთ გადატანა" disabled={busy||!index||!!query||visibility!=='all'||!!group} onClick={()=>change(reorder(items,x.id,-1))}><ChevronUp size={18}/></button>
    <button aria-label="ქვემოთ გადატანა" title="ქვემოთ გადატანა" disabled={busy||index===items.length-1||!!query||visibility!=='all'||!!group} onClick={()=>change(reorder(items,x.id,1))}><ChevronDown size={18}/></button>
    {kind!=='slides'&&<button aria-label="ასლის შექმნა" title="ასლის შექმნა" disabled={busy} onClick={()=>duplicate(x)}><Copy size={18}/></button>}
    <button className="danger" aria-label="წაშლა" title="წაშლა" disabled={busy} onClick={()=>remove(x)}><Trash2 size={18}/></button>
   </div>
  </article>
 })}
 {!list.length&&<p className="help">{query||visibility!=='all'?'ჩანაწერი ვერ მოიძებნა.':'ჯერ ჩანაწერები არ არის.'}</p>}
 </>}</section></main>
 {item&&<Editor item={item} data={data} kind={kind} busy={busy} onSave={save} onClose={()=>edit(null)}/>}</div>
}
