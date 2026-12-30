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
const read=async()=>JSON.parse((await (await get('/admin',owner)).text()).match(/id="state" type="application\/json">(.+?)<\/script>/)[1])
test('All public routes and internal links render in Georgian',async()=>{
 let {data}=await read()
 assert.equal(data.tours.length,8)
 assert.equal(data.posts.length,5)
 const urls=new Set(['/','/saved','/tours','/blog',...data.tours.map(t=>'/tours/'+t.id),...data.posts.map(t=>'/blog/'+t.id)])
 for(const url of urls){
  const res=await get(url)
  assert.equal(res.status,200,url)
  const text=await res.text()
  assert.match(text,/<html lang="ka">/)
  assert.match(text,/href="https:\/\/wa.me\/393298156081"/)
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
 for(const name of fs.readdirSync('public',{recursive:true})){
  if(!fs.statSync('public/'+name).isFile())continue;
  const r=await get('/'+name)
  assert.equal(r.status,200)
  assert.deepEqual(Buffer.from(await r.arrayBuffer()),fs.readFileSync('public/'+name))
 }
 assert.match(await (await get('/app.css')).text(),/max-width:700px/)
 const script=await (await get('/app.js')).text()
 assert.doesNotMatch(script,/ADMIN_EMAIL|@gmail|mailto:/)
 assert.ok(script.length>120000)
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
test('Changes to price, posts, contacts and visibility persist, conflicts rejected',async()=>{
 const doc=await read()
 assert.equal(doc.revision,0)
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
 assert.equal(updated.revision,1)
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
  assert.equal((menu.match(/<svg /g)||[]).length,6)
  assert.equal((header.match(/aria-current="page"/g)||[]).length,1)
  const selected=header.match(/<a [^>]*aria-current="page"[^>]*>/)[0]
  assert.ok(selected.includes('href="'+target+'"'))
 }
 const styles=await (await get('/app.css')).text()
 assert.doesNotMatch(styles,/(?:#menu|nav)\s+a[^{}]*::?(?:before|after)/)
})
test('City illustrations and travel artwork resolve on the published routes',async()=>{
 const html=await (await get('/tours')).text()
 const icons=Array.from(html.matchAll(/src="(\/icons\/[^"]+\.webp)"/g),m=>m[1])
 assert.equal(new Set(icons).size,8)
 const home=await (await get('/')).text()
 assert.match(home,/src="\/icons\/airplane.webp"/)
 assert.match(home,/src="\/icons\/suitcase.webp"/)
 for(const icon of new Set(icons)){
  const r=await get(icon)
  assert.equal(r.headers.get('content-type'),'image/webp')
 }
})
