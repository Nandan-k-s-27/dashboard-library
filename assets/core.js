/* Shared engine: page chrome, cards, theming, table view. All data on these pages is sample data. */
const DB=(()=>{
const PAGES=[['01-executive','Executive overview'],['02-sales','Sales performance'],['03-markets','Markets & forecasting'],['04-customer','Customer journey'],['05-statistics','Statistics lab'],['06-hierarchy','Hierarchy & networks'],['07-geo','World geo intelligence'],['08-logistics','Logistics & terrain'],['09-operations','Real-time operations'],['10-datagrid','Data grid workbench'],['11-design','Design system'],['12-finance','Finance & cash flow'],['13-marketing','Marketing performance'],['14-product','Product & SaaS metrics'],['15-people','People & HR'],['16-support','Customer support'],['17-inventory','Inventory & supply chain'],['18-projects','Project portfolio'],['19-reliability','Service reliability']];
const charts=[],customs=[];let grid;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim();
const T=()=>{const o={};['page','surface','ink','ink2','grid','axis','border','good','warn','serious','crit','mid','wash'].forEach(k=>o[k]=css(k));
 o.s=[1,2,3,4,5,6,7,8].map(i=>css('s'+i));o.q=[1,2,3,4,5,6,7].map(i=>css('q'+i));o.dark=document.documentElement.dataset.theme==='dark';return o;};

// deterministic random so every reload shows the same story
let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(seed/2147483647)*(b-a);};
const int=(a,b)=>Math.round(rnd(a,b));
const gauss=(m=0,s=1)=>m+s*Math.sqrt(-2*Math.log(rnd(1e-6,1)))*Math.cos(6.28318*rnd());
const series=(n,start,drift,noise)=>{let v=start;return Array.from({length:n},()=>+(v+=drift+gauss(0,noise)).toFixed(1));};
const fmt=v=>Math.abs(v)>=1e6?(v/1e6).toFixed(1)+'M':Math.abs(v)>=1e4?(v/1e3).toFixed(1)+'K':(+v).toLocaleString('en-US',{maximumFractionDigits:2});
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};

// recessive chrome shared by every ECharts chart; each card only states what differs
function base(t){
 const ax={axisLine:{lineStyle:{color:t.axis}},axisTick:{show:false},axisLabel:{color:t.ink2},splitLine:{lineStyle:{color:t.grid}},nameTextStyle:{color:t.ink2}};
 return {color:t.s,backgroundColor:'transparent',textStyle:{fontFamily:'system-ui,Segoe UI,sans-serif',color:t.ink2},
  categoryAxis:{...ax,splitLine:{show:false}},valueAxis:{...ax,axisLine:{show:false}},logAxis:ax,timeAxis:ax,
  legend:{textStyle:{color:t.ink2},icon:'roundRect',itemWidth:10,itemHeight:10},
  tooltip:{backgroundColor:t.surface,borderColor:t.border,textStyle:{color:t.ink}},
  line:{lineStyle:{width:2},symbolSize:8},
  bar:{barMaxWidth:24}};
}
function draw(c){
 if(c.inst)c.inst.dispose();
 const t=T();echarts.registerTheme('db',base(t));
 c.inst=echarts.init(c.el,'db');
 const o=c.option(t,c.inst);
 if(o.legend&&o.legend.bottom===undefined)o.legend={top:0,...o.legend};
 c.inst.setOption({tooltip:{confine:true},grid:{left:8,right:16,top:o.legend?36:16,bottom:8,containLabel:true},...o});
 if(c.after)c.after(c.inst,t);
}

function init({id,title,sub,theme}){
 const saved=localStorage.getItem('db-theme');
 document.documentElement.dataset.theme=saved||theme||'light';
 document.title=title+' · Dashboard library';
 const i=PAGES.findIndex(p=>p[0]===id);
 const wrap=el('div','wrap');document.body.prepend(wrap);
 const h=el('header',null,`<div><a href="../index.html">← Gallery</a><h1>${String(i+1).padStart(2,'0')} · ${title}</h1><div class="muted">${sub} <span class="pill">sample data</span></div></div>`);
 const bar=el('div','bar');h.append(bar);
 const toggle=(label,cls)=>{const b=el('button',null,label);b.setAttribute('aria-pressed','false');b.onclick=()=>b.setAttribute('aria-pressed',document.body.classList.toggle(cls));bar.append(b);};
 toggle('All design notes','notes');toggle('Spacing guides','guides');
 const th=el('button',null,'Light / Dark');th.onclick=()=>{const d=document.documentElement;d.dataset.theme=d.dataset.theme==='dark'?'light':'dark';localStorage.setItem('db-theme',d.dataset.theme);redraw();};bar.append(th);
 [[i-1,'‹ Prev'],[i+1,'Next ›']].forEach(([j,l])=>{if(PAGES[j]){const a=el('button',null,l);a.onclick=()=>location.href=PAGES[j][0]+'.html';bar.append(a);}});
 wrap.append(h,el('div','guide-note small','<b style="color:var(--crit)">Red stripes</b> = gap between cards (--gap 16px). <b style="color:var(--s3)">Green band</b> = card padding (--pad 16px). Grid: 12 columns.'));
 const filters=el('div','bar filters');wrap.append(filters);
 grid=el('main','grid');wrap.append(grid);
 addEventListener('resize',()=>charts.forEach(c=>c.inst&&c.inst.resize()));
 return {filters,grid};
}

