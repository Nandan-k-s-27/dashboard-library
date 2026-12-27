/* Shared engine: page chrome, cards, theming, table view. All data on these pages is sample data. */
const DB=(()=>{
const PAGES=[
 ['01-executive','Executive overview','Business','One headline number, KPIs, scorecard'],
 ['02-sales','Sales performance','Business','Cross-filtering bars, waterfall, Pareto'],
 ['03-markets','Markets & forecasting','Business','Candlestick, forecast, anomalies'],
 ['12-finance','Finance & cash flow','Business','P&L table, cash bridge, runway'],
 ['04-customer','Customer journey','Customers','Sankey, cohorts, retention'],
 ['13-marketing','Marketing performance','Customers','Funnel, spend mix, CAC vs LTV'],
 ['14-product','Product & SaaS metrics','Customers','Recurring revenue, retention, adoption'],
 ['16-support','Customer support','Customers','Backlog, SLA, response times'],
 ['09-operations','Real-time operations','Operations','Gauges, live lines, calendar'],
 ['19-reliability','Service reliability','Operations','Uptime, incidents, error budgets'],
 ['08-logistics','Logistics & terrain','Operations','Routes, GPS, satellite, contour'],
 ['17-inventory','Inventory & supply chain','Operations','Reorder points, ABC, suppliers'],
 ['18-projects','Project portfolio','Teams','Gantt, burndown, risk matrix'],
 ['15-people','People & HR','Teams','Headcount, attrition, hiring'],
 ['05-statistics','Statistics lab','Chart types','Distributions, regression, correlation'],
 ['06-hierarchy','Hierarchy & networks','Chart types','Treemap, sunburst, trees, graphs'],
 ['07-geo','World geo intelligence','Chart types','Eleven map types'],
 ['10-datagrid','Data grid workbench','Chart types','Sortable grid, pivot, frozen columns'],
 ['11-design','Design system','Reference','Colour, spacing, layout, chart chooser']];
// folder of the library root, so links work from any page
const ROOT=document.currentScript.src.replace(/assets\/core\.js.*$/,'');
const href=id=>ROOT+'dashboards/'+id+'.html';
const charts=[],customs=[];let grid;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim();
const T=()=>{const o={};['page','surface','ink','ink2','grid','axis','border','good','warn','serious','crit','mid','wash'].forEach(k=>o[k]=css(k));
 o.s=[1,2,3,4,5,6,7,8].map(i=>css('s'+i));o.q=[1,2,3,4,5,6,7].map(i=>css('q'+i));o.dark=document.documentElement.dataset.theme==='dark';return o;};

// deterministic random so every reload shows the same story
let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(seed/2147483647)*(b-a);};
const int=(a,b)=>Math.round(rnd(a,b));
const gauss=(m=0,s=1)=>m+s*Math.sqrt(-2*Math.log(rnd(1e-6,1)))*Math.cos(6.28318*rnd());
const series=(n,start,drift,noise)=>{let v=start;return Array.from({length:n},()=>+(v+=drift+gauss(0,noise)).toFixed(1));};
// tiers are chosen on the rounded value, so 999999 reads 1.0M and not 1000.0K
const fmt=v=>{if(v==null||!Number.isFinite(+v))return '–';const n=+v||0,a=Math.abs(n);
 return a>=999.95e6?(n/1e9).toFixed(1)+'B':a>=999950?(n/1e6).toFixed(1)+'M':a>=1e4?(n/1e3).toFixed(1)+'K':n.toLocaleString('en-US',{maximumFractionDigits:2});};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const still=matchMedia('(prefers-reduced-motion:reduce)');
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};

