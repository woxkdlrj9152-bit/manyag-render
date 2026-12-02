const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await br.newPage({viewport:{width:900,height:900}});p.on('pageerror',e=>console.log('E',e.message));p.on('console',m=>console.log(m.text()));
await p.route('http://local/**',r=>{let u=decodeURIComponent(new URL(r.request().url()).pathname);const f=u.startsWith('/assets/')?path.join('/home/user',u):path.join(__dirname,u);if(!fs.existsSync(f))return r.fulfill({status:404});r.fulfill({status:200,body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});});
await p.goto('http://local/facetest.html');await p.waitForFunction(()=>window.DONE,null,{timeout:90000});
const J=JSON.parse(process.argv[2]);let i=0;for(const j of J){const d=await p.evaluate(a=>SHOT(...a),j);fs.writeFileSync('/tmp/f_'+(i++)+'.jpg',Buffer.from(d.split(',')[1],'base64'));}
await br.close();})();
