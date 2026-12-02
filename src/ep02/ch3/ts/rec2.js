const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [a,b,fps,dir]=[+process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]];fs.mkdirSync(dir,{recursive:true});
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('E:',e.message));
await p.goto('file://'+__dirname+'/'+(process.env.PAGE||'index.html'),{timeout:120000});await p.waitForFunction(()=>window.renderFrame,{timeout:120000});
for(let f=a;f<b;f++){const fn=`${dir}/${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(fn))continue;const d=await p.evaluate(t=>{renderFrame(t);return document.getElementById('ts').toDataURL('image/jpeg',0.9)},f/fps);fs.writeFileSync(fn+'.tmp',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(fn+'.tmp',fn);}
await br.close();})();
