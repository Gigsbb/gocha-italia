import {fields,translated} from './locales.js';

// Keep paragraph breaks and headings intact. Only send edited Georgian copy.
function splitText(value){
 const parts=[];
 for(let line of value.split(/(\s*\n\s*)/)){
  if(!line.trim()){parts.push(line);continue}
  while(line.length>300){
   const prefix=line.slice(0,300);
   let end=Math.max(prefix.lastIndexOf('. '),prefix.lastIndexOf('! '),prefix.lastIndexOf('? '));
   if(end<80)end=prefix.lastIndexOf(' ');
   if(end<1)throw Error('გრძელი ტექსტი მოკლე წინადადებებად დაყავი.');
   parts.push(line.slice(0,end),' ');
   line=line.slice(end+1);
  }
  parts.push(line);
 }
 return parts;
}
export async function translatedCopy(kind,original,draft,send){
 const translations=structuredClone(draft.translations||{});
 const tasks=[],edits=[],lookup=new Map();
 for(const key of fields[kind]||[]){
  const text=draft[key]?.trim()||'';
  if(text===(original[key]?.trim()||''))continue;
  const parts=splitText(text);
  for(const lang of translated){
   // Explicit edits in the same save take precedence.
   if(translations[lang]?.[key]!==original.translations?.[lang]?.[key])continue;
   const pieces=parts.map(part=>{
    if(!/[ა-ჰᲐ-Ჿ]/u.test(part))return part;
    const id=lang+'|'+part;
    if(!lookup.has(id)){
     lookup.set(id,tasks.length);
     tasks.push({lang,text:part});
    }
    return lookup.get(id);
   });
   edits.push({key,lang,pieces});
  }
 }
 const results=[];
 for(let i=0;i<tasks.length;i+=12){
  const batch=tasks.slice(i,i+12);
  const {texts}=await send('translate',{batch});
  if(texts?.length!==batch.length||texts.some(x=>!x?.trim()))throw Error('თარგმნა ვერ დასრულდა.');
  results.push(...texts);
 }
 for(const {key,lang,pieces} of edits){
  const target=pieces.map(p=>typeof p==='number'?results[p]:p).join('');
  const limit=key==='body'?40000:key==='about'?5000:['overview','included','excluded'].includes(key)?1500:key==='guideIntro'?900:240;
  if(target.length>limit)throw Error('თარგმანი ძალიან გრძელია. შეამოკლე ტექსტი ან გამორთე ავტომატური თარგმნა.');
  (translations[lang]??={})[key]=target;
 }
 return edits.length?{...draft,translations}:draft;
}

export async function runTranslations(ai,batch){
 const texts=[];
 for(let i=0;i<batch.length;i+=3){
  const group=await Promise.all(batch.slice(i,i+3).map(async ({lang,text})=>{
   const result=await ai.run('@cf/meta/m2m100-1.2b',{text,source_lang:'ka',target_lang:lang});
   const value=result?.translated_text?.trim();
   if(!value)throw Error('Missing translation');
   return value;
  }));
  texts.push(...group);
 }
 return texts;
}
