const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const L=process.argv.slice(2).map(Number);const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('E:',e.message));
await p.route('http://local/**',r=>{let u=decodeURIComponent(new URL(r.request().url()).pathname);const f=u.startsWith('/assets/')?path.join('/home/user',u):path.join(__dirname,u);if(!fs.existsSync(f))return r.fulfill({status:404});r.fulfill({status:200,body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':'text/html'});});
await p.goto('http://local/index3.html');await p.waitForFunction(()=>window._dbg,{timeout:60000});
for(const t of L)console.log(JSON.stringify(await p.evaluate(t=>_dbg(t),t)));
const bb=await p.evaluate(()=>{const g=window._ABD;if(!g)return 0;const c=g.parent;const b=new (window.THREE_BOX||Object)();return 0});
await br.close();})();