// recessive chrome shared by every ECharts chart; each card only states what differs
function base(t){
 const ax={axisLine:{lineStyle:{color:t.axis}},axisTick:{show:false},axisLabel:{color:t.ink2},splitLine:{lineStyle:{color:t.grid}},nameTextStyle:{color:t.ink2}};
 return {color:t.s,backgroundColor:'transparent',textStyle:{fontFamily:'Plex,system-ui,sans-serif',color:t.ink2},
  categoryAxis:{...ax,splitLine:{show:false}},valueAxis:{...ax,axisLine:{show:false}},logAxis:ax,timeAxis:ax,
  legend:{textStyle:{color:t.ink2},icon:'roundRect',itemWidth:10,itemHeight:10},
  tooltip:{backgroundColor:t.surface,borderColor:t.border,textStyle:{color:t.ink,fontFamily:'Plex,system-ui,sans-serif'},axisPointer:{lineStyle:{color:t.axis},shadowStyle:{color:t.wash}}},
  line:{lineStyle:{width:2},symbolSize:8},
  bar:{barMaxWidth:24},
  funnel:{itemStyle:{borderColor:t.surface,borderWidth:2}}};
}
// one broken card says so inside itself and leaves the others alone
function fail(box,e){console.error(e);box.querySelector(':scope>.err')?.remove();const m=el('div','err small',esc('This card could not be drawn: '+(e?.message||e)));m.setAttribute('role','alert');box.append(m);}
// keep=true reuses the instance on a data change so marks animate to their new values
function draw(c,keep){
 c.body.querySelectorAll(':scope>.overlay,:scope>.err').forEach(x=>x.remove());
 try{
  const t=T();let prev;
  if(!(keep&&c.inst&&!c.after)){
   if(c.inst){if(!keep)prev=c.inst.getOption();const p=c.inst.getZr().painter;if(p)p._redrawId=null;c.inst.dispose();c.inst=null;}
   echarts.registerTheme('db',base(t));c.inst=echarts.init(c.el,'db');}
  const o=c.option(t,c.inst);
  if(o.legend&&o.legend.bottom===undefined)o.legend={top:0,...o.legend};
  const name=c.title+' chart';
  c.inst.setOption({tooltip:{confine:true},grid:{left:8,right:16,top:o.legend?36:16,bottom:8,containLabel:true},aria:{enabled:true,label:{general:{withTitle:name,withoutTitle:name}}},...o,
   ...(c.away?{animation:false}:{}),...(still.matches?{animation:false,series:[].concat(o.series||[]).map(s=>s.effect?{...s,effect:{...s.effect,show:false}}:s)}:{})},true);
  if(c.after)c.after(c.inst,t);
  if(c.away)c.inst.getZr().animation.pause();
  // a theme change rebuilds the chart: carry over what the reader had hidden or zoomed
  prev?.legend?.forEach(l=>Object.entries(l.selected||{}).forEach(([n,on])=>{if(!on)c.inst.dispatchAction({type:'legendUnSelect',name:n});}));
  prev?.dataZoom?.forEach((z,i)=>c.inst.dispatchAction({type:'dataZoom',dataZoomIndex:i,start:z.start,end:z.end}));
 }catch(e){if(c.inst){c.inst.dispose();c.inst=null;}fail(c.body,e);}
}
// render cards may return a cleanup function (timers, maps); it runs before the card is rendered again
function paint(r){
 const off=r.off;r.off=null;
 if(typeof off==='function')try{off();}catch(e){console.error(e);}
 r.el.innerHTML='';
 try{r.off=r.fn(r.el,T());}catch(e){fail(r.el,e);}
 r.el.querySelectorAll('.meter:not([role])').forEach(m=>{const i=m.firstElementChild;if(!i)return;m.setAttribute('role','meter');m.setAttribute('aria-label',r.title);m.setAttribute('aria-valuemin',0);m.setAttribute('aria-valuemax',100);m.setAttribute('aria-valuenow',parseFloat(i.style.width)||0);});
 r.el.querySelectorAll('svg[role=img]:not([aria-label])').forEach(x=>x.setAttribute('aria-label',r.title));
}
// after a redraw, give focus back to the control with the same data-key
function refocus(box,fn){
 const a=document.activeElement,key=box.contains(a)?a.dataset.key:undefined;
 fn();
 if(key!==undefined)[...box.querySelectorAll('[data-key]')].find(x=>x.dataset.key===key)?.focus({preventScroll:true});
}
const show=r=>{if(r.wait){r.wait=false;r.fn?paint(r):draw(r);}};
// lazy cards are built when they come near the viewport, and their effects pause when they leave it
let near;
function lazy(node,rec){
 if(!window.IntersectionObserver)return show(rec);
 near=near||new IntersectionObserver(list=>list.forEach(x=>{const r=x.target.rec;r.away=!x.isIntersecting;if(x.isIntersecting)show(r);const a=r.inst?.getZr().animation;if(a)x.isIntersecting?a.resume():a.pause();}),{rootMargin:'200px'});
 node.rec=rec;rec.wait=true;near.observe(node);
}
addEventListener('beforeprint',()=>[...charts,...customs].forEach(show));

