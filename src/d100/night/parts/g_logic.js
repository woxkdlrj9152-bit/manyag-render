// ================= hero / cameras / frame =================
const toward=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const angTo=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
const H0=V(0,0,5);
const RY0=Math.PI*.15; // facing the room, slightly right
const tTis=toward(H0,TIS),tSock=toward(H0,SOPEN);
const WALK0=K('ans')+1.3,WALKD=H0.distanceTo(SFRONT)/4.2;
const CURL0=K("curl")-.15,CRAWL=HAS("camp")?2.0:1.5,INSIDE=CURL0+CRAWL;
function heroState(t){
 const BL=.55,bl=tc=>ease(clamp((t-tc)/BL));
 const look=RY0+.55*Math.sin((t-K('under'))*1.1)*clamp((t-K('under'))/.8)*(1-clamp((t-K('small'))/.6));
 if(t<K('wake')+1.5)return {p:H0.clone(),ry:RY0,anim:'Crawling',lt:.35,prone:1,gy:0};
 if(t<K('wake')+2.6){const u=ease(clamp((t-K('wake')-1.5)/1.1));return {p:H0.clone(),ry:RY0,anim:'Kneeling_Idle',lt:t*.6,anim2:'Crawling',lt2:.35,w:1-u,prone:1-u,gy:0};}
 if(t<K('small')){const u=ease(clamp((t-K('wake')-2.6)/.9));return {p:H0.clone(),ry:look,anim:'Idle',lt:t*.6,anim2:'Kneeling_Idle',lt2:t*.6,w:1-u,gy:0};}
 const cold=t<K('two');
 if(cold){const sh=ease(clamp((t-K('small'))/.8));return {p:H0.clone(),ry:RY0+.12*Math.sin(t*1.3),anim:'Idle',lt:t*.6,anim2:'Crouch_Idle',lt2:.4,w:.32*sh,shiver:sh,gy:0};}
 if(t<K('q')){const CUTS=K('two')+(K('q')-K('two')-.3)*.645;const a=t<CUTS?tTis:tSock;const prev=t<CUTS?RY0:tTis;const t0=t<CUTS?K('two'):CUTS;
  return {p:H0.clone(),ry:prev+angTo(prev,a)*ease(clamp((t-t0)/.7)),anim:'Idle',lt:t*.6,anim2:'Crouch_Idle',lt2:.4,w:.32*(1-bl(K('two'))),shiver:.3,gy:0};}
 if(t<WALK0){const u=ease(clamp((t-K('q'))/.6));return {p:H0.clone(),ry:tSock+angTo(tSock,RY0-.2)*u,anim:'Idle',lt:t*.6,choice:1,gy:0};}
 const wd=toward(H0,SFRONT);
 if(t<WALK0+WALKD){const u=clamp((t-WALK0)/WALKD);return {p:H0.clone().lerp(SFRONT,u),ry:(RY0-.2)+angTo(RY0-.2,wd)*ease(clamp((t-WALK0)/.35)),anim:'Walking',lt:(t-WALK0)*2.3,anim2:'Idle',lt2:t*.6,w:1-ease(clamp((t-WALK0)/.25)),gy:0};}
 const into=toward(SFRONT,SOPEN);
 if(t<CURL0){const u=ease(clamp((t-WALK0-WALKD)/.5));return {p:SFRONT.clone(),ry:wd+angTo(wd,into)*u,anim:'Idle',lt:t*.6,anim2:'Crouch_Idle',lt2:.4,w:.35*u,gy:0};}
 if(t<CURL0+CRAWL){const u=clamp((t-CURL0)/CRAWL);let p,ry;
  if(u<.35){const v=ease(u/.35);p=SFRONT.clone().lerp(SOPEN,v);ry=into;}else{const v=(u-.35)/.65;const s=v*.22;p=sockAt(s);const s2=sockAt(Math.min(1,s+.02));ry=toward(p,s2);}
  return {p,ry,anim:'Crawling',lt:(t-CURL0)*1.5,anim2:'Idle',lt2:t*.6,w:1-ease(clamp((t-CURL0)/.3)),gy:0};}
 // inside, curled, facing out toward the opening
 const pin=sockAt(.075),out=toward(pin,SOPEN);
 return {p:pin,ry:out,anim:'Kneeling_Idle',lt:(t-INSIDE)*.5,anim2:'Crawling',lt2:.35,w:.25,gy:.05,inside:1,curl:1};}
