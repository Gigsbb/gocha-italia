import worker from './worker.js';

export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path.startsWith('/img/'))return env.ASSETS.fetch(request);
  const req=new Request(request);
  req.headers.delete('oai-authenticated-user-id');
  req.headers.delete('oai-authenticated-user-email');
  const auth=req.headers.get('authorization')||'';
  let owner=false;
  if(env.ADMIN_HASH && auth.startsWith('Basic ')){
   try{
    const pair=atob(auth.slice(6));
    const prefix=env.ADMIN_USER+':';
    if(env.ADMIN_USER && pair.startsWith(prefix)){
     const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(pair.slice(prefix.length)));
     owner=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')===env.ADMIN_HASH;
    }
   }catch{}
  }
  req.headers.delete('authorization');
  if(owner){
   req.headers.set('oai-authenticated-user-id','owner');
   req.headers.set('oai-authenticated-user-email','admin@localhost');
  }else if(/^\/admin\/*$/.test(path)){
   return new Response('Unauthorized',{status:401,headers:{'WWW-Authenticate':'Basic realm="Roma & Transfer"','Cache-Control':'no-store'}});
  }
  const BUCKET={
   put:(key,data,options)=>env.MEDIA.put(key,data,{metadata:options.httpMetadata}),
   async get(key){
    const {value,metadata}=await env.MEDIA.getWithMetadata(key,'arrayBuffer');
    return value?{body:value,httpMetadata:metadata}:null;
   }
  };
  return worker.fetch(req,{DB:env.DB,AI:env.AI,BUCKET,ADMIN_EMAIL:'admin@localhost'});
 }
};
