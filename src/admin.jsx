import React,{useState,useRef,useEffect} from 'react';
import {Pencil,Plus,Save,Check,Trash2,Settings2,Newspaper,MapPinned,ImagePlus,Star,EyeOff,X,BriefcaseBusiness} from 'lucide-react';
import './admin.css';

const pages={tours:['ტურები',MapPinned],posts:['ბლოგი',Newspaper],services:['სერვისები',BriefcaseBusiness],settings:['საიტის პარამეტრები',Settings2]};
const photos=['amalfi','roma','aventino','it1','it3','it4','it5','it6','it7','it8','it9','it10'].map(name=>'/img/'+name+'.webp');
async function post(endpoint,body){
 const isFile=body instanceof File;
 const res=await fetch('/api/'+endpoint,{method:'POST',headers:{'X-Site-Editor':'1','Content-Type':isFile?body.type:'application/json'},body:isFile?body:JSON.stringify(body)});
 if(!res.ok)throw Error(({409:'სხვა ფანჯარაში მონაცემები შეიცვალა. შეინახე ტექსტის ასლი და განაახლე გვერდი.',400:'შეამოწმე ველები, ტელეფონის ნომერი და ბმულები.',403:'წვდომა შეზღუდულია. შედი საიტის მფლობელის ანგარიშით.',413:'ფაილი ან ტექსტი ძალიან დიდია.',415:'აირჩიე JPG, PNG ან WebP ფოტო.'})[res.status]||'შენახვა ვერ მოხერხდა. სცადე ხელახლა.');
 return res.json();
}
function Editor({kind,item,onSave,onClose,busy}){
 const [value,setValue]=useState(item),[uploading,upload]=useState(false),[error,showError]=useState('');
 const ref=useRef(),settings=kind==='settings',tour=kind==='tours',service=kind==='services',pic=settings?'cover':'image';
 useEffect(()=>{const dialog=ref.current;dialog.showModal();return()=>dialog.close()},[]);
 const change=(k,x)=>setValue(v=>({...v,[k]:x}));
 const field=(name,label,more={})=>{
  const Tag=more.rows?'textarea':'input';
  return <label>{label}<Tag value={value[name]??''} required maxLength="160" {...more} onChange={e=>change(name,e.target.value)}/></label>
 };
 async function uploadImage(e){
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  if(file.size>6*1024*1024){showError('ფოტოს ზომა 6 მბ-ს არ უნდა აღემატებოდეს.');return}
  upload(true);showError('');
  try{const data=await post('upload',file);change(pic,data.path)}catch(err){showError(err.message)}finally{upload(false)}
 }
 async function submit(e){
  e.preventDefault();showError('');
  const copy={...value};
  if(settings){
   const digits=copy.whatsapp.trim().replace(/[ ()-]/g,'').replace(/^00/,'+');
   copy.whatsapp=digits&&!digits.startsWith('+')?'+'+digits:digits;
   if(copy.whatsapp&&!/^\+[1-9][0-9]{7,14}$/.test(copy.whatsapp)){showError('მიუთითე ნომერი ქვეყნის კოდით, მაგალითად +39 და სრული ნომერი.');return}
  }
  if(tour)copy.days=Number(copy.days);
  try{await onSave(copy)}catch(err){showError(err.message)}
 }
 const close=()=>{if(!busy&&!uploading&&(JSON.stringify(item)===JSON.stringify(value)||confirm('გსურს დახურვა ცვლილებების შენახვის გარეშე?')))onClose()};
 return <dialog ref={ref} className="editor" onCancel={e=>{e.preventDefault();close()}}><form onSubmit={submit}>
 <div className="row editorTop"><h2>{pages[kind][0]}</h2><button type="button" onClick={close} aria-label="დახურვა"><X/></button></div>
 {settings?<>{field('whatsapp','WhatsApp ნომერი ქვეყნის კოდით',{type:'tel',required:false,maxLength:24,placeholder:'+39 …'})}
 <p>ნომრის დამატების შემდეგ საიტზე WhatsApp-ის ღილაკი გამოჩნდება. ცარიელი ველის შემთხვევაში სტუმრები Messenger-ით დაგიკავშირდებიან.</p>
 {field('facebook','Facebook',{type:'url',maxLength:500})}{field('messenger','Messenger (m.me)',{type:'url',maxLength:500})}
 {field('instagram','Instagram',{type:'url',required:false,maxLength:500})}{field('tiktok','TikTok',{type:'url',required:false,maxLength:500})}
 {field('slogan','მთავარი გვერდის ქვესათაური',{maxLength:130})}{field('about','ჩვენ შესახებ',{rows:6,maxLength:5000})}{field('location','მთავარ ფოტოზე მითითებული ადგილი',{maxLength:80})}
 </>:<>
 {field('title','სათაური')}
 {tour&&<><div className="pair">{field('city','მიმართულება',{maxLength:80})}{field('region','რეგიონი',{maxLength:80})}</div>
 <div className="pair">{field('days','დღეების რაოდენობა',{type:'number',min:1,max:365})}{field('price','ფასი ვალუტით',{maxLength:55,required:false,placeholder:'მაგ. 90 € / ადამიანი'})}</div>
 <p>თუ ფასს არ მიუთითებ, გამოჩნდება „ფასი შეთანხმებით“.</p></>}
 {kind==='posts'&&field('category','კატეგორია',{maxLength:60})}
 {kind==='posts'&&field('source','Facebook პოსტის ბმული',{type:'url',required:false,maxLength:600})}
 {field('body',tour?'მარშრუტი':service?'მოკლე აღწერა':'სტატიის ტექსტი',{rows:service?4:10,maxLength:40000})}
 {!service&&<p>სათაურის შემდეგ ტექსტი ახალი ხაზიდან დაიწყე. აბზაცები ცარიელი ხაზით გამოყავი.</p>}
 </>}
 {!service&&<fieldset><legend>{settings?'მთავარი ფოტო':'ფოტო'}</legend><img className="selectedPhoto" src={value[pic]} alt="არჩეული ფოტო"/><div className="picker">{photos.map((src,i)=><button key={src} type="button" aria-pressed={value[pic]===src} onClick={()=>change(pic,src)}><img alt={'ფოტო '+(i+1)} src={src}/></button>)}</div>
 <label className="upload"><ImagePlus size={19}/>{uploading?'იტვირთება…':'ფოტოს ატვირთვა'}<input type="file" disabled={uploading||busy} accept="image/jpeg,image/png,image/webp" onChange={uploadImage}/></label>
 <p>JPG, PNG ან WebP, მაქსიმუმ 6 მბ</p></fieldset>}
 {!settings&&!service&&<label className="check"><input type="checkbox" checked={value.visible} onChange={e=>change('visible',e.target.checked)}/>გამოჩნდეს საიტზე</label>}
 {error&&<div className="warning" role="alert">{error}</div>}
 <div className="editorFoot"><button type="button" onClick={close}>გაუქმება</button><button type="submit" disabled={busy||uploading} className="btn"><Save size={18}/>{busy?'ინახება…':'შენახვა'}</button></div>
 </form></dialog>
}
export default function Admin({model}){
 const [data,set]=useState(model.data),[rev,setRev]=useState(model.revision),[kind,tab]=useState('tours'),[item,edit]=useState(null),[busy,lock]=useState(false),[msg,notify]=useState(''),[error,warn]=useState('');
 const service=kind==='services',items=data[kind],tour=kind==='tours';
 async function commit(next){
  if(busy)return;
  lock(true);warn('');notify('');
  try{const {revision}=await post('content',{data:next,revision:rev});setRev(revision);set(next);edit(null);notify('ცვლილებები შენახულია')}finally{lock(false)}
 }
 function add(){
  const common={id:crypto.randomUUID(),visible:true,title:'',body:'',image:photos[0]};
  edit(tour?{...common,city:'',region:'',days:1,price:''}:{...common,category:'რჩევები'});
 }
 function save(value){
  if(kind==='settings')return commit({...data,settings:value});
  const list=items.some(i=>i.id===value.id)?items.map(i=>i.id===value.id?value:i):[value,...items];
  return commit({...data,[kind]:list});
 }
 function reorder(x,remove=false){
  if(remove&&!confirm('წაიშალოს „'+x.title+'“?'))return;
  const list=items.filter(y=>y.id!==x.id);if(!remove)list.unshift(x);
  commit({...data,[kind]:list}).catch(e=>warn(e.message));
 }
 return <div className="admin"><header><div className="shell row"><img width="62" src="/img/gocha.jpg" alt="Gocha’s Tours"/><h1>მართვის პანელი</h1><a href="/" target="_blank" rel="noreferrer">საიტის ნახვა</a></div></header>
 <main className="shell"><aside>{Object.entries(pages).map(([k,[label,Icon]])=><button key={k} aria-pressed={k===kind} disabled={busy} onClick={()=>{tab(k);warn('');notify('')}}><Icon size={20}/>{label}</button>)}</aside>
 <section><div className="row"><h2>{pages[kind][0]}</h2>{kind!=='settings'&&!service&&<button className="btn" disabled={busy} onClick={add}><Plus size={19}/>{tour?'ახალი ტური':'ახალი სტატია'}</button>}</div>
 {msg&&<p role="status" className="success"><Check size={20}/>{msg}</p>}{error&&<p role="alert" className="warning">{error}</p>}
 {kind==='settings'?<div className="options"><h3>საკონტაქტო ინფორმაცია და მთავარი გვერდი</h3><p>WhatsApp — {data.settings.whatsapp||'ნომერი დასამატებელია'}</p><p>შეცვალე სოციალური ქსელების ბმულები, მთავარი ფოტო და ტექსტები.</p><button className="btn" onClick={()=>edit(data.settings)}><Pencil size={18}/>რედაქტირება</button></div>:<>
 {!service&&<p className="help">ვარსკვლავით ჩანაწერს პირველ ადგილზე გადაიტან. მთავარ გვერდზე ჩანს პირველი {tour?'ოთხი ტური':'სამი სტატია'}.</p>}
 {items.map((x,i)=><article key={x.id}>{x.image&&<img src={x.image} alt=""/>}<div><h3>{x.title}</h3><span>{service?x.body:tour?x.price||'ფასი შეთანხმებით':x.category}</span>{x.visible===false&&<span className="hidden"><EyeOff size={14}/>დამალულია</span>}</div>
 <div className="tools">{!service&&<button aria-label="პირველ ადგილზე გადატანა" title="პირველ ადგილზე გადატანა" disabled={busy||i===0} onClick={()=>reorder(x)}><Star size={19} fill={i===0?'currentColor':'none'}/></button>}<button aria-label="რედაქტირება" title="რედაქტირება" disabled={busy} onClick={()=>edit(x)}><Pencil size={19}/></button>{!service&&<button className="danger" aria-label="წაშლა" title="წაშლა" disabled={busy} onClick={()=>reorder(x,true)}><Trash2 size={19}/></button>}</div>
 </article>)}</>}
 </section></main>
 {item&&<Editor item={item} kind={kind} busy={busy} onSave={save} onClose={()=>edit(null)}/>}</div>
}