function faceState(t,hs){let eye=1,mouth=0;
 if(t<K('wake')+2.2){const u=clamp((t-K('wake')-.6)/1.6);eye=Math.min(1,u*1.2);}
 if(hs.shiver){mouth=Math.max(mouth,.25*hs.shiver+.1*Math.max(0,Math.sin(t*18)));}
 if(hs.anim==='Terrified'){eye=Math.max(eye,1.08);}
 if(hs.choice){eye=Math.max(eye,1.18);mouth=Math.max(mouth,.35);}
 if(hs.inside){eye=Math.min(eye,.95);}
 return {eye,mouth};}
// ---- cameras
let SHT=0;const HH=(dy)=>{const h=heroState(SHT).p.clone();h.y+=(dy==null?2.0:dy);return h;};
const F="F",F2="F2";
function shots(){const L=[];const add=(a,b,k)=>{if(b>a)L.push([a,b,k]);};
 const K2=k=>HAS(k)?K(k):null;
 add(0,K('under'),[[0,V(9,4.5,20),V(-2,1.5,-2),42,.6,.25],[1,V(5,2.2,12),()=>HH(.8),32,.55,.1]]);
 const dustEnd=KK('small');
 add(K('under'),HAS('dust')?K('dust'):dustEnd,[[0,V(10,3.2,19),V(-6,3.8,-4),46,.55,.25],[1,V(9,3.4,17.5),V(-6,3.6,-4),42,.55,.25]]);
 if(HAS('dust'))add(K('dust'),K('small'),[[0,V(-9,4.5,9),V(-24,3,-16),36,.55,.3],[1,V(-10,4,7.5),V(-24,3,-16),32,.55,.3]]);
 add(K('small'),K('cold'),[[0,F,()=>HH(),30,.5,.06],[1,F2,()=>HH(),26,.5,.06]]);
 const coldEnd=HAS('mice')?K('mice'):K('two');
 add(K('cold'),coldEnd,[[0,V(-9,1.1,17),()=>HH(1.2),38,.55,.12],[1,V(-7,1.2,15),()=>HH(1.4),34,.55,.12]]);
 if(HAS('mice'))add(K('mice'),K('drain'),[[0,V(4,3.6,14),V(-22,3,-15),38,.5,.45],[1,V(3,3.4,12.5),V(-22,3,-15),34,.5,.45]]);
 if(HAS('drain'))add(K('drain'),K('two'),[[0,F2,()=>HH(),28,.5,.06],[1,F,()=>HH(),24,.5,.06]]);
 add(K('two'),K('two')+(K('q')-K('two')-.3)*.645,[[0,V(6.5,5,16),V(-7,.8,-2),38,.55,.25],[1,V(6,4.6,15),V(-7,.8,-2),35,.55,.25]]);
 add(K('two')+(K('q')-K('two')-.3)*.645,K('q'),[[0,V(22,7,20),V(13,2,-5),40,.6,.18],[1,V(21,6.5,18),V(13,2,-6),36,.6,.18]]);
 add(K('q'),K('ans'),[[0,F,()=>HH(),28,.5,.06],[1,F2,()=>HH(),24,.5,.06]]);
 add(K('ans'),K('tissue'),[[0,V(-1,8.5,26),V(5.5,1.5,1),46,.55,.25],[1,V(1,7.5,23.5),V(7,1.5,2),42,.55,.22]]);
 const tisEnd=K('curl');
 if(HAS('camp'))add(K('camp'),CURL0,[[0,V(16,4.5,15),V(11,1.8,3),34,.55,.2],[1,V(15,4,13.5),V(11,1.8,3),30,.55,.2]]);
 add(K('tissue'),HAS('camp')?K('camp'):CURL0,[[0,V(-4.2,1.3,4.2),V(-10,.5,-3),36,.55,.14],[1,V(-4.6,1.1,3.6),V(-10,.5,-3),32,.55,.14]]);
 add(CURL0,INSIDE,[[0,V(4.5,4.2,13),()=>SOPEN.clone().setY(2.2),36,.55,.1],[1,V(6,4.5,12),()=>SOPEN.clone().setY(2),30,.55,.1]]);
 const EW=HAS('warm')?END-3.4:END-2.2;
 if(HAS('warm')){add(INSIDE,EW,[[0,V(11.4,2.7,10.5),()=>HH(1.3),32,.52,.12],[1,V(11.3,2.4,7.4),()=>HH(1.2),26,.52,.12]]);}
 else add(INSIDE,EW,[[0,V(11.4,2.6,9.5),()=>HH(1.3),30,.52,.12],[1,V(11.3,2.4,7.6),()=>HH(1.2),28,.52,.12]]);
 add(EW,END+1,[[0,V(-2,7,30),V(11,-2,-4),40,.55,.16],[1,V(-8,15,44),V(10,-4,-6),42,.56,.2]]);
 return L;}
