// Regenerates the gallery thumbnails in assets/previews/ with a locally installed Chrome or Edge.
// usage: node tools/make-previews.js   (set CHROME=path/to/browser if it is not found)
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),{pathToFileURL}=require('url');
const root=path.join(__dirname,'..'),out=path.join(root,'assets/previews'),os=require('os');
const bin=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&fs.existsSync(p));
if(!bin)throw new Error('Chrome not found. Set the CHROME environment variable.');
fs.mkdirSync(out,{recursive:true});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'previews-'));
try{
 for(const f of fs.readdirSync(path.join(root,'dashboards')).filter(f=>f.endsWith('.html'))){
  execFileSync(bin,['--headless','--disable-gpu','--hide-scrollbars','--user-data-dir='+profile,'--virtual-time-budget=6000','--window-size=1200,750','--force-device-scale-factor=0.5',
   '--screenshot='+path.join(out,f.replace('.html','.png')),pathToFileURL(path.join(root,'dashboards',f)).href+'?preview'],{stdio:'ignore',timeout:60000});
  console.log(f);
 }
}finally{
 // Chrome can hold profile files for a moment after it exits
 fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:200});
}
