import previous from './previous-copy.json';
import translations from './translations.json';
import {fields,translated} from './locales.js';
import defaults from './content.js';
import {upgrade,sections} from './catalog.js';

const seed=upgrade(defaults);
const original=Object.fromEntries(sections.map(k=>[k,new Map(seed[k].map(x=>[x.id,x]))]));
// Never replace an owner's changes with a translation of older copy.
function attach(section,row){
 const source=section==='settings'?seed.settings:original[section].get(row.id);
 if(!source)return row;
 const prefix=section==='settings'?section:section+'.'+row.id;
 // Earlier installations can have the original Georgian text saved before translations existed.
 // Update only fields that still match those defaults, never a custom description or price.
 const prior=previous[prefix];
 if(prior){
  row={...row};
  for(const [field,text] of Object.entries(prior))if(row[field]===text)row[field]=source[field];
 }
 const result={};
 for(const [index,lang] of translated.entries()){
  const values={};
  for(const field of fields[section]){
   if(!row[field]||row[field]!==source[field])continue;
   const name=source.group==='stay'&&field==='body'?'lodging':prefix+'.'+field;
   if(translations[name])values[field]=translations[name][index];
  }
  result[lang]=values;
 }
 return {...row,translations:result};
}
export function withLanguages(data){
 if(data.languageEdition===1){
  if(data.guideEdition===1&&data.brandEdition===1)return data;
  const settings={...data.settings,translations:{...data.settings.translations}};
  for(const [i,lang] of translated.entries()){
   const values={...settings.translations[lang]};
   for(const key of ['guideTitle','guideIntro','slogan','popularHeading','about']){
    if(settings[key]===seed.settings[key]&&translations['settings.'+key])values[key]=translations['settings.'+key][i];
   }
   settings.translations[lang]=values;
  }
  return {...data,settings,guideEdition:1,brandEdition:1};
 }
 const copy={...data,languageEdition:1,guideEdition:1,brandEdition:1,settings:attach('settings',data.settings)};
 for(const key of sections)copy[key]=data[key].map(x=>attach(key,x));
 return copy;
}
export function validTranslations(section,row){
 const map=row?.translations;
 if(map===undefined)return true;
 return map&&typeof map==='object'&&!Array.isArray(map)&&Object.entries(map).every(([lang,entries])=>
  translated.includes(lang)&&entries&&typeof entries==='object'&&!Array.isArray(entries)&&
  Object.entries(entries).every(([field,value])=>fields[section].includes(field)&&typeof value==='string'&&value.length<=
   (field==='body'?40000:field==='about'?5000:field==='guideIntro'?900:['overview','included','excluded'].includes(field)?1500:240)));
}
