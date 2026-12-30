import {build} from 'esbuild';
import {cp,mkdir,readFile,readdir} from 'node:fs/promises';
import path from 'node:path';

const assets={};
const types={'.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain'};
for(const file of await readdir('public',{recursive:true})){
 const type=types[path.extname(file)];
 if(type)assets['/'+file]=[type,(await readFile('public/'+file)).toString('base64')];
}
const result=await build({entryPoints:['src/app.jsx','src/editor.jsx'],bundle:true,format:'iife',outdir:'dist',write:false,jsx:'automatic',charset:'utf8',minify:true,target:'es2021',external:['/img/*','/fonts/*'],define:{'process.env.NODE_ENV':'"production"'}});
for (const f of result.outputFiles){
 const name=path.basename(f.path);
 assets['/'+name]=[name.endsWith('css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8',Buffer.from(f.contents).toString('base64')];
}
await mkdir('dist/.openai',{recursive:true});
await build({entryPoints:['src/worker.js'],bundle:true,format:'esm',outfile:'dist/server/index.js',charset:'utf8',target:'es2022',jsx:'automatic',minify:true,define:{'process.env.NODE_ENV':'"production"'},plugins:[{name:'embed',setup(b){
 b.onResolve({filter:/^embedded:assets$/},args=>({path:args.path,namespace:'assets'}));
 b.onLoad({filter:/.*/,namespace:'assets'},()=>({loader:'json',contents:JSON.stringify(assets)}))
}}]});
await cp('.openai/hosting.json','dist/.openai/hosting.json');
await cp('drizzle','dist/drizzle',{recursive:true});
console.log('Worker built with',Object.keys(assets).length,'assets');
