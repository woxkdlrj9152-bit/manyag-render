// 렌더 속도 비교용: MODE별 GL 백엔드로 같은 프레임을 그려 장당 시간을 잰다.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const tsDir=process.argv[2];const MODE=process.env.MODE||'swiftshader';const ROOT=process.env.ROOT||'/tmp/w';const PAGE=process.env.PAGE||'index3.html';
const ARGS={swiftshader:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
 gl:['--use-gl=angle','--use-angle=gl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'],
 vulkan:['--use-gl=angle','--use-angle=vulkan','--enable-features=Vulkan','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'],
 egl:['--use-gl=egl','--ignore-gpu-blocklist']};
const type=f=>f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream';
(async()=>{const br=await chromium.launch({args:ARGS[MODE]});const p=await br.newPage({viewport:{width:1080,height:1920}});
 p.on('pageerror',e=>console.log('E:',e.message));
 await p.route('http://local/**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);const f=u.startsWith('/assets/')?path.join(ROOT,u):path.join(tsDir,u);
  if(!fs.existsSync(f))return r.fulfill({status:404});r.fulfill({status:200,body:fs.readFileSync(f),contentType:type(f)});});
 await p.goto('http://local/'+PAGE);await p.waitForFunction(()=>window.renderFrame&&(window.GLB_READY||!window.FBXLoader),null,{timeout:600000,polling:500});
 const info=await p.evaluate(()=>{const c=document.getElementById('ts');const gl=c.getContext('webgl2')||c.getContext('webgl');const e=gl&&gl.getExtension('WEBGL_debug_renderer_info');return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'?';});
 console.log('MODE',MODE,'renderer:',info);
 const T=[2,12,30,47,64];let rs=0,cs=0,n=0;
 for(const t of T)for(let k=0;k<3;k++){const r=await p.evaluate(t=>{const a=performance.now();renderFrame(t);const c=document.getElementById('ts');const gl=c.getContext('webgl2')||c.getContext('webgl');if(gl){const px=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}const b=performance.now();const d=c.toDataURL('image/jpeg',0.9);return [b-a,performance.now()-b,d.length];},t+k/30);
  if(t>2||k>0){rs+=r[0];cs+=r[1];n++;}}
 for(const t of [12,47]){const d=await p.evaluate(t=>{renderFrame(t);return document.getElementById('ts').toDataURL('image/jpeg',0.9)},t);fs.writeFileSync(`shot_${MODE}_${t}.jpg`,Buffer.from(d.split(',')[1],'base64'));}
 console.log(`RESULT ${MODE}: render ${(rs/n).toFixed(0)} ms/frame, capture ${(cs/n).toFixed(0)} ms/frame`);
 await br.close();})().catch(e=>{console.error('FAIL',MODE,e.message);process.exit(0);});
