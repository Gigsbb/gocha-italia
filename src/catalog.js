import {translator} from './locales.js';
import {enrich,photoLibrary} from './italy.js';
export const photos = [
 ['amalfi','პოზიტანო, იტალია'],['roma','რომი, იტალია'],['it1','ვატიკანი, რომი'],
 ['aventino','ავენტინი, რომი'],['it3','ტოსკანა, იტალია'],['it4','კოლიზეუმი, რომი'],
 ['it5','ვენეცია, იტალია'],['it6','ფლორენცია, იტალია'],['it7','კომოს ტბა, იტალია'],
 ['it8','პოზიტანოს სანაპირო'],['it9','მილანი, იტალია'],['it10','პიზა, იტალია']
].map(([id,title])=>({id,title,image:'/img/'+id+'.webp'})).concat(photoLibrary);

export const sections=['tours','posts','slides','services','faq'];
export const serviceIcons={tours:'კომპასი',plane:'თვითმფრინავი',car:'ავტომობილი',hotel:'განთავსება',ticket:'ბილეთი',food:'რესტორანი',wine:'ღვინო',guide:'გიდი',photo:'ფოტო',map:'რუკა'};
export const labels={
 welcome:'Benvenuti in Italia',firstLine:'აღმოაჩინე',secondLine:'იტალია',
 popularHeading:'ერთდღიანი ტურები',blogHeading:'სამოგზაურო ბლოგი',
 aboutHeading:'ჩვენ შესახებ',servicesHeading:'ჩვენი სერვისები',faqHeading:'ხშირად დასმული კითხვები',
 address:'რომი, იტალია',brand:'Roma & Transfer',logo:'/img/roma-transfer.jpg',aboutImage:'/img/roma.webp',
 interval:7,auto:true,motion:true
};
const faqs=[
 ['reserve','როგორ შევუკვეთო ტური?','ტურის გვერდზე მიუთითე თარიღი და მგზავრების რაოდენობა. დააჭირე „ტურის მოთხოვნას“, გადაამოწმე ტექსტი და გაუგზავნე გოჩას WhatsApp-ში. ჯავშანს გოჩა დაგიდასტურებს.'],
 ['price','როგორ გავიგო, რა დამიჯდება ტური?','მოგვწერე სასურველი მარშრუტი, თარიღი და მგზავრების რაოდენობა. წინასწარ დავაზუსტებთ ტრანსპორტის, გიდისა და შესასვლელი ბილეთების ღირებულებას.'],
 ['transfer','შემიძლია მხოლოდ ტრანსფერის შეკვეთა?','დიახ. მოგვწერე, რომელ აეროპორტში და როდის ჩამოფრინდები, რა ნომერია შენი რეისი და სად მიგიყვანოთ. ისიც გვითხარი, რამდენი მგზავრი იქნებით და რამდენი ჩანთა გექნებათ.'],
 ['combine','შემიძლია რამდენიმე ქალაქი ერთ მოგზაურობაში გავაერთიანო?','დიახ. სასურველ ტურებზე გულს დააჭირე. შემდეგ გახსენი „რჩეულები“ და გამოგვიგზავნე სია. მარშრუტს ერთად შევადგენთ.']
].map(([id,title,body])=>({id,title,body,visible:true}));

