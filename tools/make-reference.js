// Writes what an agent reads to pick and copy a dashboard: llms.txt, reference/<page>.md and reference/index.json.
// Called by build-index.js. Edit the wording here and the per-page notes in guide.json, not the output.
const fs=require('fs'),path=require('path');
module.exports=(root,pages,specs,cat,terms)=>{
 const g=JSON.parse(fs.readFileSync(path.join(__dirname,'guide.json'),'utf8'));
 const missing=pages.filter(p=>!g.pages[p[0]]).map(p=>p[0]);
 if(missing.length)throw new Error('add these pages to tools/guide.json: '+missing.join(', '));
 const out=(f,s)=>{fs.mkdirSync(path.dirname(path.join(root,f)),{recursive:true});fs.writeFileSync(path.join(root,f),s);};
 const cell=s=>String(s).replace(/\|/g,'\\|');
 const list=pages.map(([id,title,group,summary])=>({id,title,group,summary,...g.pages[id],
  live:`${g.site}/dashboards/${id}.html`,sourceCode:`${g.source}/dashboards/${id}.html`,preview:`${g.site}/assets/previews/${id}.png`,
  reference:`${g.site}/reference/${id}.md`,cards:specs[id+'.html']||[]}));

 for(const p of list){
  out(`reference/${p.id}.md`,[`# ${p.title} (${p.id})`,'',p.summary+'.','',
   `- Fits: ${p.fits}`,`- Answers: ${p.questions}`,`- Data it needs: ${p.data}`,
   `- Live page: ${p.live}`,`- Source code (fetch raw, the layout is built by its script): ${p.sourceCode}`,`- Screenshot: ${p.preview}`,'',
   '## Layout','',
   'Cards in reading order. Width is out of 12 grid columns; height is the minimum body height in px.','',
   '| # | Card | Width | Height | Built as | Techniques |','|---|---|---|---|---|---|',
   ...p.cards.map((c,i)=>`| ${i+1} | ${cell(c.title)} (\`${c.id}\`) | ${c.width} | ${c.height||'auto'} | ${c.kind==='chart'?'ECharts `option`':'custom `render`'} | ${cell(c.tags.join(', '))} |`),
   '','## Cards','',
   ...p.cards.flatMap(c=>[`### ${c.title}`,'',...[['Shows',c.sub],['Use',c.use],['Avoid',c.avoid],['Design',c.design]].filter(x=>x[1]).map(([k,v])=>`- ${k}: ${v}`),`- Link: ${p.live}#${c.id}`,''])
  ].join('\n'));
 }

 const short=f=>f.replace('.html','');
 out('llms.txt',[`# Dashboard library`,'',
  '> Working dashboard pages for agents and developers to copy from. Plain HTML, ECharts and Leaflet, no build step. All numbers on the pages are sample data.','',
  '## How to use this from another project','',
  "1. Understand the user's project first: its subject, who reads the dashboard, the decisions they make, and the data that actually exists (tables, columns, how often it updates). Read their code and data; do not guess.",
  '2. Choose one primary page from the table below by matching the questions and the data, not just the subject name.',
  "3. Read that page's blueprint (`reference/<id>.md`) for the layout, card widths and the reason for each card.",
  '4. Borrow single cards from other pages through the technique index. Drop every card the data cannot fill.',
  `5. Check chart choice and layout against ${g.site}/reference/11-design.md.`,
  `6. Copy the code by following "Build a dashboard" in ${g.source}/AGENTS.md. Clone https://github.com/Nandan-k-s-27/dashboard-library or fetch raw files; fetching a live HTML page as text loses its scripts.`,
  '7. Tell the user which page and cards you chose, why, and which data is missing. Never ship the sample numbers as their data.','',
  'If no page fits well, start from the closest layout and pick charts with the chooser on page 11.','',
  '## Pages','',
  '| id | Page | Fits | Questions it answers | Data it needs |','|---|---|---|---|---|',
  ...list.map(p=>`| [${p.id}](${p.reference}) | ${p.title} | ${cell(p.fits)} | ${cell(p.questions)} | ${cell(p.data)} |`),
  '','## Technique index','',
  'Each entry is `page#card`. Open the blueprint of that page, then find the card id in its source.','',
  ...terms.map(t=>{const c=cat.filter(c=>c.tags.includes(t)).slice(0,4);return c.length?`- ${t}: ${c.map(c=>short(c.page)+'#'+c.id).join(', ')}`:'';}).filter(Boolean),
  '','## Machine-readable','',
  `- [Everything as JSON](${g.site}/reference/index.json): pages, notes and every card`,
  `- [Instructions for agents](${g.site}/AGENTS.md)`,''
 ].join('\n'));
 out('reference/index.json',JSON.stringify({site:g.site,sourceBase:g.source,howToUse:g.site+'/llms.txt',pages:list},null,1)+'\n');
};
