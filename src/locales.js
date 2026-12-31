import phrases from './phrases.json' with {type:'json'};

export const languages={ka:'ქართული',en:'English',ru:'Русский',it:'Italiano'};
export const translated=['en','ru','it'];
export const language=code=>Object.hasOwn(languages,code)?code:'ka';
export const fields={
 home:['welcome','firstLine','secondLine','slogan','popularHeading','servicesHeading','blogHeading','faqHeading'],
 about:['aboutHeading','about'],guide:['guideTitle','guideIntro'],contacts:['address'],
 tours:['title','city','region','overview','body','included','excluded'],
 posts:['title','category','body'],services:['title','body'],slides:['title'],faq:['title','body']
};
fields.settings=[...fields.home,...fields.about,...fields.guide,...fields.contacts];

export function translator(lang){
 const index=translated.indexOf(lang);
 return key=>index<0?key:phrases[key]?.[index]??key;
}

const forms={
 day:['დღე','day|days','день|дня|дней','giorno|giorni'],
 night:['ღამე','night|nights','ночь|ночи|ночей','notte|notti'],
 passenger:['მგზავრი','traveller|travellers','участник|участника|участников','persona|persone'],
 offer:['შეთავაზება','offer|offers','предложение|предложения|предложений','proposta|proposte'],
 result:['შედეგი','result|results','результат|результата|результатов','risultato|risultati']
};
export function countText(lang,n,key){
 const num=Number(n);
 const words=forms[key][translated.indexOf(lang)+1].split('|');
 let form=num===1?0:1;
 if(lang==='ru'){
  const last=num%10;
  form=num%100>=11&&num%100<=14?2:last===1?0:last>=2&&last<=4?1:2;
 }
 return num+' '+(words[form]||words[0]);
}
const instructions={
 ka:['შეტყობინებას {app}-ში თავად გაგზავნი.','გახსენი {app} და გაუგზავნე ტექსტი გოჩას. ჯავშანს ის დაგიდასტურებს.','{app}-ის გახსნა','მაქსიმუმ'],
 en:['You’ll send the message yourself in {app}.','Send your request in {app}. Gocha will confirm your booking.','Open {app}','Up to'],
 ru:['Вы сможете отправить сообщение в {app}.','Отправьте запрос в {app}. Гоча подтвердит бронирование.','Открыть {app}','До'],
 it:['Potrai inviare il messaggio su {app}.','Invia la richiesta su {app}. Gocha confermerà la prenotazione.','Apri {app}','Fino a']
};
export const chatText=(lang,app)=>instructions[lang].map(line=>line.replace('{app}',app));
export function localizedData(data,lang){
 if(lang==='ka')return data;
 function localize(key,item){
  const row={...item};
  for(const field of fields[key]){
   const value=item.translations?.[lang]?.[field];
   if(typeof value==='string'&&value.trim())row[field]=value;
  }
  return row;
 }
 const copy={...data,settings:localize('settings',data.settings)};
 for(const k of ['tours','posts','slides','services','faq'])copy[k]=data[k].map(item=>localize(k,item));
 return copy;
}
export function languageLinks(html,lang){
 if(lang==='ka')return html;
 return html.replace(/href="(\/(?!\/)[^"]*)"/g,(attr,path)=>{
  if(path==='/admin'||/[?&]lang=/.test(path)||path.includes('&amp;lang='))return attr;
  return 'href="'+path+(path.includes('?')?'&amp;':'?')+'lang='+lang+'"';
 });
}
