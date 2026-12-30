import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {statSync} from 'node:fs';
if(spawnSync(process.execPath,['scripts/build.mjs'],{stdio:'inherit'}).status)process.exit(1);
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_familiar_ezekiel.sql','utf8'));
const env={DB:{prepare:sql=>({first:()=>db.prepare(sql).get()})}};
http.createServer(async (req,res)=>{
 try{
  const mod=await import('../dist/server/index.js?v='+statSync('dist/server/index.js').mtimeMs);
  const r=await mod.default.fetch(new Request('http://localhost'+req.url,{method:req.method}),env);
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))
 }catch(e){console.error(e);res.writeHead(500);res.end()}
}).listen(Number(process.argv[process.argv.indexOf('--port')+1])||4173,'0.0.0.0');
