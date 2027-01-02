import {runTranslations} from './translate.js';
import {withLanguages,validTranslations} from './seed-languages.js';
import {language} from './locales.js';
import {portal} from './view.js';
import {pageDescription,seoTags,robotsTxt,sitemapXml,llmsTxt} from './seo.js';
import {groups,units} from './italy.js';
import defaults from './content.js';
import {upgrade,published,sections,listIssue,serviceIcons,labels} from './catalog.js';
import assets from 'embedded:assets';

const response=(body,status=200,type='text/plain; charset=utf-8',cache='private, no-store')=>new Response(body,{status,headers:{
 'Content-Type':type,'Cache-Control':cache,'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin',
 'Content-Security-Policy':"default-src 'self'; object-src 'none'; base-uri 'none'; script-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; form-action 'self'"
}});
const json=(value,status=200)=>response(JSON.stringify(value),status,'application/json; charset=utf-8');
const isOwner=(req,env)=>!!env.ADMIN_EMAIL&&!!req.headers.get('oai-authenticated-user-id')&&req.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.ADMIN_EMAIL.toLowerCase();
const imagePath=x=>typeof x==='string'&&(Object.hasOwn(assets,x)||x.startsWith('/media/'))&&/^\/(?:img|media)\/[a-zA-Z0-9-]+\.(?:jpg|webp|png)$/.test(x);
const hasText=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const validLink=(value,host)=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&(u.hostname===host||u.hostname.endsWith('.'+host))}catch{return false}};
function valid(data){
 const {settings:s,tours,posts,services,slides}=data;
 if(!s||!validTranslations("settings",s)||!imagePath(s.logo)||!imagePath(s.aboutImage)||!hasText(s.slogan,130)||!hasText(s.about,5000))return false;
 if(!imagePath(s.guideImage)||!hasText(s.guideTitle,100)||!hasText(s.guideIntro,900)||typeof s.guideYears!=='string'||!/^([1-9]\d?)?$/.test(s.guideYears))return false;
 if(!Number.isInteger(s.interval)||s.interval<4||s.interval>30||typeof s.auto!=='boolean'||typeof s.motion!=='boolean')return false;
 for(const [key,initial] of Object.entries(labels)){
  if(typeof initial==='string'&&!hasText(s[key],key==='logo'||key==='aboutImage'?300:80))return false;
 }
 if(!hasText(s.firstLine,12)||!hasText(s.secondLine,12))return false;
 if(typeof s.whatsapp2!=='string'||(s.whatsapp2&&(!/^\+[1-9][0-9]{7,14}$/.test(s.whatsapp2)||s.whatsapp2===s.whatsapp)))return false;
 if(s.whatsapp!==''&&!/^\+[1-9][0-9]{7,14}$/.test(s.whatsapp))return false;
 if(!validLink(s.facebook,'facebook.com')||!validLink(s.messenger,'m.me')||(s.instagram&&!validLink(s.instagram,'instagram.com'))||(s.tiktok&&!validLink(s.tiktok,'tiktok.com')))return false;
 for(const k of sections){
  const list=data[k];
  if(!Array.isArray(list)||new Set(list.map(x=>x.id)).size!==list.length)return false;
  if(!list.every(x=>validTranslations(k,x)&&/^[a-z0-9-]{1,90}$/.test(x.id)&&hasText(x.title,k==='slides'?80:160)&&typeof x.visible==='boolean'&&(k==='slides'||hasText(x.body,40000))))return false;
 }
 if(!slides.every(x=>imagePath(x.image)))return false;
 if(!services.every(x=>Object.hasOwn(serviceIcons,x.icon)&&['catalog','contact'].includes(x.action)&&(!x.price||hasText(x.price,55))))return false;
 if(![...tours,...posts].every(x=>imagePath(x.image)&&x.gallery.every(imagePath)))return false;
 if(!posts.every(x=>hasText(x.category,60)&&(!x.source||validLink(x.source,'facebook.com'))))return false;
 return tours.every(x=>Object.hasOwn(groups,x.group)&&Object.hasOwn(units,x.unit)&&['overview','included','excluded'].every(k=>x[k]===undefined||typeof x[k]==='string'&&x[k].length<=1500)&&(x.city===''||hasText(x.city,80))&&(x.region===''||hasText(x.region,80))&&Number.isInteger(x.days)&&x.days>0&&x.days<=365&&typeof x.price==='string'&&x.price.length<=55);
}
const getData=async env=>{
 const record=await env.DB.prepare('SELECT revision,body FROM site_content WHERE id = 1').first();
 return {data:withLanguages(upgrade(record?JSON.parse(record.body):defaults)),revision:record?.revision??0};
}
async function save(req,env){
 if(req.headers.get('content-type')!=='application/json')return json({},415);
 const raw=await req.text();
 if(new TextEncoder().encode(raw).length>1400000)return json({},413);
 let d;
 try{
  d=JSON.parse(raw);
  if(!Number.isSafeInteger(d.revision)||d.revision<0)throw Error();
  if(d.data.languageEdition!==1||!d.data.slides||d.data.edition!==5)return json({error:'განაახლე გვერდი და თავიდან სცადე.'},409);
  const issue=listIssue(d.data);
  if(issue)return json({error:issue},400);
  if(!valid(d.data))throw Error();
  d.data=upgrade(d.data);
 }catch{return json({},400)}
 const rev=d.revision, body=JSON.stringify(d.data);
 const res=rev===0?await env.DB.prepare('INSERT OR IGNORE INTO site_content (id,revision,body) VALUES (1,1,?)').bind(body).run():
 await env.DB.prepare('UPDATE site_content SET revision=revision+1,body=? WHERE id=1 AND revision=?').bind(body,rev).run();
 return res.meta.changes===1?json({revision:rev+1}):json({},409);
}
async function upload(req,env){
 if(Number(req.headers.get('content-length'))>6*1024*1024)return json({},413);
 const bytes=new Uint8Array(await req.arrayBuffer());
 if(bytes.length>6*1024*1024)return json({},413);
 const start=String.fromCharCode(...bytes.slice(0,12));
 const ext=bytes[0]===255&&bytes[1]===216&&bytes[2]===255?'jpg':start.startsWith('\x89PNG\r\n\x1a\n')?'png':start.startsWith('RIFF')&&start.endsWith('WEBP')?'webp':'';
 if(!ext)return json({},415);
 const name=crypto.randomUUID()+'.'+ext;
 await env.BUCKET.put(name,bytes,{httpMetadata:{contentType:ext==='jpg'?'image/jpeg':'image/'+ext}});
 return json({path:'/media/'+name});
}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function page(model,path,url,status=200,themePref=''){
 const view=model.admin?null:portal(model,url);
 const data=view?.data||model.data,lang=view?.lang||'ka';
 const bundle=model.admin?'editor':'app';
 const entry=path.startsWith('/tours/')?data.tours.find(item=>path==='/tours/'+item.id):data.posts.find(item=>path==='/blog/'+item.id);
 const service=path.startsWith('/services/')?data.services.find(item=>path==='/services/'+item.id):null;
 const rawTitle=view?.title||'მართვის პანელი';
 const title=escape(rawTitle+' | '+data.settings.brand);
 const descr=escape(pageDescription({path,lang,entry,service,data}));
 const imageUrl=new URL(entry?.image||data.settings.cover,url).href;
 const iconTags=data.settings.logo==='/img/roma-transfer.jpg'?'<link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png?v=4"><link rel="icon" type="image/png" sizes="192x192" href="/img/favicon.png?v=4"><link rel="apple-touch-icon" sizes="192x192" href="/img/favicon.png?v=4">':`<link rel="icon" href="${escape(data.settings.logo)}">`;
 const themeAttr=themePref?` data-theme="${themePref}"`:'';
 const fontPreloads=`<link rel="preload" href="/fonts/${model.admin||lang==='ka'?'ka':'latin'}.woff2" as="font" type="font/woff2" crossorigin>${path==='/'?'<link rel="preload" href="/fonts/script.woff2" as="font" type="font/woff2" crossorigin>':''}`;
 const seo=model.admin?{head:'<meta name="robots" content="noindex, nofollow">',ldJson:''}:seoTags({origin:url.origin,path,lang,data,entry,service,title,rawTitle,descr,imageUrl,found:model.found!==false});
 return response(`<!doctype html><html lang="${lang}"${themeAttr}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${title}</title><meta name="theme-color" content="#041933">${iconTags}<meta name="description" content="${descr}">${seo.head}${path==='/'?'<link rel="preload" as="image" href="'+escape(data.settings.cover)+'">':''}${fontPreloads}<link rel="stylesheet" href="/${bundle}.css"></head><body><div id="root">${model.admin?'':view.render()}</div><script src="/${bundle}.js" defer></script>${seo.ldJson}<div id="state" hidden>${JSON.stringify(model).replaceAll('&','\\u0026').replaceAll('<','\\u003c').replaceAll('>','\\u003e')}</div></body></html>`,status,'text/html; charset=utf-8');
}
async function handle(req,env){
 const url=new URL(req.url), path=url.pathname.replace(/\/+$/,'')||'/';
 const admin=path==='/admin', owner=isOwner(req,env);
 if(path.startsWith('/api/')){
  if(!owner||req.headers.get('origin')!==url.origin||req.headers.get('x-site-editor')!=='1')return json({},403);
  if(req.method==='POST'&&path==='/api/translate'){
   if(req.headers.get('content-type')!=='application/json')return json({},415);
   const {batch}=await req.json().catch(()=>null)||{};
   if(!Array.isArray(batch)||!batch.length||batch.length>12||batch.some(x=>!['en','it','ru'].includes(x?.lang)||!hasText(x.text,300)))return json({},400);
   if(!env.AI)return json({error:'თარგმნის სერვისი მიუწვდომელია.'},503);
   try{return json({texts:await runTranslations(env.AI,batch)})}
   catch{return json({error:'თარგმნა ვერ დასრულდა. სცადე ხელახლა ან გამორთე ავტომატური თარგმნა.'},502)}
  }
  if(req.method==='POST'&&path==='/api/content')return save(req,env);
  if(req.method==='POST'&&path==='/api/upload')return upload(req,env);
  return json({},405);
 }
 if(!['GET','HEAD'].includes(req.method))return response('',405);
 const editorAsset=path==='/editor.css'||path==='/editor.js';
 if(editorAsset&&!owner)return response('',404);
 if(Object.hasOwn(assets,path)){
  const [type,encoded]=assets[path];
  return response(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),200,type,editorAsset?'private, no-store':path.startsWith('/app.')?'no-cache':path.startsWith('/fonts/')?'public,max-age=31536000,immutable':'public,max-age=86400');
 }
 if(path.startsWith('/media/')&&imagePath(path)){
  const img=await env.BUCKET.get(path.slice(7));
  return img?response(img.body,200,img.httpMetadata.contentType,'public,max-age=31536000,immutable'):response('',404)
 }
 if(admin&&!owner){
  const signed=!!req.headers.get('oai-authenticated-user-id');
  return response(`<!doctype html><html lang="ka"><meta charset="utf-8"><title>Roma &amp; Transfer</title><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png?v=4"><link rel="stylesheet" href="/app.css"><main class="denied"><img width="110" style="border-radius:50%" src="/img/roma-transfer.jpg"><h1>მართვის პანელი</h1><p>წვდომა აქვს მხოლოდ საიტის მფლობელს.</p>${signed?'<a href="/signout-with-chatgpt?return_to=%2Fadmin" target="_top">სხვა ანგარიშით შესვლა</a>':'<a href="/signin-with-chatgpt?return_to=%2Fadmin" target="_top">ChatGPT-ით შესვლა</a>'}<a href="/">მთავარი გვერდი</a></main></html>`,signed?403:200,'text/html; charset=utf-8');
 }
 if(path==='/robots.txt')return response(robotsTxt(url.origin),200,'text/plain; charset=utf-8','public,max-age=3600');
 const cookieHeader=req.headers.get('cookie')||'';
 const themePref=cookieHeader.match(/(?:^|;\s*)gocha_theme=(dark|light)(?:;|$)/)?.[1]||'';
 const {data,revision}=await getData(env);
 if(admin)return page({data,revision,admin:true},path,url,200,themePref);
 const pub=published(data);
 if(path==='/sitemap.xml')return response(sitemapXml(url.origin,pub),200,'application/xml; charset=utf-8','public,max-age=3600');
 if(path==='/llms.txt')return response(llmsTxt(url.origin,pub),200,'text/plain; charset=utf-8','public,max-age=3600');
 const found=['/','/blog','/tours','/saved','/services','/contact','/about','/destinations'].includes(path)||pub.services.some(x=>path==='/services/'+x.id)||pub.tours.some(t=>path==='/tours/'+t.id)||pub.posts.some(p=>path==='/blog/'+p.id);
 const preference=cookieHeader.match(/(?:^|;\s*)gocha_lang=(en|ka|it|ru)(?:;|$)/)?.[1];
 const lang=language(url.searchParams.get('lang')||preference);
 return page({data:pub,lang,adminPath:owner?'/admin':undefined,found},path,url,found?200:404,themePref);
}
export default {async fetch(req,env){try{return await handle(req,env)}catch(e){console.error(e.message);return response('სცადეთ ხელახლა',500)}}};
