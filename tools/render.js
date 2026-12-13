// 만약연구소 프레임 렌더러 (GitHub Actions용)
// 사용: ROOT=<자료 루트> PAGE=index3.html node tools/render.js <장면폴더> <조각번호> <전체조각수> <fps> <출력폴더>
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const [tsDir,idx,total,fps,out]=[process.argv[2],+process.argv[3],+process.argv[4],+(process.argv[5]||30),process.argv[6]||'fr'];
const ROOT=process.env.ROOT||'/tmp/w';const PAGE=process.env.PAGE||'index3.html';const LIMIT=+(process.env.LIMIT||0);
const type=f=>f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':f.endsWith('.json')?'application/json':'application/octet-stream';
(async()=>{fs.mkdirSync(out,{recursive:true});
 // GLMODE=vulkan(기본, Mesa lavapipe: SwiftShader보다 약 2배 빠름) | swiftshader
 const GLMODE=process.env.GLMODE||'vulkan';
 const ARGS={swiftshader:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
  vulkan:['--use-gl=angle','--use-angle=vulkan','--enable-features=Vulkan','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']};
 const br=await chromium.launch({args:ARGS[GLMODE]||ARGS.vulkan});
 const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('E:',e.message));p.on('console',m=>{const s=m.text();if(/GLCTX|WebGL|context/i.test(s))console.log('C:',s.slice(0,200));});
 await p.route('http://local/**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);
  const f=u.startsWith('/assets/')?path.join(ROOT,u):path.join(tsDir,u);
  if(!fs.existsSync(f))return r.fulfill({status:404});r.fulfill({status:200,body:fs.readFileSync(f),contentType:type(f)});});
 await p.goto('http://local/'+PAGE);
 await p.waitForFunction(()=>window.renderFrame&&(window.GLB_READY||!window.FBXLoader),null,{timeout:600000,polling:500});
 const END=await p.evaluate('window.END||(window.BEATS&&window.BEATS.END)||(typeof END!=="undefined"?END:0)');if(!END)throw new Error('END not found in page');
 let N=Math.ceil(END*fps-1e-6);if(LIMIT)N=Math.min(N,LIMIT);
 const C=Math.ceil(N/total),a=idx*C,b=Math.min(N,a+C);console.log(`N=${N} part ${idx}/${total}: frames ${a}..${b-1}`);
 for(let f=a;f<b;f++){const fn=`${out}/${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(fn))continue;
  const d=await p.evaluate(t=>{renderFrame(t);return document.getElementById('ts').toDataURL('image/jpeg',0.9)},f/fps);
  fs.writeFileSync(fn,Buffer.from(d.split(',')[1],'base64'));if((f-a)%50===0)console.log('frame',f);}
 await br.close();})().catch(e=>{console.error(e);process.exit(1);});
