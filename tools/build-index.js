// Regenerates assets/catalog.js from the cards in dashboards/, and reports vocabulary terms nobody demonstrates.
// Each page's scripts run against the real core.js with a do-nothing DOM, so cards built by loops and helpers
// are indexed exactly as the page creates them. Card bodies (option, render) are not run.
// usage: node tools/build-index.js
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.join(__dirname,'..');
const vocab=JSON.parse(fs.readFileSync(path.join(__dirname,'vocabulary.json'),'utf8'));
const all=vocab.flatMap(g=>g.terms),cat=[],errors=[],specs={};
let pageList=[];

// stands in for any browser or library object: every property, call and constructor returns another stub
function stub(props={}){
 const own=new Map(Object.entries(props));
 return new Proxy(function(){},{
  get(_,k){
   if(k===Symbol.toPrimitive)return ()=>'';
   if(k===Symbol.iterator)return function*(){};
   if(k==='then')return undefined;
   if(k==='length')return 0;
   if(!own.has(k))own.set(k,stub());
   return own.get(k);
  },
  set(_,k,v){own.set(k,v);return true;},
  apply:()=>stub(),construct:()=>stub()
 });
}

function run(file){
 const dir=path.join(root,'dashboards'),page=path.join(dir,file),cards=[],noop=()=>0;
 const ctx={
  document:stub({currentScript:{src:'file:///lib/assets/core.js'}}),
  location:{search:'',hash:'',href:'file:///lib/dashboards/'+file,pathname:'/lib/dashboards/'+file},
  navigator:stub(),localStorage:{getItem:()=>null,setItem:noop},history:stub(),console,
  echarts:stub(),L:stub(),
  addEventListener:noop,removeEventListener:noop,dispatchEvent:noop,scrollTo:noop,
  setTimeout:noop,setInterval:noop,clearTimeout:noop,clearInterval:noop,requestAnimationFrame:noop,cancelAnimationFrame:noop,queueMicrotask:noop,
  matchMedia:()=>({matches:false,addEventListener:noop,addListener:noop}),
  getComputedStyle:()=>stub(),
  ResizeObserver:stub(),IntersectionObserver:stub(),MutationObserver:stub(),Event:stub(),CustomEvent:stub(),Blob:stub(),URL:stub()
 };
 ctx.window=ctx.self=ctx.globalThis=ctx;
 vm.createContext(ctx);
 ctx.__card=s=>{cards.push(s);return stub();};
 ctx.__init=()=>({filters:stub(),grid:stub()});
 const exec=(code,name)=>vm.runInContext(code,ctx,{filename:name,timeout:10000});
 const html=fs.readFileSync(page,'utf8').replace(/<!--[\s\S]*?-->/g,'');
 for(const [,attrs,inline] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  const src=(attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i)||[])[1];
  const type=(attrs.match(/\btype\s*=\s*["']([^"']+)["']/i)||[])[1];
  if(type&&!/javascript|^module$/i.test(type))continue; // data blocks such as application/json
  if(!src){exec(inline,file);continue;}
  // vendor libraries are stubbed above, and remote scripts are never fetched
  if(/^[a-z]+:|^\/\/|(^|\/)vendor\//i.test(src))continue;
  const full=path.resolve(dir,src.split(/[?#]/)[0]);
  exec(fs.readFileSync(full,'utf8'),full);
  if(path.basename(full)==='core.js')exec('DB.card=__card;DB.init=__init;','stub');
 }
 pageList=JSON.parse(vm.runInContext('JSON.stringify(DB.PAGES)',ctx));
 return cards;
}

for(const f of fs.readdirSync(path.join(root,'dashboards')).filter(f=>f.endsWith('.html')).sort()){
 let cards;
 try{cards=run(f);}catch(e){errors.push(`${f}: page script failed: ${e&&e.message}`);continue;}
 if(!cards.length)errors.push(`${f}: no cards created`);
 const ids=new Set();
 for(const s of cards){
  if(!s.id||!s.title){errors.push(`${f}: card without id or title (${s.id||s.title||'?'})`);continue;}
  if(ids.has(s.id))errors.push(`${f}: duplicate card id '${s.id}'`);
  ids.add(s.id);
  const tags=[...(s.tags||[])];
  tags.filter(t=>!all.includes(t)).forEach(t=>errors.push(`${f}#${s.id}: unknown tag '${t}' (add it to tools/vocabulary.json or fix the card)`));
  cat.push({page:f,id:s.id,title:s.title,tags:all.filter(t=>tags.includes(t))});
  (specs[f]=specs[f]||[]).push({id:s.id,title:s.title,sub:s.sub,width:s.w||6,height:s.h,kind:s.option?'chart':'html',tags,use:s.use,avoid:s.avoid,design:s.design});
 }
}
if(errors.length){console.error(errors.join('\n')+'\ncatalog.js not written');process.exit(1);}
fs.writeFileSync(path.join(root,'assets/catalog.js'),'window.VOCAB='+JSON.stringify(vocab)+';\nwindow.CATALOG='+JSON.stringify(cat)+';\n');
// reference docs for agents, only in the library itself (a copied project has no llms.txt)
if(fs.existsSync(path.join(root,'llms.txt')))require('./make-reference')(root,pageList,specs,cat,all);
const have=new Set(cat.flatMap(c=>c.tags)),missing=all.filter(t=>!have.has(t));
console.log(`${cat.length} cards, ${all.length-missing.length}/${all.length} terms covered`);
if(missing.length){console.log('missing: '+missing.join(', '));process.exitCode=1;}