/* card({id,title,sub,w:columns of 12,h:body px,tags:[],use,avoid,design, option:(theme,inst)=>echartsOption | render:(el,theme)=>void, after}) */
function card(s){
 const c=el('section','card');c.id=s.id;c.style.setProperty('--w',s.w||6);if(s.rows)c.style.setProperty('--rows',s.rows);
 const head=el('div','head',`<div><h2>${s.title}</h2>${s.sub?`<div class="muted small">${s.sub}</div>`:''}</div>`);
 const tools=el('div','tools');head.append(tools);
 const body=el('div','body');if(s.h)body.style.minHeight=s.h+'px';
 c.append(head,body);
 if(s.tags)c.append(el('div','tags',s.tags.map(x=>`<span class="tag">${x}</span>`).join('')));
 const why=el('div','why',[['Use',s.use],['Avoid',s.avoid],['Design',s.design]].filter(x=>x[1]).map(([k,v])=>`<div><b>${k}</b> ${v}</div>`).join(''));
 c.append(why);
 const btn=(l,title,fn)=>{const b=el('button',null,l);b.title=title;b.onclick=fn;tools.append(b);return b;};
 (s.grid||grid).append(c);
 let rec;
 if(s.option){
  const host=el('div');host.style.cssText='position:absolute;inset:0';body.append(host);
  rec={el:host,option:s.option,after:s.after};charts.push(rec);
  btn('Data','Table view',()=>table(body,rec));
 }else if(s.render){
  const r={el:body,fn:s.render};customs.push(r);
 }
 btn('?','When to use this',()=>c.classList.toggle('open'));
 if(rec)draw(rec);else if(s.render)s.render(body,T());
 return {root:c,body,get chart(){return rec&&rec.inst},redraw:()=>rec?draw(rec):(body.innerHTML='',s.render(body,T()))};
}
function redraw(){charts.forEach(draw);customs.forEach(r=>{r.el.innerHTML='';r.fn(r.el,T());});}

// accessible table twin, generated from whatever the chart was given
function table(body,rec){
 const old=body.querySelector('.overlay');if(old){old.remove();return;}
 const o=rec.inst.getOption(),cats=(o.xAxis&&o.xAxis[0]&&o.xAxis[0].data)||(o.yAxis&&o.yAxis[0]&&o.yAxis[0].data);
 const show=v=>v==null?'':Array.isArray(v)?v.map(show).join(', '):typeof v==='object'?show(v.value):typeof v==='number'?fmt(v):v;
 let rows='';
 (o.series||[]).forEach(s=>{
  const walk=(d,i,prefix)=>{const name=prefix+((d&&d.name)||(cats&&cats[i])||i+1);
   const val=d&&typeof d==='object'&&!Array.isArray(d)?d.value:d;
   if(val!=null)rows+=`<tr><td>${s.name&&!/^series/.test(s.name)?s.name:''}</td><td>${name}</td><td class="n">${show(val)}</td></tr>`;
   if(d&&d.children)d.children.forEach((k,j)=>walk(k,j,name+' › '));};
  (s.links&&s.links.length?s.links.map(l=>({name:l.source+' → '+l.target,value:l.value??1})):s.data||[]).forEach((d,i)=>walk(d,i,''));
 });
 body.append(el('div','overlay',`<table><thead><tr><th>Series</th><th>Item</th><th class="n">Value</th></tr></thead><tbody>${rows}</tbody></table>`));
}

// KPI tile with optional delta and sparkline
function kpi(box,{value,delta,good=true,note,spark,progress},t){
 box.classList.add('kpi');
 box.innerHTML=`<div class="v">${value}</div>`+(delta!=null?`<div class="small ${(delta>=0)===good?'up':'down'}">${delta>=0?'▲':'▼'} ${Math.abs(delta)}% <span class="muted">${note||'vs last month'}</span></div>`:'')+(progress!=null?`<div class="meter" style="margin-top:8px"><i style="width:${progress}%"></i></div>`:'')+(spark?sparkline(spark,t.s[0]):'');
}
function sparkline(v,color,w=200,h=36){
 const lo=Math.min(...v),hi=Math.max(...v),p=v.map((y,i)=>[i*(w-8)/(v.length-1)+4,h-4-(y-lo)/(hi-lo||1)*(h-8)]);
 return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" role="img" aria-label="trend"><polyline fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" points="${p.join(' ')}"/><circle cx="${p.at(-1)[0]}" cy="${p.at(-1)[1]}" r="3" fill="${color}"/></svg>`;
}
// a row of KPI tiles inside one card: items are [label, {value,delta,good,note,spark,progress}]
function tiles(box,items,t){
 const row=el('div','bar');row.style.cssText='gap:var(--sp5);align-items:stretch';box.append(row);
 items.forEach(([label,o])=>{const c=el('div');c.style.cssText='flex:1;min-width:170px';const v=el('div');c.append(el('div','muted small',label),v);row.append(c);kpi(v,o,t);});
}
return {PAGES,init,card,kpi,tiles,sparkline,rnd,int,gauss,series,fmt,months,el,T,redraw};
})();
