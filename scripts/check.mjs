import worker from '../dist/server/index.js'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
const db=new DatabaseSync(':memory:')
for(const sql of fs.readdirSync('dist/drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(fs.readFileSync('dist/drizzle/'+sql,'utf8'))
const origin='https://site.test'
const files=new Map()
const env={DB:{prepare(sql){let q=db.prepare(sql);return {first:()=>q.get(),bind:(...args)=>({run:()=>({meta:q.run(...args)})})}}},BUCKET:{put:(key,body,opts)=>files.set(key,{body,...opts}),get:key=>files.get(key)},ADMIN_EMAIL:'owner@example.test'}
const owner={'oai-authenticated-user-id':'owner','oai-authenticated-user-email':'owner@example.test'}
const get=(path,headers={})=>worker.fetch(new Request(origin+path,{headers}),env)
const request=(path,body,auth=owner,type='application/json')=>worker.fetch(new Request(origin+path,{method:'POST',body,headers:{origin,'content-type':type,'x-site-editor':'1',...auth}}),env)
const save=(data,auth=owner)=>request('/api/content',JSON.stringify(data),auth)
const read=async()=>JSON.parse((await (await get('/admin',owner)).text()).match(/id="state" hidden>(.+?)<\/div>/)[1])
test('Roma & Transfer shows the travel journal alongside day trips and transfers',async()=>{
 const doc=await read()
 assert.equal(doc.revision,0)
 assert.equal(doc.data.settings.brand,'Roma & Transfer')
 assert.equal(doc.data.settings.logo,'/img/roma-transfer.jpg')
 for(const lang of ['ka','en','ru','it']){
  const home=await (await get('/?lang='+lang)).text()
  const {data}=JSON.parse(home.match(/id="state" hidden>(.+?)<\/div>/)[1])
  assert.equal(data.tours.length,14)
  assert.ok(data.tours.every(x=>x.days===1&&x.group!=='stay'))
  assert.deepEqual(data.services.map(x=>x.id),['car','tours'])
  assert.equal(data.posts.length,5)
  assert.match(home,/href="\/blog[?"]/)
  assert.equal((home.match(/class="offer-card article"/g)||[]).length,4)
  const blog=await get('/blog?lang='+lang)
  assert.equal(blog.status,200)
  const archive=await blog.text()
  assert.match(archive,/class="journalLead"/)
  for(const post of data.posts)assert.ok(archive.includes('href="/blog/'+post.id))
  const story=await (await get('/blog/'+data.posts[0].id+'?lang='+lang)).text()
  assert.match(story,/class="booking storyAside"/)
  assert.doesNotMatch(story,/id="booking"/)
  const shortcuts=home.match(/class="serviceBar"[^>]*>(.*?)<\/div>/s)[1]
  assert.deepEqual([...shortcuts.matchAll(/href="([^"]+)"/g)].map(m=>m[1].split('?')[0]),['/services/car','/tours','/blog','/contact'])
  if(lang==='ka')assert.deepEqual([...shortcuts.matchAll(/<span>([^<]+)<\/span>/g)].map(m=>m[1]),['ტრანსფერი','ერთდღიანი ტურები','ბლოგი','კონტაქტი'])
  assert.match(home,/class="transferCard"/)
  assert.match(home,/Roma &amp; Transfer/)
  assert.doesNotMatch(home,/href="\/(services\/(hotel|plane)|tours\?group=stay)|Gocha’s Tours/)
  assert.match(home,/href="\/services\/car/)
  assert.doesNotMatch(await (await get('/tours?group=stay&lang='+lang)).text(),/class="stayCall"/)
 }
 for(const path of ['/tours/stay-rome','/tours/tuscany','/services/plane','/services/hotel']){
  assert.equal((await get(path)).status,404,path)
 }
 // Simulate the owner reopening the full catalogue for the remaining regression tests.
 for(const key of ['services','posts','tours'])for(const row of doc.data[key])row.visible=true
 assert.equal((await save(doc)).status,200)
 assert.equal((await get('/tours/stay-rome')).status,200)
})
test('The journal stays reachable when all posts are hidden and republishing restores the story',async()=>{
 const {data}=await read()
 for(const post of data.posts)post.visible=false
 const mock={DB:{prepare:()=>({first:()=>({revision:2,body:JSON.stringify(data)})})}}
 const visit=path=>worker.fetch(new Request(origin+path),mock)
 const archive=await visit('/blog')
 assert.equal(archive.status,200)
 const html=await archive.text()
 assert.match(html,/პირველი სტატია მალე გამოჩნდება/)
 assert.doesNotMatch(html,/class="journalLead"/)
 const url='/blog/'+data.posts[0].id
 assert.equal((await visit(url)).status,404)
 data.posts[0].visible=true
 assert.equal((await visit(url)).status,200)
 assert.ok((await (await visit('/blog')).text()).includes('href="'+url+'"'))
})
test('All public routes and internal links render in Georgian',async()=>{
 let {data}=await read()
 assert.equal(data.tours.length,32)
 assert.equal(data.posts.length,5)
 const urls=new Set(['/','/about','/services','/contact','/destinations',...data.services.map(x=>'/services/'+x.id),'/saved','/tours','/blog',...data.tours.map(t=>'/tours/'+t.id),...data.posts.map(t=>'/blog/'+t.id)])
 for(const url of urls){
  const res=await get(url)
  assert.equal(res.status,200,url)
  const text=await res.text()
  assert.match(text,/<html lang="ka">/)
  assert.match(text,/href="https:\/\/wa.me\/393274154620"/)
  assert.doesNotMatch(text,/mailto:|owner@example|@gmail|undefined/)
  assert.match(text,/<main/)
  for (const [,href] of text.matchAll(/href="(\/[^"]*)"/g)){
   const path=href.split(/[?#]/)[0]
   if(!path.includes('.')&&path!='/admin')assert.ok(urls.has(path),path)
  }
 }
 assert.equal((await get('/missing')).status,404)
})
test('Search filters by city and carries the requested date and passenger count',async()=>{
 const html=(await (await get('/tours?city=რომი&date=2060-05-06&people=4')).text()).split('<script')[0]
 assert.match(html,/\/tours\/rome\?[^"]*2060-05-06[^"]*people=4/)
 assert.match(html,/4 მგზავრი/)
 assert.doesNotMatch(html,/\/tours\/venice/)
})
test('Images, fonts and application assets available and intact',async()=>{
 for(const rawName of fs.readdirSync('public',{recursive:true})){
  const name=rawName.replaceAll('\\','/')
  if(name.startsWith('icons/')||!fs.statSync('public/'+name).isFile())continue;
  const r=await get('/'+name)
  assert.equal(r.status,200,name)
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),fs.readFileSync('public/'+name))
 }
 assert.match(await (await get('/app.css')).text(),/max-width:767px/)
 const script=await (await get('/app.js')).text()
 assert.doesNotMatch(script,/ADMIN_EMAIL|@gmail|mailto:/)
 assert.doesNotMatch(script,/react-dom|react.production|ReactDOM/);assert.match(script,/data-search/)
})
test('All published pages render in all four languages, with localised links and WhatsApp messages',async()=>{
 const {data}=await read()
 const urls=['/','/tours','/tours?group=stay','/blog','/saved','/services','/about','/contact','/destinations',
  ...data.tours.map(t=>'/tours/'+t.id),...data.posts.map(t=>'/blog/'+t.id),...data.services.map(t=>'/services/'+t.id)]
 for(const [lang,title,hello] of [['ka','აღმოაჩინე','გამარჯობა'],['ru','Откройте','Здравствуйте'],['it','Scopri','Buongiorno'],['en','Discover','Hello']]){
  for(const url of urls){
   const res=await get(url+(url.includes('?')?'&':'?')+'lang='+lang)
   assert.equal(res.status,200,url)
   const html=(await res.text()).split('<script')[0]
   for(const [tag] of html.matchAll(/<svg [^>]+>/g)){
    assert.match(tag,/width="(16|18|28)" height="\1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"/,url)
   }
   assert.ok(html.includes('<html lang="'+lang+'">'),url)
   assert.ok(html.includes('data-locale="'+lang+'" lang="'+lang+'" aria-pressed="true"'),url)
   assert.equal((html.match(/class="countryFlag"/g)||[]).length,5,url)
   assert.equal((html.match(/data-locale="/g)||[]).length,4,url)
   if(url==='/')assert.ok(html.includes('<h1>'+title+' '),lang)
   if(lang!=='ka'){
    assert.equal(/[ა-ჰ]/.test(html.replace('ქართული','')),false,lang+url)
    for(const [,link] of html.matchAll(/href="(\/[^"]*)"/g)){
     if(!link.includes('.'))assert.ok(link.includes('lang='+lang),link)
    }
   }
   const message=html.match(/class="waLink floatChat" href="([^"]+)"/)[1]
   assert.ok(new URL(message).searchParams.get('text').startsWith(hello),lang+url)
  }
 }
 const cookie=await (await get('/blog',{cookie:'gocha_lang=it'})).text()
 assert.ok(cookie.includes('lang="it"'))
 const explicit=await (await get('/?lang=ka',{cookie:'gocha_lang=en'})).text()
 assert.ok(explicit.includes('lang="ka"'))
})
test('Catalogue retains filters across languages and uses local plurals',async()=>{
 const page=async q=>(await (await get('/tours?'+q)).text()).split('<script')[0]
 const ru=await page('lang=ru&city=Rome&people=22')
 assert.ok(ru.includes('22 участника')&&ru.includes('Рим и Трастевере')&&!ru.includes('Венеция и Верона'))
 const en=await page('lang=en&q=Флоренция&people=1')
 assert.ok(en.includes('Historic Florence')&&en.includes('1 traveller'))
 const it=await page('lang=it&city=ვენეცია&people=4')
 assert.ok(it.includes('I canali di Venezia')&&it.includes('4 persone'))
})

test('Unauthenticated users, foreign origins and non-owners cannot edit',async()=>{
 assert.match(await (await get('/admin')).text(),/signin-with-chatgpt/)
 const guest={...owner,'oai-authenticated-user-email':'visitor@example.test'}
 assert.equal((await get('/admin',guest)).status,403)
 for(const auth of [{},guest,{...owner,origin:'https://other.test'},{...owner,'x-site-editor':'0'}]){
  assert.equal((await save({},auth)).status,403)
  assert.equal((await request('/api/upload','test',auth)).status,403)
 }
})
test('Admin uploads stored, safe image types only',async()=>{
 assert.equal((await request('/api/upload','<svg/>',owner,'image/png')).status,415)
 const body=fs.readFileSync('public/img/gocha.jpg')
 const res=await request('/api/upload',body,owner,'image/jpeg')
 assert.equal(res.status,200)
 const {path}=await res.json()
 assert.deepEqual(Buffer.from(await (await get(path)).arrayBuffer()),body)
})
test('Guide, scripts, images and date display on the public site',async()=>{
 const r=await get('/')
 assert.match(r.headers.get('content-security-policy'),/script-src 'self';/)
 const html=await r.text()
 assert.deepEqual(html.match(/<script(?![^>]*type="application\/ld\+json")[^>]*>/g),['<script src="/app.js" defer>'])
 const guide=html.match(/<section class="wrap meetGuide"[^>]*>(.*?)<\/section>/s)[1]
 assert.match(guide,/AI ილუსტრაცია/)
 assert.match(guide,/href="tel:/)
 assert.doesNotMatch(html,/<img\b[^>]*src="\s*"/)
 const tour=await (await get('/tours/rome?date=2065-11-20')).text()
 assert.match(tour,/data-date-label>20\.11\.2065/)
})
test('Earlier copy upgrades retain custom text and prices and support the guide settings',async()=>{
 const {data}=await read()
 const old=JSON.parse(fs.readFileSync('src/previous-copy.json','utf8'))
 delete data.languageEdition
 delete data.guideEdition
 const newer=data.settings.about
 data.settings.about=old.settings.about
 data.settings.guideYears='12'
 data.settings.guideImage='/img/roma.webp'
 data.tours[0].price='90 €'
 data.tours[0].body='ჩემი აღწერა'
 const mock={DB:{prepare:()=>({first:()=>({revision:4,body:JSON.stringify(data)})})}}
 const page=await (await worker.fetch(new Request(origin+'/'),mock)).text()
 const result=JSON.parse(page.match(/id="state" hidden>(.+?)<\/div>/)[1]).data
 assert.equal(result.settings.about,newer)
 assert.equal(result.tours[0].body,'ჩემი აღწერა')
 assert.equal(result.tours[0].price,'90 €')
 assert.match(page,/12 წელია იტალიაში ვცხოვრობ/)
 assert.doesNotMatch(page,/<figcaption>AI ილუსტრაცია/)
})
test('Changes to price, posts, contacts and visibility persist, conflicts rejected',async()=>{
 const doc=await read()
 assert.equal(doc.revision,1)
 doc.data.tours[0].price='125 €'
 doc.data.posts[0].visible=false
 doc.data.posts[0].title='PRIVATE TITLE'
 doc.data.posts.push({...doc.data.posts[1],id:'new-post',title:'ახალი ჩანაწერი'})
 assert.equal((await save(doc)).status,200)
 assert.equal((await save(doc)).status,409)
 assert.match(await (await get('/tours/rome')).text(),/125 €/)
 assert.equal((await get('/blog/aventino')).status,404)
 assert.doesNotMatch(await (await get('/blog')).text(),/PRIVATE TITLE/)
 assert.match(await (await get('/blog/new-post')).text(),/ახალი ჩანაწერი/)
 const updated=await read()
 assert.equal(updated.revision,2)
 updated.data.posts.pop()
 updated.data.settings.whatsapp=''
 assert.equal((await save(updated)).status,200)
 assert.equal((await get('/blog/new-post')).status,404)
 assert.match(await (await get('/')).text(),/href="https:\/\/m.me\//)
})
test('URL validation, invalid prices and unsafe input',async()=>{
 const doc=await read()
 doc.data.settings.instagram='javascript:alert(1)'
 assert.equal((await save(doc)).status,400)
 doc.data.settings.instagram=''
 doc.data.tours[0].price='a'.repeat(100)
 assert.equal((await save(doc)).status,400)
 doc.data.tours[0].price=''
 doc.data.posts[1].title='</script><img src="x">'
 assert.equal((await save(doc)).status,200)
 assert.doesNotMatch(await (await get('/blog')).text(),/<\/script><img src=/)
})
test('Header highlights the right destination without drawing over its text',async()=>{
 for(const [path,target] of [['/','/'],['/tours/rome','/tours'],['/blog/aventino','/blog'],['/saved','/saved']]){
  const html=await (await get(path)).text()
  const header=html.match(/<header[^>]*>(.*?)<\/header>/s)[1]
  const menu=header.match(/<nav[^>]*>(.*?)<\/nav>/s)[1]
  assert.equal((menu.match(/<a /g)||[]).length,6)
  assert.equal((header.match(/aria-current="page"/g)||[]).length,1)
  const selected=header.match(/<a [^>]*aria-current="page"[^>]*>/)[0]
  assert.ok(selected.includes('href="'+target+'"'))
 }
 const styles=await (await get('/app.css')).text()
 assert.doesNotMatch(styles,/(?:#menu|nav)\s+a[^{}]*::?(?:before|after)/)
})
test('Four inline SVG shortcuts, every itinerary has at least five distinct local photos',async()=>{
 const home=await (await get('/')).text()
 const css=await (await get('/app.css')).text()
 assert.doesNotMatch(css,/drift|\.serviceBar svg :last-child|\.serviceBar a:nth-child\(2\) svg|clip-path:polygon/)
 assert.match(css,/@container\s*\(max-width:235px\)/)
 assert.doesNotMatch(home,/--delay:|<path stroke="none" fill="currentColor"/)
 for(const [,row] of home.matchAll(/class="metadata">(.*?)<\/div>/gs)){
  assert.doesNotMatch(row,/<svg (?![^>]*width="16" height="16")/)
 }
 const strip=home.match(/class="serviceBar"[^>]*>(.*?)<\/div>/s)[1]
 assert.equal((strip.match(/<svg /g)||[]).length,4)
 assert.equal((strip.match(/width="28" height="28"/g)||[]).length,4)
 const {data}=await read()
 assert.equal(new Set(data.tours.map(x=>x.city)).size,12)
 for(const item of [...data.tours,...data.posts]){
  const images=[item.image,...item.gallery]
  assert.equal(images.length,new Set(images).size)
  assert.ok(images.length>=5,item.title)
  for(const path of images)assert.ok(fs.existsSync('public'+path),path)
 }
 assert.equal(data.tours.filter(x=>x.group==='stay').length,8)
 const page=await (await get('/tours?group=stay&city=რომი')).text()
 assert.equal((page.match(/class="offer-card"/g)||[]).length,1)
})
import {swipeStep,slideIndex,reorder,chatLink} from '../src/catalog.js'
test('Owner sees the private controls, visitors never receive the editor',async()=>{
 const visitor={'oai-authenticated-user-id':'other','oai-authenticated-user-email':'other@example.test'}
 for(const auth of [{},visitor]){
  for(const path of ['/','/tours','/tours/rome','/blog','/saved']){
   const html=await (await get(path,auth)).text()
   assert.doesNotMatch(html,/href="\/admin"|editor\.js|მართვის პანელი|adminPath/)
  }
  for(const path of ['/editor.js','/editor.css'])assert.equal((await get(path,auth)).status,404)
 }
 assert.match(await (await get('/',owner)).text(),/href="\/admin"/)
 assert.match(await (await get('/admin',owner)).text(),/src="\/editor.js"/)
 const js=await get('/editor.js',owner)
 assert.equal(js.status,200)
 assert.match(js.headers.get('cache-control'),/no-store/)
 assert.match(await js.text(),/ახალი სლაიდი/)
 assert.doesNotMatch(await (await get('/app.js')).text(),/ახალი სლაიდი|\/api\/content/)
})
test('Tour cards expose accessible photo controls while article cards keep one cover',async()=>{
 for(const lang of ['ka','en','it','ru']){
  const home=await (await get('/?lang='+lang)).text()
  const frames=[...home.matchAll(/<article class="offer-card">([\s\S]*?)<\/article>/g)]
  assert.ok(frames.length)
  for(const [,card] of frames){
   assert.match(card,/data-gallery="/)
   assert.equal((card.match(/class="round cardArrow"/g)||[]).length,2)
   assert.match(card,/aria-live="polite" aria-atomic="true">1 \/ \d+/)
  }
  const blog=await (await get('/blog?lang='+lang)).text()
  assert.doesNotMatch(blog,/class="round cardArrow"/)
 }
})
test('Swipes reject vertical scrolling and tap jitter, wrap from either edge',()=>{
 assert.equal(swipeStep(-81,14,390),1)
 assert.equal(swipeStep(50,-19,320),-1)
 assert.equal(swipeStep(-80,-90,430),0)
 assert.equal(swipeStep(16,0,360),0)
 assert.equal(slideIndex(0,-1,3),2)
 assert.equal(slideIndex(2,1,3),0)
 assert.equal(slideIndex(0,1,1),0)
})
test('Legacy duplicate Positano cover is corrected with no loss of other edits',async()=>{
 const {data}=await read()
 for(const name of ['slides','faq'])delete data[name]
 data.settings.cover='/img/roma.webp'
 data.settings.location='პოზიტანო, იტალია'
 data.settings.whatsapp='+393298156081'
 delete data.settings.whatsapp2
 data.tours[0].price='140 €'
 db.prepare('UPDATE site_content SET body=? WHERE id=1').run(JSON.stringify(data))
 const doc=await read()
 assert.equal(doc.data.tours[0].price,'140 €')
 assert.equal(doc.data.settings.whatsapp,'+393274154620')
 assert.equal(doc.data.settings.whatsapp2,'+393298156081')
 assert.equal(doc.data.settings.cover,'/img/amalfi.webp')
 assert.deepEqual(doc.data.slides.map(x=>x.image),['/img/amalfi.webp','/img/roma.webp','/img/it1.webp'])
 const home=await (await get('/')).text()
 assert.match(home,/src="\/img\/amalfi.webp" alt="პოზიტანო, იტალია"/)
 assert.match(home,/src="\/img\/roma.webp" alt="რომი, იტალია"/)
 assert.ok(!Buffer.from(await (await get('/img/roma.webp')).arrayBuffer()).equals(Buffer.from(await (await get('/img/amalfi.webp')).arrayBuffer())))
 assert.equal((await save(doc)).status,200)
})
test('Rejects duplicates and empty sliders, supports new slides, galleries and hidden records',async()=>{
 const doc=await read()
 const original=doc.data.slides
 doc.data.slides=original.map(x=>({...x,visible:false}))
 assert.equal((await save(doc)).status,400)
 doc.data.slides=[...original,{...original[0],id:'dupe'}]
 assert.equal((await save(doc)).status,400)
 doc.data.slides=reorder([...original,{id:'lake',title:'Lake',image:'/img/it7.webp',visible:true}],'lake',-3)
 doc.data.slides[2].visible=false
 doc.data.services.push({id:'photo',title:'Tour photos',price:'20 €',body:'Photography',visible:true,action:'contact',icon:'photo'})
 doc.data.faq.push({id:'question',title:'Private FAQ',body:'Private answer',visible:false})
 doc.data.tours[0].gallery=['/img/roma.webp','/img/aventino.webp']
 doc.data.posts[1].gallery=['/img/aventino.webp']
 assert.equal((await save(doc)).status,200)
 const homepage=await (await get('/')).text()
 assert.match(homepage,/src="\/img\/it7.webp" alt="Lake"[^>]*aria-hidden="false"/)
 assert.match(homepage,/Tour photos/)
 assert.doesNotMatch(homepage,/Private FAQ|Private answer/)
 assert.match(await (await get('/tours/rome')).text(),/class="photoCount"/)
 assert.equal((await read()).data.faq.at(-1).title,'Private FAQ')
})
test('Every visitor page has a WhatsApp link with the selected trip context',async()=>{
 for(const url of ['/','/tours','/blog','/blog/angelo','/tours/rome','/saved']){
  const html=await (await get(url)).text()
  assert.ok(html.includes('href="tel:+393298156081"')&&html.includes('href="https://wa.me/393298156081"'))
  assert.match(html,/class="waLink floatChat" href="https:\/\/wa.me\/393274154620\?text=/)
 }
 const link=chatLink('+393298156081','რომი და ტრასტევერე','21.04.2031',4)
 const text=new URL(link).searchParams.get('text')
 assert.ok(text.includes('რომი და ტრასტევერე')&&text.includes('21.04.2031')&&text.includes('4'))
})
test('Catalog migration preserves prices and does not restore deleted records or cleared photos',async()=>{
 const doc=await read()
 const list=doc.data.tours
 const key=list.find(x=>x.group==='stay').id
 const first=list.find(x=>x.group==='tour')
 first.price='111 €'
 first.gallery=[]
 doc.data.tours=list.filter(x=>x.id!==key)
 assert.equal((await save(doc)).status,200)
 const after=(await read()).data.tours
 assert.equal(after.some(x=>x.id===key),false)
 assert.equal(after.find(x=>x.id===first.id).gallery.length,0)
 const html=await (await get('/tours/'+first.id+'?people=3')).text()
 assert.match(html,/data-total>333 €/)
 assert.equal((await get('/tours/'+key)).status,404)
})
test('Offline export is self-contained and contains no owner code',()=>{
 const html=fs.readFileSync('dist/index.html','utf8')
 assert.doesNotMatch(html,/<script src=|<link rel="stylesheet"|url\(\/?fonts|ADMIN_EMAIL|\/api\/content|mailto:/)
 assert.match(html,/id="assets"/)
 assert.match(html,/data:font\/woff2;base64,/)
 assert.match(html,/data:image\/webp;base64,/)
})
test('Translations edited by the owner stay separate, cannot change protected fields, and safely fall back',async()=>{
 const doc=await read()
 const tour=doc.data.tours[0]
 tour.translations.en.title='Custom tour title'
 tour.translations.it.title=''
 tour.translations.ru.image='bad'
 assert.equal((await save(doc)).status,400)
 delete tour.translations.ru.image
 assert.equal((await save(doc)).status,200)
 for(const [code,title] of [['ka',tour.title],['en','Custom tour title'],['it',tour.title],['ru',tour.translations.ru.title]]){
  const html=await (await get('/tours/'+tour.id+'?lang='+code)).text()
  assert.ok(html.includes('<h1>'+title+'</h1>'),code)
 }
})
test('Public and admin typography use the same local families, weights and numeric features',async()=>{
 for(const path of ['/app.css','/editor.css']){
  const css=await (await get(path,owner)).text()
  assert.match(css,/--font-sans:\s*GeorgiaSans,Arial,sans-serif/)
  assert.match(css,/Vibes,cursive/)
  assert.match(css,/font-variant-numeric:tabular-nums/)
  const fonts=new Set([...css.matchAll(/\/fonts\/[\w-]+\.woff2/g)].map(m=>m[0]))
  assert.deepEqual(fonts,new Set(['/fonts/ka.woff2','/fonts/latin.woff2','/fonts/script.woff2']))
  for(const url of fonts){
   const r=await get(url)
   assert.equal(r.headers.get('content-type'),'font/woff2',url)
   assert.equal(Buffer.from(await r.arrayBuffer()).toString('ascii',0,4),'wOF2',url)
  }
 }
})

test('Airport transfer, date field and mobile catalogue controls',async()=>{
 const html=await (await get('/services/car?date=2060-02-28&people=4')).text()
 assert.match(html,/data-dir="arrival"/)
 assert.match(html,/data-dir="departure"/)
 assert.match(html,/name="people"[^>]+value="4"/)
 assert.match(html,/name="bags"[^>]+value="0"/)
 assert.match(html,/name="seat"/)
 assert.doesNotMatch(html,/rideCalendar|data-day="/)
 assert.match(html,/type="date"[^>]+name="date" value="2060-02-28"/)
 assert.match(html,/data-date-label>28\.02\.2060/)
 const catalog=await (await get('/tours?min=25&max=119')).text()
 assert.match(catalog,/data-action="filters"/)
 assert.match(catalog,/name="min" value="25"/)
 assert.match(catalog,/value="119" selected/)
})
test('Rome displays all stops as a static program in each language',async()=>{
 for(const lang of ['ka','en','ru','it']){
  const html=await (await get('/tours/rome?lang='+lang)).text()
  const program=html.match(/<section class="program">([\s\S]+?)<\/section>/)[1]
  assert.equal((program.match(/<h3>/g)||[]).length,3)
  assert.doesNotMatch(html,/data-stop=|next-stop|class="journey"/)
  if(lang==='ka')assert.match(program,/კოლიზეუმი[\s\S]*პანთეონი[\s\S]*ტრასტევერე/)
 }
})
test('A tour can be saved and edited with a plain route and no optional location',async()=>{
 const doc=await read()
 const tour={id:'simple-trip',title:'გასეირნება',group:'tour',unit:'person',days:1,price:'',body:'შევხვდებით მოედანზე.',city:'',region:'',visible:true,image:'/img/roma.webp',gallery:[]}
 doc.data.tours.unshift(tour)
 assert.equal((await save(doc)).status,200)
 const page=()=>get('/tours/simple-trip').then(r=>r.text())
 assert.match(await page(),/<p>შევხვდებით მოედანზე\.<\/p>/)
 const next=await read()
 next.data.tours.find(x=>x.id===tour.id).body+='\n\nშემდეგ სანაპიროს გავუყვებით.'
 assert.equal((await save(next)).status,200)
 assert.match(await page(),/მოედანზე\.<\/p><\/div><div><p>შემდეგ სანაპიროს/)
})

test('Translation is owner-only and only applies to changed source fields',async()=>{
 const {translatedCopy}=await import('../src/translate.js')
 const batch=[{lang:'it',text:'რომი'}]
 assert.equal((await request('/api/translate',JSON.stringify({batch}),{})).status,403)
 assert.equal((await request('/api/translate',JSON.stringify({batch:[{lang:'ka',text:'რომი'}]}))).status,400)
 assert.equal((await request('/api/translate',JSON.stringify({batch}))).status,503)
 const original={title:'ძველი',body:'აბზაცი',price:'45 €',translations:{en:{title:'Old',body:'Manual'}}}
 const draft={...original,title:'რომი',price:'90 €',translations:{en:{title:'Rome',body:'Manual'}}}
 const updated=await translatedCopy('tours',original,draft,async (path,{batch})=>{
  assert.equal(path,'translate')
  assert.deepEqual(batch.map(x=>x.lang),['ru','it'])
  assert.ok(batch.every(x=>x.text==='რომი'))
  return {texts:['Рим','Roma']}
 })
 assert.equal(updated.translations.en.body,'Manual')
 assert.equal(updated.translations.en.title,'Rome')
 assert.equal(updated.translations.it.title,'Roma')
 assert.equal(updated.translations.ru.title,'Рим')
 assert.equal(original.translations.en.title,'Old')
 await translatedCopy('tours',updated,{...updated,price:'95 €'},()=>assert.fail('Price sent to AI'))
 const multi=await translatedCopy('posts',{}, {body:'რომი\n\nრომი'},async (path,{batch})=>{
  assert.equal(batch.length,3)
  return {texts:['Rome','Рим','Roma']}
 })
 assert.equal(multi.translations.en.body,'Rome\n\nRome')
})
test('Quote requests collect contact and party details without email',async()=>{
 const carHtml=await (await get('/services/car')).text()
 for(const field of ['guestName','guestPhone','people','children','notes','date'])assert.ok(carHtml.includes('name="'+field+'"'))
 assert.doesNotMatch(carHtml,/type="email"|mailto:/)
 const contactHtml=await (await get('/contact')).text()
 assert.match(contactHtml,/class="contactStage"/)
 assert.match(contactHtml,/href="tel:\+393274154620"/)
 assert.doesNotMatch(contactHtml,/type="email"|mailto:/)
 const tour=await (await get('/tours/rome')).text()
 assert.match(tour,/class="booking offerBox"/)
 assert.match(tour,/მოითხოვე შეთავაზება/)
})
test('SEO, AEO and GEO endpoints and structured metadata render cleanly',async()=>{
 const robots=await get('/robots.txt')
 assert.equal(robots.status,200)
 const robotsText=await robots.text()
 assert.match(robotsText,/OAI-SearchBot/)
 assert.match(robotsText,/Sitemap: https:\/\/site\.test\/sitemap\.xml/)
 const sitemap=await get('/sitemap.xml')
 assert.equal(sitemap.status,200)
 const sitemapText=await sitemap.text()
 assert.match(sitemapText,/<loc>https:\/\/site\.test\/services\/car<\/loc>/)
 assert.match(sitemapText,/hreflang="ka"/)
 const llms=await get('/llms.txt')
 assert.equal(llms.status,200)
 assert.match(await llms.text(),/# Roma & Transfer/)
 for(const path of ['/','/tours/rome','/services/car','/blog/angelo']){
  const html=await (await get(path)).text()
  assert.match(html,/<link rel="canonical" href="https:\/\/site\.test/,path)
  assert.match(html,/hreflang="x-default"/,path)
  assert.match(html,/twitter:card/,path)
  const ld=html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)
  assert.ok(ld,path)
  const parsed=JSON.parse(ld[1])
  assert.ok(Array.isArray(parsed['@graph'])&&parsed['@graph'].length>=2,path)
 }
})
