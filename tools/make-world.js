// Builds assets/world.js (GeoJSON of countries) from the world-atlas package.
// usage: node tools/make-world.js <path-to-node_modules>
const fs=require('fs'),path=require('path');
const nm=path.resolve(process.argv[2]||'node_modules');
const tj=require(path.join(nm,'topojson-client'));
const topo=require(path.join(nm,'world-atlas/countries-110m.json'));
const geo=tj.feature(topo,topo.objects.countries);
geo.features=geo.features.filter(f=>f.properties.name!=='Antarctica');
// unwrap rings that cross the antimeridian so flat maps do not draw streaks
const unwrap=r=>{if(Math.max(...r.map(p=>p[0]))-Math.min(...r.map(p=>p[0]))>180)r.forEach(p=>{if(p[0]<0)p[0]+=360});};
geo.features.forEach(f=>{const g=f.geometry;(g.type==='Polygon'?[g.coordinates]:g.coordinates).forEach(poly=>poly.forEach(unwrap));});
// 3 decimals is about 100 m, finer than this 1:110m data and less than half the file size
const round=a=>Array.isArray(a)?a.map(round):+a.toFixed(3);
geo.features.forEach(f=>{f.geometry.coordinates=round(f.geometry.coordinates);});
fs.writeFileSync(path.join(__dirname,'../assets/world.js'),'window.WORLD='+JSON.stringify(geo)+';');