let SH=null;
function camAt(t){if(!SH)SH=shots();SHT=t;let s=SH[SH.length-1];for(const x of SH){if(t>=x[0]&&t<x[1]){s=x;break;}}
 const u=clamp((t-s[0])/Math.max(.01,s[1]-s[0]));const KF=s[2];let k=0;while(k<KF.length-2&&u>KF[k+1][0])k++;const a=KF[k],b=KF[k+1];const v=ease(clamp((u-a[0])/Math.max(.001,b[0]-a[0])));
 const hs=heroState(t);const hf=V(Math.sin(hs.ry),0,Math.cos(hs.ry));
 const RP=k=>k==="F"?hs.p.clone().addScaledVector(hf,7.5).add(V(1.2,2.6,0)):k==="F2"?hs.p.clone().addScaledVector(hf,6.2).add(V(-1,2.3,0)):(typeof k==="function"?k():k);
 const R=k=>typeof k==="function"?k():k;
 return {p:RP(a[1]).lerp(RP(b[1]),v),q:R(a[2]).clone().lerp(R(b[2]),v),fov:lerp(a[3],b[3],v),band:lerp(a[4],b[4],v),bw:lerp(a[5],b[5],v)};}
window._ev=s=>eval(s);
// WebGL context loss guard: log it, and re-upload every texture after a restore
{const cv=renderer.domElement;let lost=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=1;console.log('GLCTX lost');},false);
 cv.addEventListener('webglcontextrestored',()=>{console.log('GLCTX restored');scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){for(const k of ['map','bumpMap','normalMap','roughnessMap','alphaMap','emissiveMap'])if(m[k]&&m[k].isTexture)m[k].needsUpdate=true;m.needsUpdate=true;}});},false);
 window._GLLOST=()=>lost;}
