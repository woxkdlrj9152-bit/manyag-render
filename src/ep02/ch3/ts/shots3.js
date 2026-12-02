const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const L=process.argv.slice(2).map(Number);const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('E:',e.message));
await p.route('http://local/**',r=>{let u=decodeURIComponent(new URL(r.request().url()).pathname);const f=u.startsWith('/assets/')?path.join('/home/user',u):path.join(__dirname,u);if(!fs.existsSync(f))return r.fulfill({status:404});r.fulfill({status:200,body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});});
await p.goto('http://local/index3.html');await p.waitForFunction(()=>window.renderFrame&&window.GLB_READY,{timeout:110000});
for(const t of L){const d=await p.evaluate(t=>{renderFrame(t);return document.getElementById('ts').toDataURL('image/jpeg',0.85)},t);fs.writeFileSync('/tmp/g_'+t+'.jpg',Buffer.from(d.split(',')[1],'base64'));}
await br.close();})();