function legacySlides(settings){
 const base=photos.slice(0,3).map(({id,title,image})=>({id,title,image,visible:true}));
 const {cover,location}=settings;
 // The original editor could point the Positano slide at the fixed Rome or Vatican image.
 if(!cover||base.some(x=>x.image===cover&&x.title===location))return base;
 if(base.slice(1).some(x=>x.image===cover))return base;
 return [{id:'lead',image:cover,title:location,visible:true},...base.slice(1)];
}
export function upgrade(data){
 const launching=(data.edition||0)<5;
 data=enrich(data);
 const settings={...labels,
  guideImage:'/img/guide.webp',guideYears:'',
  guideTitle:'გაიცანი გოჩა — შენი გიდი იტალიაში',
  guideIntro:'რომში ვცხოვრობ და სტუმრებს ამ ქალაქის ამბებს ქართულად ვუყვები. კოლიზეუმის შემდეგ შეგვიძლია ავენტინზე ავიდეთ და გასაღების ჭუჭრუტანიდან წმინდა პეტრეს გუმბათს გავხედოთ. მომწერე, რისი ნახვა გინდა და რამდენი დრო გაქვს. მარშრუტს ერთად შევადგენთ.',
  ...data.settings};
 if(settings.whatsapp2===undefined){
  if(settings.whatsapp==='+393298156081')settings.whatsapp='+393274154620';
  settings.whatsapp2='+393298156081';
 }
 const slides=data.slides??legacySlides(settings);
 const cover=slides.find(x=>x.visible);
 return {...data,settings:{...settings,cover:cover.image,location:cover.title},slides,
  faq:(data.faq??faqs).map(x=>launching&&x.id==='combine'?{...x,visible:false}:x),
  services:data.services.map(x=>({visible:true,action:x.id==='tours'?'catalog':'contact',icon:Object.hasOwn(serviceIcons,x.id)?x.id:'tours',...x})),
  tours:data.tours.map(x=>({gallery:[],...x})),posts:data.posts.map(x=>({gallery:[],...x}))};
}
export function listIssue(data){
 const active=data.slides.filter(x=>x.visible);
 if(!active.length)return 'მინიმუმ ერთი სლაიდი უნდა იყოს ხილული.';
 if(active.length>10)return 'ერთდროულად 10 სლაიდის ჩვენება შეიძლება.';
 if(new Set(data.slides.map(x=>x.image)).size!==data.slides.length)return 'ეს ფოტო უკვე გამოყენებულია სხვა სლაიდზე. აირჩიე სხვა ფოტო.';
 if([...data.tours,...data.posts].some(x=>!Array.isArray(x.gallery)||x.gallery.length>12||new Set([x.image,...x.gallery]).size!==x.gallery.length+1))return 'გალერეაში დაამატე მაქსიმუმ 12 განსხვავებული ფოტო.';
 return '';
}
export function published(data){
 const result={settings:data.settings};
 for(const section of sections)result[section]=data[section].filter(x=>x.visible);
 return result;
}
export function reorder(items,id,offset){
 const from=items.findIndex(x=>x.id===id);
 const to=Math.max(0,Math.min(items.length-1,from+offset));
 if(from<0||to===from)return items;
 const out=items.slice();
 out.splice(to,0,...out.splice(from,1));
 return out;
}
export function swipeStep(dx,dy,width){
 return Math.abs(dx)>=Math.min(70,Math.max(34,width*.1))&&Math.abs(dx)>Math.abs(dy)*1.35?(dx<0?1:-1):0;
}
export function slideIndex(index,step,count){
 return (index+step+count)%count;
}
export function chatLink(number,subject,date='',people='',lang='ka'){
 if(lang!=='ka'){
  const T=translator(lang);
  const lines=[T('გამარჯობა! მაინტერესებს')+' '+(subject||T('მოგზაურობა იტალიაში'))+'.',date?T('სასურველი თარიღი')+' — '+date:'',people?T('მგზავრების რაოდენობა')+' — '+people:'',T('გთხოვთ, მომწეროთ დეტალები.')];
  return 'https://wa.me/'+number.slice(1)+'?text='+encodeURIComponent(lines.filter(Boolean).join('\n'));
 }
 const lines=['გამარჯობა! '+(subject?'მაინტერესებს '+subject+'.':'მსურს იტალიაში მოგზაურობის დაგეგმვა.'),date?'სასურველი თარიღი — '+date:'',people?'მგზავრების რაოდენობა — '+people:'','გთხოვთ, მომწეროთ დეტალები.'];
 return 'https://wa.me/'+number.slice(1)+'?text='+encodeURIComponent(lines.filter(Boolean).join('\n'));
}