window.renderFrame=function(t){
 const hs=heroState(t);
 // night deepens through the cold lines; warmth inside the sock at the end
 const night=clamp((t-K('under'))/(K('cold')-K('under')+2));
 hemi.intensity=.62-.3*night;amb.intensity=.16-.06*night;moon.intensity=300-90*night;
 const warm=hs.inside?ease(clamp((t-INSIDE)/2.0)):0;warmL.intensity=3.2*warm;
 if(hs.inside){const pin=hs.p;warmL.position.set(pin.x+.3,3.2,pin.z+2.2);}
 // mist
 const mistA=clamp((t-K('cold')+.5)/1.5)*(1-.6*clamp((t-K('q'))/1))*.32+(t>K('tissue')&&t<K('curl')?.18:0);
 MIST.forEach((s,i)=>{const d=s.userData;s.position.set(d.x+Math.sin(t*.25*d.sp+d.ph)*6+t*.4*d.sp,d.y,d.z+Math.cos(t*.2+d.ph)*3);s.material.opacity=mistA*(.6+.4*Math.sin(t*.7+d.ph));});
 TMIST.forEach((sp,i)=>{const d=sp.userData;const on=(t>K('tissue')-.2&&t<CURL0+.3)?1:0;const ph=((t*.35+d.ph)%1);sp.position.set(TIS.x+d.x,.2+ph*3.2,TIS.z+d.z);sp.material.opacity=on*.75*Math.sin(ph*Math.PI);});
 // hero
 glbHero.position.copy(hs.p);glbHero.rotation.set(0,hs.ry,0);
 charPose(hs.anim,hs.lt,hs.anim2,hs.lt2,hs.w||0);
 if(hs.shiver&&window.CHAR){const o=window.CHAR;const sp=o.getObjectByName('mixamorigSpine');if(sp)sp.rotation.z+=Math.sin(t*38)*.035*hs.shiver;}
 if(hs.prone>.001)pronePose(hs.prone,hs.ry);
 if(window.FACE){window.FACE.fixHands();if(!(hs.prone>.001))window.FACE.solveHands();const fs=faceState(t,hs);window.FACE.set({blink:window.blinkAmt?window.blinkAmt(t):0,eye:fs.eye,mouth:fs.mouth});}
 groundChar(hs.gy||0);if(hs.prone>.001){const y0=glbHero.position.y;proneGround(hs.gy||0);glbHero.position.y=y0+(glbHero.position.y-y0)*hs.prone;}
 glbHero.visible=!!window.GLB_READY;
 // breath puffs while cold
 {let hp=null;if(window.CHAR){const hd=window.CHAR.getObjectByName('mixamorigHead');if(hd){hp=new THREE.Vector3();hd.getWorldPosition(hp);}}
  const bOn=(t>K('small')&&t<K('ans'))?1:0;
  BREATH.forEach((s,i)=>{const per=1.9,ph=((t+i*per/5)%per)/per;if(!hp||!bOn||hs.inside){s.material.opacity=0;return;}
   const f=V(Math.sin(hs.ry),0,Math.cos(hs.ry));s.position.copy(hp).addScaledVector(f,.45+ph*.9).add(V(0,.1+ph*.45,0));const sc=.12+ph*.42;s.scale.set(sc,sc,1);s.material.opacity=.22*Math.sin(ph*Math.PI)*(ph<.6?1:0.6);});}
 let c=camAt(t);if(window.CAMOVR){const o=window.CAMOVR;c={p:V(...o.p),q:V(...o.q),fov:o.fov||40,band:.5,bw:.6};}
 {const dd=c.p.distanceTo(c.q)*.003;c.p=c.p.clone().add(V(Math.sin(t*1.3)+.5*Math.sin(t*2.9+1),Math.sin(t*1.7+2)*.7,Math.cos(t*1.1)+.4*Math.sin(t*3.3)).multiplyScalar(dd));}
 {const hp=glbHero.position.clone().add(V(0,2.4,0));heroL.position.copy(hp.clone().add(c.p.clone().sub(hp).setLength(5)).add(V(0,2.5,0)));heroL.intensity=hs.inside?1.6:3.2;heroL.color.set(0xd8e2ff);}
 cam.fov=c.fov;cam.updateProjectionMatrix();cam.position.copy(c.p);cam.lookAt(c.q);
 renderer.render(scene,cam);if(renderer.getContext().isContextLost())console.log('GLCTX lost-at-frame '+t.toFixed(2));
 octx.filter='none';octx.drawImage(renderer.domElement,0,0,W,H);
 blurPass(5,c.band,c.bw,.06);blurPass(13,c.band,c.bw+.06,.12);
 tctx.clearRect(0,0,W,H);tctx.filter=`saturate(1.08) contrast(1.08)`;tctx.drawImage(out,0,0);tctx.filter='none';octx.drawImage(tmp,0,0);
 const vg=octx.createRadialGradient(W/2,H*.48,H*.26,W/2,H*.5,H*.78);vg.addColorStop(0,'rgba(6,8,16,0)');vg.addColorStop(1,'rgba(6,8,16,.55)');octx.fillStyle=vg;octx.fillRect(0,0,W,H);
 octx.globalAlpha=.05;octx.drawImage(GR,(Math.floor(t*30)*97)%256-256,(Math.floor(t*30)*53)%256-256,W+512,H+512);octx.globalAlpha=1;
};
})();
