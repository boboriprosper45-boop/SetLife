'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
const engine=require('./engine.js');
const ROOT=__dirname;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.md':'text/markdown; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
function send(res,code,body,type){res.writeHead(code,{'Content-Type':type||'application/json','Cache-Control':'no-store'});res.end(body);}
function readBody(req){return new Promise((resolve,reject)=>{let d='';req.on('data',c=>{d+=c;if(d.length>2e6)req.destroy();});req.on('end',()=>{try{resolve(d?JSON.parse(d):{});}catch(e){reject(e);}});});}
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 try{
  if(url.pathname==='/healthz')return send(res,200,JSON.stringify({ok:true,agent:'setlife',connector:process.env.SPRITE_GITHUB_GATEWAY?'github-connector':'github-not-configured'}));
  if(url.pathname==='/api/sample'&&req.method==='GET')return send(res,200,JSON.stringify(engine.breakdownScript(engine.SAMPLE)));
  if(url.pathname==='/api/breakdown'&&req.method==='POST'){
   const body=await readBody(req);
   if(!body.script||String(body.script).trim().length<10)return send(res,400,JSON.stringify({error:'Paste a script or scene idea first (at least a line or two).'}));
   return send(res,200,JSON.stringify(engine.breakdownScript(body)));
  }
  if(url.pathname==='/api/export'&&req.method==='POST'){
   const body=await readBody(req);
   if(!body.project||!Array.isArray(body.project.shots))return send(res,400,JSON.stringify({error:'No project to export.'}));
   return send(res,200,engine.exportPack(body.project),'text/markdown; charset=utf-8');
  }
  if(url.pathname==='/api/github/save'&&req.method==='POST'){
   const body=await readBody(req);
   const gw=process.env.SPRITE_GITHUB_GATEWAY;
   if(!gw)return send(res,501,JSON.stringify({error:'GitHub connector not configured on this deployment. Set SPRITE_GITHUB_GATEWAY to the Sprites connector gateway URL; export still works.',fallback:'export'}));
   if(!body.repo||!/^[\w.-]+\/[\w.-]+$/.test(body.repo))return send(res,400,JSON.stringify({error:'Repo must look like owner/name.'}));
   if(!body.project)return send(res,400,JSON.stringify({error:'No project supplied.'}));
   const file='setlife/'+engine.slug(body.project.title)+'-prompt-pack.md';
   const content=Buffer.from(engine.exportPack(body.project)).toString('base64');
   const r=await fetch(gw.replace(/\/$/,'')+'/repos/'+body.repo+'/contents/'+file,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'SetLife prompt pack: '+body.project.title,content})});
   const text=await r.text();
   if(!r.ok)return send(res,502,JSON.stringify({error:'GitHub connector save failed ('+r.status+').',detail:text.slice(0,300)}));
   return send(res,200,JSON.stringify({ok:true,repo:body.repo,file}));
  }
  // static
  let file=url.pathname==='/'?'index.html':url.pathname.slice(1);
  if(!/^[A-Za-z0-9._-]+$/.test(file))return send(res,404,JSON.stringify({error:'not found'}));
  const full=path.join(ROOT,file);
  if(!fs.existsSync(full)||!fs.statSync(full).isFile())return send(res,404,JSON.stringify({error:'not found'}));
  return send(res,200,fs.readFileSync(full),TYPES[path.extname(file)]||'application/octet-stream');
 }catch(e){return send(res,500,JSON.stringify({error:String(e&&e.message||e)}));}
});
if(require.main===module){const p=process.env.PORT||8080;server.listen(p,()=>console.log('SetLife on :'+p));}
module.exports=server;
