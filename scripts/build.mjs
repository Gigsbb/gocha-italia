import {build} from 'esbuild';
import {writeFile,cp,mkdir,readFile,readdir} from 'node:fs/promises';
import path from 'node:path';

// Resolve only the Phosphor Regular glyphs used by this site, at build time.
const glyphs={
 UserRound:'user-circle',Globe:'globe',Compass:'compass',MapPin:'map-pin',Search:'magnifying-glass',
 BedDouble:'bed',ChevronLeft:'caret-left',ChevronRight:'caret-right',ChevronDown:'caret-down',ChevronUp:'caret-up',
 ArrowRight:'arrow-right',ArrowLeft:'arrow-left',MapPinned:'map-trifold',Plane:'airplane-tilt',
 CalendarDays:'calendar-dots',CarFront:'car',Ticket:'ticket',Utensils:'fork-knife',Wine:'wine',
 Camera:'camera',Landmark:'bank',Map:'map-trifold',Phone:'phone-call',UsersRound:'users',Send:'paper-plane-tilt',
 Heart:'heart',Moon:'moon-stars',Sun:'sun',Menu:'list',X:'x',Play:'play',Pause:'pause',Clock3:'clock',
 BookOpen:'book-open',BookOpenText:'book-open-text',LayoutGrid:'squares-four',Flame:'fire',Waves:'waves',
 Languages:'translate',Route:'path',MessageCircle:'chat-circle-dots',Instagram:'instagram-logo',Music2:'tiktok-logo',
 wa:'whatsapp-logo',fb:'facebook-logo',ms:'messenger-logo',
 House:'house',SearchX:'magnifying-glass-minus',Grid2X2:'images-square',Check:'check',Info:'info',
 Minus:'minus',Plus:'plus',Share2:'share-network',CircleCheck:'check-circle',Pencil:'pencil-simple',Copy:'copy',
 Crop:'crop',TableProperties:'table',Save:'floppy-disk',Trash2:'trash',Settings2:'sliders-horizontal',
 Newspaper:'newspaper',ImagePlus:'image-square',Eye:'eye',EyeOff:'eye-slash',BriefcaseBusiness:'briefcase',
 Images:'images',MessageCircleQuestion:'question',LayoutTemplate:'layout',Undo2:'arrow-u-up-left',
 Image:'image',GripVertical:'dots-six-vertical'
};
const phosphor='node_modules/@phosphor-icons/core';
const paths=Object.fromEntries(await Promise.all(Object.entries(glyphs).map(async ([name,id])=>{
 const svg=await readFile(phosphor+'/assets/regular/'+id+'.svg','utf8');
 const body=svg.match(/<svg [^>]*viewBox="0 0 256 256"[^>]*>([\s\S]+)<\/svg>/)?.[1];
 if(!body)throw Error('Invalid Phosphor glyph: '+id);
 return [name,'<g transform="scale(.09375)" stroke="none" fill="currentColor">'+body+'</g>'];
})));
const icons={name:'icons',setup(b){
 b.onResolve({filter:/^embedded:icons$/},args=>({path:args.path,namespace:'icons'}));
 b.onLoad({filter:/.*/,namespace:'icons'},()=>({loader:'json',contents:JSON.stringify(paths)}));
}};
const assets={'/phosphor-LICENSE.txt':['text/plain',(await readFile(phosphor+'/LICENSE')).toString('base64')]};
const types={'.jpg':'image/jpeg','.png':'image/png','.ico':'image/x-icon','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain'};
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
const licenses=['/fonts/greatvibes-LICENSE.txt','/fonts/noto-LICENSE.txt','/phosphor-LICENSE.txt','/img/credits.txt'].map(decode).join('\n');
const safe=value=>JSON.stringify(value).replaceAll('<','\\u003c');
await writeFile('dist/index.html',`<!doctype html>
<html lang="ka"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>ტრანსფერები და ერთდღიანი ტურები იტალიაში | Roma &amp; Transfer</title><link rel="icon" type="image/png" href="${dataURL('/img/favicon-32.png')}"><style>${css}</style></head>
<body><div id="root"></div>
<script type="application/json" id="assets">${safe(images)}</script>
<script type="application/json" id="state">${safe({...state,offline:true})}</script>
<script type="application/json" id="credits">${safe(licenses)}</script>
<script>${decode('/app.js').replace(/<\/script/gi,'<\\/script')}</script></body></html>`);
