const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const L=process.argv.slice(2).map(Number);const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('E:',e.message));
await p.goto('file://'+__dirname+'/index.html');await p.waitForFunction(()=>window.renderFrame,{timeout:120000});
for(const t of L){const d=await p.evaluate(t=>{renderFrame(t);return document.getElementById('ts').toDataURL('image/jpeg',0.8)},t);fs.writeFileSync('/tmp/t_'+t+'.jpg',Buffer.from(d.split(',')[1],'base64'));}
await br.close();})();
