import {build} from 'esbuild';
import {writeFile,cp,mkdir,readFile,readdir} from 'node:fs/promises';
import path from 'node:path';

import * as lucide from 'lucide-react';

const names='ZoomIn ZoomOut UserRound Globe Compass MapPin Search BedDouble ChevronLeft ChevronRight ChevronDown ArrowRight ArrowLeft MapPinned Plane CalendarDays CarFront Ticket Utensils Wine Camera Landmark Map Phone UsersRound Send Heart Moon Sun Menu X Play Pause Clock3 BookOpen BookOpenText LayoutGrid Flame Waves Languages Route MessageCircle Instagram Music2 House SearchX Grid2X2 Check Info Minus Plus Share2 CircleCheck Pencil Copy'.split(' ');
// Only SVG paths are embedded in the public application.
const paths=Object.fromEntries(names.map(name=>[name,lucide[name].render({}).props.iconNode.map(([tag,props])=>{
 const attrs=Object.entries(props).filter(([k])=>k!=='key').map(([k,v])=>k+'="'+v+'"').join(' ');
 return '<'+tag+' '+attrs+'/>';
}).join('')]));
const icons={name:'icons',setup(b){
 b.onResolve({filter:/^embedded:icons$/},args=>({path:args.path,namespace:'icons'}));
 b.onLoad({filter:/.*/,namespace:'icons'},()=>({loader:'json',contents:JSON.stringify(paths)}));
}};
const assets={};
const types={'.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain'};
for(const file of await readdir('public',{recursive:true})){
 const rel=file.split(path.sep).join('/');
 const type=types[path.extname(rel)];
 if(type&&!rel.startsWith('icons/'))assets['/'+rel]=[type,(await readFile('public/'+rel)).toString('base64')];
}
const result=await build({loader:{'.woff2':'file'},assetNames:'fonts/[name]',publicPath:'/',entryPoints:['src/app.js','src/app.css','src/editor.jsx'],bundle:true,format:'iife',plugins:[icons],outdir:'dist',write:false,jsx:'automatic',charset:'utf8',minify:true,target:'es2021',external:['/img/*','/fonts/*'],define:{'process.env.NODE_ENV':'"production"'}});
for (const f of result.outputFiles){
 const name=path.relative('dist',f.path).split(path.sep).join('/');
 const type=types[path.extname(name)]||(name.endsWith('.css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8');
 assets['/'+name]=[type,Buffer.from(f.contents).toString('base64')];
}
const pages=process.argv.includes("--pages");
if(pages){
 await mkdir("pages-dist",{recursive:true});
 await cp("public/img","pages-dist/img",{recursive:true});
 for(const key of Object.keys(assets))if(key.startsWith("/img/"))assets[key]=true;
}
await mkdir('dist/.openai',{recursive:true});
await build({entryPoints:[pages?'src/pages.js':'src/worker.js'],bundle:true,format:'esm',outfile:pages?'pages-dist/_worker.js':'dist/server/index.js',charset:'utf8',target:'es2022',jsx:'automatic',minify:true,define:{'process.env.NODE_ENV':'"production"'},plugins:[icons,{name:'embed',setup(b){
 b.onResolve({filter:/^embedded:assets$/},args=>({path:args.path,namespace:'assets'}));
 b.onLoad({filter:/.*/,namespace:'assets'},()=>({loader:'json',contents:JSON.stringify(assets)}))
}}]});
if(pages)process.exit(0);
await cp('.openai/hosting.json','dist/.openai/hosting.json');
await cp('drizzle','dist/drizzle',{recursive:true});
console.log('Worker built with',Object.keys(assets).length,'assets');

// Ship a portable, read-only snapshot alongside the hosted CMS.
const worker=(await import('../dist/server/index.js')).default;
const home=await worker.fetch(new Request('https://snapshot.local/'),{DB:{prepare:()=>({first:()=>null})}});
if(home.status!==200)throw new Error('Could not export public content');
const state=JSON.parse((await home.text()).match(/id="state" hidden>(.+?)<\/div>/)[1]);
const dataURL=key=>'data:'+assets[key][0]+';base64,'+assets[key][1];
const images=Object.fromEntries(Object.keys(assets).filter(k=>k.startsWith('/img/')&&assets[k][0].startsWith('image/')).map(k=>[k,dataURL(k)]));
const decode=key=>Buffer.from(assets[key][1],'base64').toString('utf8');
const css=decode('/app.css').replace(/url\(["']?(\/fonts\/[^"')]+)["']?\)/g,(_,src)=>'url('+dataURL(src)+')');
const licenses=['/fonts/greatvibes-LICENSE.txt','/fonts/noto-LICENSE.txt','/lucide-LICENSE.txt','/img/credits.txt'].map(decode).join('\n');
const safe=value=>JSON.stringify(value).replaceAll('<','\\u003c');
await writeFile('dist/index.html',`<!doctype html>
<html lang="ka"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>ტრანსფერები და ერთდღიანი ტურები იტალიაში | Roma &amp; Transfer</title><style>${css}</style></head>
<body><div id="root"></div>
<script type="application/json" id="assets">${safe(images)}</script>
<script type="application/json" id="state">${safe({...state,offline:true})}</script>
<script type="application/json" id="credits">${safe(licenses)}</script>
<script>${decode('/app.js').replace(/<\/script/gi,'<\\/script')}</script></body></html>`);
