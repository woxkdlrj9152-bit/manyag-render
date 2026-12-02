// 지정한 시각의 장면만 몇 장 그려서 점검 (로컬·Actions 공용)
// 사용: ROOT=<자료루트> PAGE=index4.html node tools/stills.js <장면폴더> <출력폴더> t1 t2 ...
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const [tsDir,out,...ts]=process.argv.slice(2);const ROOT=process.env.ROOT||'/tmp/w';const PAGE=process.env.PAGE||'index3.html';
const GLMODE=process.env.GLMODE||'vulkan';
const ARGS={swiftshader:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
 vulkan:['--use-gl=angle','--use-angle=vulkan','--enable-features=Vulkan','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']};
const type=f=>f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream';
(async()=>{fs.mkdirSync(out,{recursive:true});const br=await chromium.launch({args:ARGS[GLMODE]});
 const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('E:',e.message));p.on('console',m=>{if(m.type()==='error'||/^DBG/.test(m.text()))console.log('C:',m.text())});
 await p.route('http://local/**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);const f=u.startsWith('/assets/')?path.join(ROOT,u):path.join(tsDir,u);
  if(!fs.existsSync(f))return r.fulfill({status:404});r.fulfill({status:200,body:fs.readFileSync(f),contentType:type(f)});});
 await p.goto('http://local/'+PAGE);await p.waitForFunction(()=>window.renderFrame&&(window.GLB_READY||!window.FBXLoader),null,{timeout:300000,polling:500});
 for(const t of ts){const d=await p.evaluate(t=>{renderFrame(t);return document.getElementById('ts').toDataURL('image/jpeg',0.85)},+t);fs.writeFileSync(`${out}/g_${t}.jpg`,Buffer.from(d.split(',')[1],'base64'));}
 await br.close();})().catch(e=>{console.error(e);process.exit(1);});
