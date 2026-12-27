// Regenerates assets/catalog.js from the cards in dashboards/, and reports vocabulary terms nobody demonstrates.
// usage: node tools/build-index.js
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const vocab=JSON.parse(fs.readFileSync(path.join(__dirname,'vocabulary.json'),'utf8'));
const cat=[];
for(const f of fs.readdirSync(path.join(root,'dashboards')).filter(f=>f.endsWith('.html')).sort()){
 const s=fs.readFileSync(path.join(root,'dashboards',f),'utf8');
 // every card declares id + title before its tags; helper-built cards pass them as string arguments
 const re=/(?:id:'([\w-]+)',title:'([^']+)'|(?:M|html|gauge|stream)\('([\w-]+)','([^']+)')[^\n]*?(?:(?:\n[^\n]*?)??)/g;
 const marks=[...s.matchAll(/(?:id:'([\w-]+)',title:'((?:[^'\\]|\\.)+)'|(?:\bM|\bhtml|\bgauge|\bstream)\('([\w-]+)','((?:[^'\\]|\\.)+)')/g)];
 marks.forEach((m,i)=>{const chunk=s.slice(m.index,marks[i+1]?marks[i+1].index:s.length);
  // only the card's own tag list counts, never other text that happens to name a chart
  const list=(chunk.match(/tags:\[([^\]]*)\]/)||chunk.match(/,(\['[A-Z3][^\]]*'\])/)||[,''])[1];
  const tags=vocab.flatMap(g=>g.terms).filter(t=>list.includes(`'${t}'`));
  cat.push({page:f,id:m[1]||m[3],title:m[2]||m[4],tags});});
}
// cards produced by the stream() helper share one tag list, declared inside the helper
const stream=cat.filter(c=>c.page.startsWith('09')&&['rps','latency'].includes(c.id));
// the three metric tiles on page 01 are built in a loop
cat.push({page:'01-executive.html',id:'orders',title:'Orders',tags:['Metric Cards','Delta Indicators','Sparkline','Card-Based Layout']});
stream.forEach(c=>c.tags=['Line Chart','Real-Time Monitoring','Threshold Lines','Time-Series Analysis']);
fs.writeFileSync(path.join(root,'assets/catalog.js'),'window.VOCAB='+JSON.stringify(vocab)+';\nwindow.CATALOG='+JSON.stringify(cat)+';\n');
const have=new Set(cat.flatMap(c=>c.tags)),all=vocab.flatMap(g=>g.terms),missing=all.filter(t=>!have.has(t));
console.log(`${cat.length} cards, ${all.length-missing.length}/${all.length} terms covered`);
if(missing.length){console.log('missing: '+missing.join(', '));process.exitCode=1;}
