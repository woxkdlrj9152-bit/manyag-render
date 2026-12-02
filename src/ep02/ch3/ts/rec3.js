const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const [a,b,fps,dir]=[+process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]];fs.mkdirSync(dir,{recursive:true});
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('E:',e.message));
await p.route('http://local/**',r=>{let u=decodeURIComponent(new URL(r.request().url()).pathname);const f=u.startsWith('/assets/')?path.join('/home/user',u):path.join(__dirname,u);if(!fs.existsSync(f))return r.fulfill({status:404});r.fulfill({status:200,body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});});
await p.goto('http://local/index3.html');await p.waitForFunction(()=>window.renderFrame&&window.GLB_READY,null,{timeout:400000,polling:500});
for(let f=a;f<b;f++){const fn=`${dir}/${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(fn))continue;const d=await p.evaluate(t=>{renderFrame(t);return document.getElementById('ts').toDataURL('image/jpeg',0.9)},f/fps);fs.writeFileSync(fn+'.tmp',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(fn+'.tmp',fn);}
await br.close();})();