const ICON={data:'M2 3h12v10H2zM2 7h12M7 7v6',max:'M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3',info:'M8 7v4M8 4.6v.1M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13',
 theme:'M8 2a6 6 0 1 0 6 6 4.5 4.5 0 0 1-6-6z',link:'M7 9l2-2M6.5 5l1-1a2.8 2.8 0 0 1 4 4l-1 1M9.500 11l-1 1a2.8 2.8 0 0 1-4-4l1-1'};
const icon=n=>`<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
const button=(html,label,fn)=>{const b=el('button',null,html);b.type='button';b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;return b;};
const store={get:()=>{try{return localStorage.getItem('db-theme')}catch(e){return null}},set:v=>{try{localStorage.setItem('db-theme',v)}catch(e){}}};
function toggleTheme(){const d=document.documentElement;d.dataset.theme=d.dataset.theme==='dark'?'light':'dark';store.set(d.dataset.theme);redraw();}

// Ctrl+K or "/" : jump to any page, card or chart type
let pal,loading;
function search(term=''){
 if(!window.CATALOG){
  loading=loading||new Promise(done=>{const sc=el('script');sc.src=ROOT+'assets/catalog.js';sc.onload=sc.onerror=done;document.head.append(sc);});
  // without the catalog the palette still finds pages
  loading.then(()=>{window.CATALOG=window.CATALOG||[];search(term);});return;}
 if(!pal){
  pal=el('dialog','pal','<input role="combobox" aria-expanded="true" aria-controls="pal-list" aria-label="Search dashboards and charts" placeholder="Search dashboards, cards, chart types"><ul id="pal-list" role="listbox" aria-label="Results"></ul>');pal.setAttribute('aria-label','Search');document.body.append(pal);
  const inp=pal.querySelector('input'),ul=pal.querySelector('ul');let at=0,links=[];
  const items=[...PAGES.map(p=>({t:p[1],s:p[2],k:(p[1]+' '+p[3]).toLowerCase(),u:href(p[0])})),
   ...CATALOG.map(c=>{const p=PAGES.find(p=>c.page===p[0]+'.html');return {t:c.title,s:p?p[1]:'',k:(c.title+' '+c.tags.join(' ')).toLowerCase(),u:ROOT+'dashboards/'+c.page+'#'+c.id};})];
  const pick=i=>{at=(i+links.length)%links.length||0;links.forEach((a,j)=>a.setAttribute('aria-selected',j===at));if(links[at]){inp.setAttribute('aria-activedescendant',links[at].id);links[at].scrollIntoView({block:'nearest'});}else inp.removeAttribute('aria-activedescendant');};
  pal.run=()=>{const q=inp.value.trim().toLowerCase().split(/\s+/);ul.innerHTML=items.filter(x=>q.every(w=>x.k.includes(w))).slice(0,40).map((x,i)=>`<li role="presentation"><a id="pal-${i}" role="option" href="${esc(x.u)}"><span>${esc(x.t)}</span><span class="muted small">${esc(x.s)}</span></a></li>`).join('')||'<li class="none" role="presentation">Nothing matches. Try a chart type such as funnel or map.</li>';links=[...ul.querySelectorAll('a')];links.forEach(a=>a.onclick=()=>pal.close());pick(0);};
  inp.oninput=pal.run;
  inp.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();pick(at+1);}else if(e.key==='ArrowUp'){e.preventDefault();pick(at-1);}else if(e.key==='Enter'&&links[at]){e.preventDefault();links[at].click();}};
  pal.onclick=e=>{if(e.target===pal)pal.close();};
 }
 const inp=pal.querySelector('input');inp.value=term;pal.run();if(!pal.open)pal.showModal();inp.focus();
}
addEventListener('keydown',e=>{
 const typing=/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName);
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search();}
 else if(e.key==='/'&&!typing){e.preventDefault();search();}
 // an open dialog takes Escape for itself
 else if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
  const full=document.querySelector('.card.max'),menu=document.querySelector('.menu[aria-expanded=true]');
  if(full)full.querySelector('[data-max]').click();else if(menu){menu.click();menu.focus();}}
});

function sidebar(current){
 // a one-page project has no gallery to go back to
 let html=PAGES.length>1?`<a class="brand" href="${ROOT}index.html">Dashboard library</a>`:'<span class="brand">Dashboard library</span>';
 new Set(PAGES.map(p=>p[2])).forEach(g=>{html+=`<h3>${esc(g)}</h3>`+PAGES.filter(p=>p[2]===g).map(([id,title])=>`<a href="${href(id)}"${id===current?' aria-current="page"':''}>${esc(title)}</a>`).join('');});
 const nav=el('nav','side',html);nav.setAttribute('aria-label','Dashboards');
 nav.querySelector('.brand').after(Object.assign(button('<span>Search</span><kbd>Ctrl K</kbd>','Search',()=>search()),{className:'find'}));
 document.body.prepend(nav);
 const cur=nav.querySelector('[aria-current]');if(cur)nav.scrollTop=cur.offsetTop-nav.clientHeight/2;
 return nav;
}

function init({id,title,sub,theme,sample=true}){
 document.documentElement.dataset.theme=store.get()||theme||'light';
 document.title=title+' · Dashboard library';
 document.body.classList.add('app');
 if(location.search.includes('preview'))document.body.classList.add('preview');
 const wrap=el('div','wrap');document.body.prepend(wrap);
 const nav=sidebar(id);
 const h=el('header','top',`<div><h1>${esc(title)}</h1><div class="muted small">${esc(sub)}${sample?' <span class="pill">Sample data</span>':''}</div></div>`);
 const bar=el('div','bar');h.append(bar);
 const setNav=open=>{nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);};
 const menu=button('Menu','Show dashboards',e=>{e.stopPropagation();const open=!nav.classList.contains('open');setNav(open);if(open)nav.querySelector('.find').focus();});menu.className='menu';setNav(false);
 addEventListener('click',e=>{if(!nav.contains(e.target))setNav(false);});
 const toggle=(label,cls)=>{const b=button(label,label,()=>b.setAttribute('aria-pressed',document.body.classList.toggle(cls)));b.setAttribute('aria-pressed','false');bar.append(b);};
 bar.append(menu);toggle('Design notes','notes');toggle('Spacing','guides');
 bar.append(button(icon('theme'),'Light or dark',toggleTheme));
 wrap.append(h,el('div','guide-note small','<b style="color:var(--danger)">Red stripes</b> = gap between cards (--gap 16px). <b style="color:var(--s3)">Green band</b> = card padding (--pad 20px). Grid: 12 columns.'));
 const filters=el('div','bar filters');wrap.append(filters);
 grid=el('main','grid');wrap.append(grid);
 // a link such as page.html#card scrolls there once the cards exist
 addEventListener('load',()=>{const c=location.hash&&document.getElementById(location.hash.slice(1));if(c)c.scrollIntoView({block:'center'});});
 addEventListener('hashchange',()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'}));
 document.fonts.ready.then(()=>charts.forEach(c=>c.inst&&c.inst.resize()));
 return {filters,grid};
}

// segmented control: range(filters,'Period',[['3 months',3],['12 months',12]],12,n=>...)
function range(box,label,options,value,onChange){
 const g=el('div','seg');g.setAttribute('role','group');g.setAttribute('aria-label',label);
 options.forEach(([text,v])=>{const b=button(esc(text),label+': '+text,()=>{g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));onChange(v);});b.setAttribute('aria-pressed',v===value);g.append(b);});
 box.append(el('span','muted small',esc(label)),g);
}

// full screen behaves as a modal dialog: everything outside the card is inert
function expand(c,title,on){
 c.classList.toggle('max',on);
 if(on){c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label',title);c.shut=[];
  for(let n=c;n!==document.body;n=n.parentElement)for(const x of n.parentElement.children)if(x!==n&&!x.inert&&x.tagName!=='DIALOG'){x.inert=true;c.shut.push(x);}}
 else{['role','aria-modal','aria-label'].forEach(a=>c.removeAttribute(a));(c.shut||[]).forEach(x=>x.inert=false);}
}

/* card({id,title,sub,w:columns of 12,h:body px,tags:[],use,avoid,design,lazy, option:(theme,inst)=>echartsOption | render:(el,theme)=>cleanup?, after, table:()=>({head,rows})}) */
function card(s){
 const c=el('section','card');c.id=s.id;c.style.setProperty('--w',s.w||6);
 const head=el('div','head',`<div><h2>${esc(s.title)}</h2>${s.sub?`<div class="muted small">${esc(s.sub)}</div>`:''}</div>`);
 const tools=el('div','tools');head.append(tools);
 const body=el('div','body');if(s.h)body.style.minHeight=s.h+'px';
 c.append(head,body);
 const why=el('div','why',[['Use',s.use],['Avoid',s.avoid],['Design',s.design]].filter(x=>x[1]).map(([k,v])=>`<div><b>${k}</b> ${esc(v)}</div>`).join(''));
 if(s.tags){const tags=el('div','tags');s.tags.forEach(x=>tags.append(button(esc(x),'Find more: '+x,()=>search(x))));why.append(tags);}
 c.append(why);
 const tool=(name,label,fn)=>{const b=button(icon(name),label,fn);tools.append(b);return b;};
 grid.append(c);
 let rec,r;
 if(s.option){
  const host=el('div');host.style.cssText='position:absolute;inset:0';host.setAttribute('role','img');host.setAttribute('aria-label',s.title+' chart');body.append(host);
  rec={el:host,body,title:s.title,option:s.option,after:s.after};charts.push(rec);
  new ResizeObserver(()=>{const i=rec.inst;if(i&&(i.getWidth()!==host.clientWidth||i.getHeight()!==host.clientHeight))i.resize();}).observe(host);
 }else if(s.render){
  r={el:body,title:s.title,fn:s.render};customs.push(r);
 }
 if(rec||s.table)tool('data','Show data table',()=>table(body,rec,s));
 tool('info','Design notes',e=>e.currentTarget.setAttribute('aria-pressed',c.classList.toggle('open')));
 tool('link','Copy link to this card',e=>{const b=e.currentTarget,u=location.href.split(/[?#]/)[0]+'#'+s.id;
  const say=ok=>{const msg=ok?'Link copied':'Copy failed. Link: '+u;b.title=msg;b.setAttribute('aria-label',msg);if(ok)b.setAttribute('aria-pressed','true');else b.innerHTML='<b aria-hidden="true">!</b>';
   setTimeout(()=>{b.removeAttribute('aria-pressed');b.innerHTML=icon('link');b.title='Copy link to this card';b.setAttribute('aria-label',b.title);},ok?1200:4000);};
  navigator.clipboard?navigator.clipboard.writeText(u).then(()=>say(true),()=>say(false)):say(false);});
 const mx=tool('max','Expand',()=>{const on=!c.classList.contains('max');expand(c,s.title,on);mx.setAttribute('aria-pressed',on);if(on&&(rec||r))show(rec||r);dispatchEvent(new Event('resize'));mx.focus();});
 mx.dataset.max='';
 const item=rec||r;
 if(item)s.lazy?lazy(c,item):rec?draw(rec):paint(r);
 return {root:c,body,get chart(){return rec&&rec.inst},redraw:()=>{if(item&&!item.wait)refocus(body,()=>rec?draw(rec,true):paint(r));}};
}
function redraw(){charts.forEach(c=>{if(!c.wait)draw(c);});customs.forEach(r=>{if(!r.wait)refocus(r.el,()=>paint(r));});}

// default rows for a chart, read back from its option; raw values, formatted only for display
function rowsOf(o){
 const rows=[],cols=[];
 const add=(s,n,v)=>{Object.keys(v).forEach(k=>cols.includes(k)||cols.push(k));rows.push([s,n,v]);};
 const blank=v=>v==null||v===''||v==='-'||Number.isNaN(v);
 const many=val=>Object.fromEntries(val.map((v,i)=>['Value '+(i+1),v]));
 const axis=(d,s)=>(o[d+'Axis']||[])[s[d+'AxisIndex']||0]||{};
 const cats=a=>a.data&&a.data.map(x=>x&&typeof x==='object'?x.value:x);
 const at=(list,v)=>typeof v==='number'&&list?list[v]??v:v;
 let dataset=false;
 (o.series||[]).forEach(s=>{
  // offsets, bands and hit areas are drawing aids, not data
  if(s.helper||s.silent||s.itemStyle?.color==='transparent'||(s.type==='line'&&s.lineStyle?.width===0))return;
  if(!s.data?.length&&!s.links?.length){dataset=true;return;}
  const name=s.name&&!/^series/.test(s.name)?s.name:'',sys=s.coordinateSystem;
  const cart=(!sys||sys==='cartesian2d')&&/^(line|bar|pictorialBar|scatter|effectScatter|heatmap|custom|candlestick|boxplot)$/.test(s.type);
  const X=cart?cats(axis('x',s)):null,Y=cart?cats(axis('y',s)):null;
  const named=(keys,val)=>Object.fromEntries(val.map((v,i)=>[keys[i]??'Value '+(i+1),v]));
  const walk=(d,i,prefix)=>{
   const obj=d&&typeof d==='object'&&!Array.isArray(d),val=obj?d.value:d;let n=obj&&d.name,v={};
   if(Array.isArray(val)){
    if(val.every(blank))v={};
    else if(s.type==='candlestick')v=named(['Open','Close','Low','High'],val.slice(-4));
    else if(s.type==='boxplot')v=named(['Min','Q1','Median','Q3','Max'],val.slice(-5));
    else if(s.type==='radar')v=named(((o.radar||[])[s.radarIndex||0]?.indicator||[]).map(x=>x.name??x.text),val);
    else if(s.type==='parallel')v=named([...(o.parallelAxis||[])].sort((a,b)=>a.dim-b.dim).map(x=>x.name),val);
    else if(sys==='geo')v=named(['Longitude','Latitude','Value'],val);
    else if(sys==='calendar'){n=n||val[0];v={Value:val[1]};}
    else if(cart&&s.type==='heatmap'){n=n||at(Y,val[1])+' · '+at(X,val[0]);v={Value:val[2]};}
    else if(X){n=n||at(X,val[0]);v=val.length>2?many(val.slice(1)):{Value:val[1]};}
    else if(Y){n=n||at(Y,val[1]);v={Value:val[0]};}
    else if(cart&&s.type!=='custom')v=named([axis('x',s).name||'X',axis('y',s).name||'Y'],val);
    else v=many(val);
   }else if(!blank(val))v={Value:val};
   n=prefix+(n||(X||Y)?.[i]||(d&&d.coords?d.coords.join(' → '):i+1));
   if(Object.keys(v).length||(obj&&d.name&&s.type==='tree'))add(name,n,v);
   if(d&&d.children)d.children.forEach((k,j)=>walk(k,j,obj&&d.name===''?prefix:n+' › '));};
  (s.links?.length?s.links.map(l=>({name:l.source+' → '+l.target,value:l.value??1})):s.data).forEach((d,i)=>walk(d,i,''));
 });
 const src=dataset&&[].concat(o.dataset||[])[0]?.source;
 if(Array.isArray(src)&&src.length){
  const lists=Array.isArray(src[0]),dims=[].concat(o.dataset)[0].dimensions?.map(x=>x?.name??x);
  const header=lists&&src[0].every(x=>typeof x==='string'),keys=dims||(header?src[0]:lists?src[0].map((_,i)=>'Value '+i):Object.keys(src[0]));
  src.slice(header?1:0).forEach(d=>{const v=lists?d:keys.map(k=>d[k]);add('',v[0],Object.fromEntries(v.slice(1).map((x,i)=>[keys[i+1]??'Value '+(i+1),x])));});
 }
 return {head:['Series','Item',...cols],rows:rows.map(([s,n,v])=>[s,n,...cols.map(k=>v[k])])};
}
// accessible table twin, generated from whatever the chart was given unless the card supplies table()
function table(body,rec,s){
 const old=body.querySelector(':scope>.overlay');if(old){old.remove();return;}
 let head,rows;
 try{
  if(!s.table){show(rec);if(!rec.inst)return;}
  ({head,rows}=s.table?s.table():rowsOf(rec.inst.getOption()));
 }catch(e){fail(body,e);return;}
 const num=head.map((_,i)=>rows.some(r=>typeof r[i]==='number')&&rows.every(r=>r[i]==null||r[i]===''||typeof r[i]==='number'));
 const cls=i=>num[i]?' class="n"':'',text=v=>esc(typeof v==='number'?fmt(v):v);
 const view=el('div','overlay',`<div class="bar"></div><table><thead><tr>${head.map((h,i)=>`<th${cls(i)}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((v,i)=>`<td${cls(i)}>${text(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
 view.firstChild.append(button('Download CSV','Download CSV',()=>{
  // text that a spreadsheet would run as a formula is quoted out; plain numbers, negative ones too, stay numbers
  const cell=x=>{let v=String(x??'');if(typeof x!=='number'&&/^[=+@\t\r-]/.test(v)&&!/^-\d+(\.\d+)?$/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
  const csv='\uFEFF'+[head,...rows].map(r=>r.map(cell).join(',')).join('\n');
  const a=el('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=s.id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}));
 body.append(view);
}

// KPI tile with optional delta and sparkline
function kpi(box,{value,delta,good=true,note,spark,progress},t){
 box.classList.add('kpi');
 const d=delta==null||!Number.isFinite(+delta)?null:Math.round(delta*100)/100,p=Math.max(0,Math.min(100,+progress||0));
 box.innerHTML=`<div class="v">${esc(value)}</div>`+(d!=null?`<div class="small ${!d?'muted':(d>0)===good?'up':'down'}">${d>0?'▲ ':d<0?'▼ ':''}${fmt(Math.abs(d))}% <span class="muted">${esc(note||'vs last month')}</span></div>`:'')+(progress!=null?`<div class="meter" role="meter" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" style="margin-top:8px"><i style="width:${p}%"></i></div>`:'')+(spark?sparkline(spark,t.s[0]):'');
}
function sparkline(values,color,w=200,h=36){
 const v=Array.from(values||[]).filter(Number.isFinite);if(v.length<2)return '';
 // reduce, not Math.min(...v): long series overflow the argument list
 const lo=v.reduce((a,b)=>b<a?b:a),hi=v.reduce((a,b)=>b>a?b:a),p=v.map((y,i)=>[i*(w-8)/(v.length-1)+4,h-4-(y-lo)/(hi-lo||1)*(h-8)]);
 return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" role="img" aria-label="Trend from ${fmt(v[0])} to ${fmt(v.at(-1))}, low ${fmt(lo)}, high ${fmt(hi)}"><polyline fill="none" stroke="${esc(color)}" stroke-width="2" vector-effect="non-scaling-stroke" points="${p.join(' ')}"/><circle cx="${p.at(-1)[0]}" cy="${p.at(-1)[1]}" r="3" fill="${esc(color)}"/></svg>`;
}
// a row of KPI tiles inside one card: items are [label, {value,delta,good,note,spark,progress}]
function tiles(box,items,t){
 const row=el('div','bar');row.style.cssText='gap:var(--sp5);align-items:stretch';box.append(row);
 items.forEach(([label,o])=>{const c=el('div');c.style.cssText='flex:1;min-width:170px';const v=el('div');c.append(el('div','muted small',esc(label)),v);row.append(c);kpi(v,o,t);v.querySelector('.meter')?.setAttribute('aria-label',label);});
}
return {PAGES,href,esc,init,card,range,search,toggleTheme,store,kpi,tiles,sparkline,rnd,int,gauss,series,fmt,months,el,T,redraw};
})();
