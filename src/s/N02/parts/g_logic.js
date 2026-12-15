// ================= N02 hero / cameras / frame =================
const toward=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const angTo=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
const KE=k=>B.E[B.T.indexOf(K(k))];
const tPull=K('pull'),tPush=K('push'),tBin=K('bin'),eBin=KE('bin');
const SLIDE0=tPush+.7,LIFT=tPush+1.9,GONE=tPush+2.55;
const REV=tBin+(eBin-tBin)*.55,DROP0=REV-1.15,LAND=REV-.4;
const TUBE0=GONE,TUBE1=DROP0,TSPD=46;
const tS=K('stick'),tR=HAS('rock')?K('rock'):K('earth')-.6,tG=HAS('grav')?K('grav'):K('earth')-.2,tE=K('earth');
const PCR=PC.clone().sub(SP);const GPD=V(-260,170,1400).normalize();const RYP=toward(V(0,0,0),PCR);
function phaseAt(t){return t<GONE?'room':t<DROP0?'tube':'space';}
function vacZ(t){const k=[[0,150],[tPull-.2,82],[tPush+.35,36],[GONE+.25,34],[GONE+3.2,6]];if(t<=k[0][0])return k[0][1];
 for(let i=0;i<k.length-1;i++){const a=k[i],b=k[i+1];if(t<=b[0]){const u=clamp((t-a[0])/(b[0]-a[0]));const e=i===0?1-Math.pow(1-u,1.6):ease(u);return lerp(a[1],b[1],e);}}return k[k.length-1][1];}
const VFRONT=t=>vacZ(t)-VR;
function heroState(t){
 const ph=phaseAt(t);
 if(ph==='room'){
  if(t<tPull-.5){const tu=ease(clamp((t-tPull+1.3)/.8));const nt=ease(clamp((t-.85)/.35));const look=(1.15*nt+.06*Math.sin(t*3))*(1-tu);return {p:V(0,0,0),ry:Math.PI*(1-tu),anim:'Idle',lt:t*.6,anim2:'Terrified',lt2:(t-.85)*.9,w:.35*nt*(1-tu),look,gy:0,fear:.3+.7*nt};}
  if(t<tPush+.15){const u=ease(clamp((t-tPull+.5)/.5));return {p:V(0,0,0),ry:0,anim:'Terrified',lt:(t-tPull)*.9,anim2:'Idle',lt2:t*.6,w:1-u,gy:0,fear:u};}
  if(t<SLIDE0){const u=ease(clamp((t-tPush-.15)/.5));return {p:V(0,0,0),ry:Math.PI*u,anim:'Terrified',lt:(t-tPull)*.9,gy:0,fear:1};}
  if(t<LIFT){const u=clamp((t-SLIDE0)/(LIFT-SLIDE0));const z=5.2*Math.pow(u,1.7);return {p:V(Math.sin(t*9)*.08,0,z),ry:Math.PI,anim:'Walking',lt:(t-SLIDE0)*3.6,anim2:'Terrified',lt2:(t-tPull)*.9,w:.25,gy:0,fear:1,lean:.25};}
  const u=clamp((t-LIFT)/(GONE-LIFT));const e=ease(u);
  return {p:V(Math.sin(u*7)*.4,.2+Math.sin(u*Math.PI)*1.5,5.2+e*1.5),ry:Math.PI+u*.6,rx:-.9*ease(clamp(u*1.6)),rz:.5*Math.sin(u*5),anim:'Terrified',lt:t*1.4,fl:1,fear:1};}
 if(ph==='tube'){const zt=(t-TUBE0)*TSPD;const wob=V(Math.sin(t*2.1)*1.3,Math.sin(t*1.7+1)*1.1,0);
  return {p:TB.clone().add(V(0,-1.5,zt)).add(wob),ry:t*1.6,rx:t*4.3,rz:t*2.4,anim:'Terrified',lt:t*1.2,fl:1,fear:1,tube:1,zt};}
 // space
 if(t<REV){const u=clamp((t-DROP0)/(LAND-DROP0));const y=lerp(16,-5.95,u*u);const land=t>=LAND;
  return {p:SP.clone().add(V(0,land?-5.95:y,0)),ry:-.5,rx:land?0:-.3*(1-u),anim:land?'Crouch_Idle':'Terrified',lt:land?.4:t*1.3,fear:1,fl:land?0:1,gy:land?-5.95:null,bin:1};}
 const fu=ease(clamp((t-REV)/2.4));
 let ry=-.5+angTo(-.5,RYP+Math.PI*.15)*ease(clamp((t-tS+.4)/1.6));ry+=.08*Math.sin(t*.37);
 const p=SP.clone().add(V(Math.sin(t*.31)*.35,lerp(-5.95,0,fu)+Math.sin(t*.43)*.25,Math.cos(t*.27)*.3));
 const s={p,ry,rx:(-.28+.12*Math.sin(t*.29))*fu,rz:(.18+.1*Math.sin(t*.23+1))*fu,anim:'Idle',lt:t*.5,float:fu,space:1,fl:t<K('silent')+1.6?1:0};
 if(HAS('scream')&&t>=K('scream')-.1&&t<K('swell')-.2){s.scream=1;s.fl=1;s.anim='Terrified';s.lt=t*1.3;}
 const sw=ease(clamp((t-K('swell')-.3)/1.4));s.swell=sw*(1-.6*ease(clamp((t-K('swell')-3.4)/1.5)));
 if(HAS('breath')){const b0=K('breath')+1.2;s.exhale=clamp((t-b0)/1.8)>0&&t<b0+1.8?(t-b0)/1.8:0;}
 if(t>=K('saliva')&&t<K('clock')+1.5)s.saliva=clamp((t-K('saliva'))/.5)*(1-clamp((t-K('clock')-.9)/.6));
 s.drowsy=ease(clamp((t-K('clock')-.3)/2.6));
 return s;}
function faceState(t,hs){let eye=1,mouth=0;
 if(hs.fear){eye=1.08+.08*hs.fear;mouth=(.3+.15*hs.fear)+(hs.fl?.25:0);}
 if(hs.tube){eye=1.2;mouth=.8;}
 if(hs.space){eye=hs.fl?1.18:1.14;mouth=hs.fl?.42:.3;
  if(hs.scream){eye=1.2;mouth=1;}
  if(hs.swell)mouth=Math.max(0,mouth-.1);
  if(hs.exhale)mouth=Math.max(mouth,.55*Math.sin(Math.min(1,hs.exhale)*Math.PI));
  if(t>=K('saliva')-.1&&t<K('clock'))mouth=Math.max(mouth,.6);
  eye=lerp(eye,.28,hs.drowsy||0);}
 return {eye,mouth};}
// floating pose (arms out, legs loose); flail adds a frantic wave
function floatPose(w,t,flail){const o=window.CHAR;if(!o||w<=.001)return;const g=n=>o.getObjectByName('mixamorig'+n);glbHero.updateMatrixWorld(true);
 const q=glbHero.quaternion;const f=V(0,0,1).applyQuaternion(q),up=V(0,1,0).applyQuaternion(q),side=V(1,0,0).applyQuaternion(q);
 for(const [s,sg] of [['Left',1],['Right',-1]]){const ph=t*(flail?6.5:1.1)+(sg>0?0:1.9);const wob=(flail?.55:.1)*Math.sin(ph);
  aimBone(g(s+'Arm'),g(s+'ForeArm'),side.clone().multiplyScalar(sg).addScaledVector(up,-1.0+wob*.6).addScaledVector(f,.3).normalize(),w);
  aimBone(g(s+'ForeArm'),g(s+'Hand'),side.clone().multiplyScalar(sg).addScaledVector(up,-.6+wob*.6).addScaledVector(f,.6).normalize(),w);
  aimBone(g(s+'UpLeg'),g(s+'Leg'),up.clone().negate().addScaledVector(side,sg*.04).addScaledVector(f,.1+.08*Math.sin(ph*.7)).normalize(),w);
  aimBone(g(s+'Leg'),g(s+'Foot'),up.clone().negate().addScaledVector(side,sg*.08).addScaledVector(f,-.3).normalize(),w);}}
function headPos(){if(!window.CHAR)return glbHero.position.clone().add(V(0,2.6,0));const hd=window.CHAR.getObjectByName('mixamorigHead');const p=new THREE.Vector3();hd.getWorldPosition(p);return p;}
// ---- cameras
let SHT=0;const HS=()=>heroState(SHT);
const HP=dy=>{const h=HS();const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(h.rx||0,h.ry,h.rz||0,'YXZ'));return h.p.clone().add(V(0,1.4,0)).add(V(0,(dy==null?1.6:dy)-1.4,0).applyQuaternion(q));};
const HF=()=>{const h=HS();return V(Math.sin(h.ry),0,Math.cos(h.ry));};
const HSIDE=()=>{const f=HF();return V(f.z,0,-f.x);};
const near=(fd,sd,ud,dy)=>()=>HP(dy).addScaledVector(HF(),fd).addScaledVector(HSIDE(),sd).add(V(0,ud,0));
const HQ=()=>{const q=new THREE.Quaternion();if(window.CHAR)window.CHAR.getObjectByName('mixamorigHead').getWorldQuaternion(q);return q;};
const HUP=()=>V(0,1,0).applyQuaternion(HQ());const HFW=()=>{const f=V(0,0,1).applyQuaternion(HQ());return f;};const HSW=()=>V(1,0,0).applyQuaternion(HQ());const HD=()=>headPos().addScaledVector(HUP(),.35);const HIPS=()=>{const v=new THREE.Vector3();if(window.CHAR)window.CHAR.getObjectByName('mixamorigHips').getWorldPosition(v);else v.copy(HS().p).add(V(0,1.4,0));return v;};
const MP=()=>{const v=new THREE.Vector3();if(window.FACE)window.FACE.mouth.getWorldPosition(v);else v.copy(headPos());return v;};const nearH=(fd,sd,ud)=>()=>HD().addScaledVector(HFW(),fd).addScaledVector(HSW(),sd).addScaledVector(HUP(),ud);const HDo=(dy)=>()=>HD().add(V(0,dy||0,0));
function shots(){const L=[];const add=(a,b,k)=>{if(b>a+.01)L.push([a,b,k]);};
 // room
 add(0,tPull,[[0,V(-3.2,3.7,-11.5),V(3.4,-.6,29.5),42,.45,.34],[.7,V(-2.7,3.4,-9.2),V(4.6,-.6,29.5),40,.45,.34],[1,V(-2.6,3.3,-8.8),V(5,-.4,29.5),40,.45,.34]]);
 add(tPull,tPush,[[0,V(-1.5,1.6,-10.5),V(.9,2.8,30),38,.56,.22],[1,V(-1.3,1.5,-9.2),V(.8,2.7,30),36,.56,.22]]);
 add(tPush,LIFT-.15,[[0,()=>HP(1.7).add(V(.5,.7,-10)),()=>HP(1.7),32,.52,.32],[1,()=>HP(1.6).add(V(.4,.6,-8.5)),()=>HP(1.6),30,.52,.32]]);
 add(LIFT-.15,GONE,[[0,V(-16,3.2,3),()=>HP(1).lerp(V(2,1.8,9),.2),34,.5,.34],[1,V(-14.5,3,4),()=>HP(1).lerp(V(2,1.8,10),.2),32,.5,.34]]);
 // tube
 const tm=TUBE0+(TUBE1-TUBE0)*.55;
 add(GONE,tm,[[0,()=>HIPS().add(V(.9,.7,8.5)),()=>HIPS(),52,.5,.24],[1,()=>HIPS().add(V(.7,.5,7.4)),()=>HIPS(),50,.5,.24]]);
 add(tm,DROP0,[[0,()=>HIPS().add(V(-.6,1.6,-6.8)),()=>HIPS().add(V(0,-.3,5)),48,.48,.2],[1,()=>HIPS().add(V(-.5,1.4,-5.8)),()=>HIPS().add(V(0,-.3,5)),48,.48,.2]]);
 // bin drop -> reveal
 const S0=SP.clone();
 add(DROP0,REV+.45,[[0,S0.clone().add(V(5,24,10)),()=>HIPS().lerp(S0.clone().add(V(0,-5,0)),.12),44,.55,.25],[(REV-DROP0)/(REV+.45-DROP0),S0.clone().add(V(4.5,18,9)),()=>HP(1.2),40,.55,.25],[Math.min(.9,(REV+1.3-DROP0)/(K('silent')-DROP0)),S0.clone().add(V(3,6,-11)),()=>HP(1.6),42,.55,.5],[1,S0.clone().add(V(2.5,4.5,-13)),()=>HP(1.5).add(V(0,1.6,7)),42,.55,.55]]);
 const silentEnd=HAS('scream')?K('scream'):K('swell');
 add(REV+.45,silentEnd,[[0,()=>HP(1.4).addScaledVector(GPD,-12).add(V(-2,2.2,0)),()=>HP(1.4).addScaledVector(GPD,30),40,.5,.7],[1,()=>HP(1.4).addScaledVector(GPD,-15.5).add(V(-1.6,2.4,0)),()=>HP(1.4).addScaledVector(GPD,30),42,.5,.7]]);
 if(HAS('scream'))add(K('scream'),K('swell'),[[0,nearH(4.2,.6,.15),HDo(-.1),32,.45,.16],[1,nearH(3.6,.5,.1),HDo(-.1),30,.45,.16]]);
 const swellEnd=HAS('freeze')?K('freeze'):K('saliva');
 add(K('swell'),swellEnd,[[0,near(10.5,3.4,.7,1.5),()=>HP(2.9),33,.48,.34],[1,near(10.5,-2.6,.9,1.5),()=>HP(2.9),33,.48,.34]]);
 if(HAS('freeze'))add(K('freeze'),K('breath'),[[0,()=>HP(1.6).addScaledVector(HSIDE(),-13.5).addScaledVector(HF(),4).add(V(0,.6,0)),()=>HP(1.7),34,.5,.22],[1,()=>HP(1.6).addScaledVector(HSIDE(),-12).addScaledVector(HF(),4.2).add(V(0,.6,0)),()=>HP(1.7),33,.5,.22]]);
 if(HAS('breath'))add(K('breath'),K('saliva'),[[0,nearH(3.8,.8,.15),HDo(-.1),32,.45,.18],[1,nearH(3.3,.7,.12),HDo(-.1),30,.45,.16]]);
 add(K('saliva'),K('clock'),[[0,()=>MP().addScaledVector(HFW(),6.5).addScaledVector(HSW(),.6).addScaledVector(HUP(),.3),()=>MP().addScaledVector(HUP(),.2),28,.5,.22],[1,()=>MP().addScaledVector(HFW(),2.9).addScaledVector(HSW(),.25).addScaledVector(HUP(),.12),()=>MP().addScaledVector(HUP(),.1),24,.45,.12]]);
 add(K('clock'),tS,[[0,()=>MP().addScaledVector(HFW(),3.6).addScaledVector(HUP(),.35),()=>MP().addScaledVector(HUP(),.3),28,.45,.2],[1,()=>MP().addScaledVector(HFW(),7.5).addScaledVector(HUP(),.2),()=>MP().addScaledVector(HUP(),-.4),32,.45,.14]]);
 const toPC=PC.clone().sub(SP).normalize(),perp=V(toPC.z,0,-toPC.x);
 const stickEnd=HAS('rock')?K('rock'):tE;
 add(tS,stickEnd,[[0,()=>HP(1).addScaledVector(toPC,-10).addScaledVector(perp,-3).add(V(0,6.5,0)),()=>HP(1).lerp(PC,.42),44,.5,.55],[1,()=>HP(1).addScaledVector(toPC,-9).addScaledVector(perp,-2.7).add(V(0,6,0)),()=>HP(1).lerp(PC,.45),44,.5,.55]]);
 if(HAS('rock'))add(K('rock'),K('grav'),[[0,PC.clone().add(V(24,17,-12)),PC.clone().add(V(0,-1,-1)),52,.5,.5],[1,PC.clone().add(V(20,14,-10)),PC.clone().add(V(0,-1,-1)),50,.5,.5]]);
 if(HAS('grav'))add(K('grav'),tE,[[0,PC.clone().add(V(26,10,-4)),PC.clone(),40,.5,.5],[1,PC.clone().add(V(22,8,12)),PC.clone(),40,.5,.5]]);
 add(tE,END+1,[[0,()=>HP(1).addScaledVector(toPC,-16).addScaledVector(perp,-3).add(V(0,1.4,0)),()=>HP(1).lerp(PC,.45).add(V(0,4.2,0)),40,.55,.6],[1,()=>HP(1).addScaledVector(toPC,-30).addScaledVector(perp,-6).add(V(0,4,0)),()=>HP(1).lerp(PC,.5).add(V(0,6,0)),42,.55,.7]]);
 return L;}
let SH=null;
function camAt(t){if(!SH)SH=shots();SHT=t;let s=SH[SH.length-1];for(const x of SH){if(t>=x[0]&&t<x[1]){s=x;break;}}
 const u=clamp((t-s[0])/Math.max(.01,s[1]-s[0]));const KF=s[2];let k=0;while(k<KF.length-2&&u>KF[k+1][0])k++;const a=KF[k],b=KF[k+1];const v=ease(clamp((u-a[0])/Math.max(.001,b[0]-a[0])));
 const R=k=>typeof k==="function"?k():k;
 return {p:R(a[1]).clone().lerp(R(b[1]),v),q:R(a[2]).clone().lerp(R(b[2]),v),fov:lerp(a[3],b[3],v),band:lerp(a[4],b[4],v),bw:lerp(a[5],b[5],v)};}
window._ev=s=>eval(s);
{const cv=renderer.domElement;let lost=0;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=1;console.log('GLCTX lost');},false);
 cv.addEventListener('webglcontextrestored',()=>{console.log('GLCTX restored');scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){for(const k of ['map','bumpMap','normalMap','roughnessMap','alphaMap','emissiveMap'])if(m[k]&&m[k].isTexture)m[k].needsUpdate=true;m.needsUpdate=true;}});},false);
 window._GLLOST=()=>lost;}
const ROOMENV=scene.environment;const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_dm=new THREE.Object3D();
window.renderFrame=function(t){
 const hs=heroState(t),ph=phaseAt(t);
 // worlds + light per phase
 ROOM.visible=floor.visible=ph==='room';TUBE.visible=ph==='tube';SPACE.visible=ph==='space';
 sun.visible=hemi.visible=fill.visible=ph==='room';amb.intensity=ph==='room'?.14:ph==='tube'?.3:.2;
 sunS.visible=spaceFill.visible=ph==='space';TL.forEach(l=>l.visible=ph==='tube');
 scene.environment=ROOMENV;
 scene.background.setHex(ph==='room'?0xdfe3e6:ph==='tube'?0x101216:0x060a1c);
 renderer.toneMappingExposure=ph==='room'?1.15:ph==='tube'?1.3:1.55;
 // vacuum
 VAC.position.set(Math.sin(t*.4)*.6,0,vacZ(t));VAC.rotation.y=Math.PI+.04*Math.sin(t*.5);VAC.userData.brush.rotation.y=-t*14;
 // hero
 glbHero.rotation.set(hs.rx||0,hs.ry,hs.rz||0,'YXZ');{const c=V(0,1.4,0);glbHero.position.copy(hs.p).add(c).sub(c.clone().applyEuler(glbHero.rotation));}
 const sw=(hs.swell||0)*(1+.12*Math.sin(t*3.1));const sc=1+.24*sw;glbHero.scale.set(sc,1+.1*sw,sc);
 charPose(hs.anim,hs.lt,hs.anim2,hs.lt2,hs.w||0);
 if(window.CHAR){const hb=window.CHAR.getObjectByName('mixamorigHead');if(hb){const k=1+.14*(hs.swell||0);hb.scale.set(k,1+.06*(hs.swell||0),k);}}
 if(window.CHAR){const o=window.CHAR;if(hs.look){const hd=o.getObjectByName('mixamorigNeck');if(hd)hd.rotation.y+=hs.look;}
  if(hs.lean){const sp=o.getObjectByName('mixamorigSpine');if(sp)sp.rotation.x+=hs.lean;}}
 if(hs.space&&hs.anim!=='Terrified')floatPose(hs.float,t,hs.fl);
 if(window.FACE){window.FACE.fixHands();if(!hs.space&&!hs.tube&&!hs.fl)window.FACE.solveHands();const fs=faceState(t,hs);window.FACE.set({blink:(ph==='room'&&window.blinkAmt)?window.blinkAmt(t):0,eye:fs.eye,mouth:fs.mouth});}
 if(hs.gy!=null)groundChar(hs.gy);
 glbHero.visible=!!window.GLB_READY;
 const c0=camAt(t);let c=c0;if(window.CAMOVR){const o=window.CAMOVR;c={p:V(...o.p),q:V(...o.q),fov:o.fov||40,band:.5,bw:.6};}
 {const dd=c.p.distanceTo(c.q)*.003*(ph==='tube'?3:1);c.p=c.p.clone().add(V(Math.sin(t*1.3)+.5*Math.sin(t*2.9+1),Math.sin(t*1.7+2)*.7,Math.cos(t*1.1)+.4*Math.sin(t*3.3)).multiplyScalar(dd));}
 // air + grit into the vacuum mouth
 if(ph==='room'){const on=clamp((t-tPull+.4)/.7)*(1-clamp((t-GONE-.3)/.5));const mouth=V(VAC.position.x,1.1,VFRONT(t)+1.2);
  AIR.forEach(s=>{const d=s.userData;const u=((t*d.sp+d.ph)%1);const r=d.r0*Math.pow(1-u,1.25)+.5;const p=mouth.clone().add(V(Math.sin(d.a)*r,d.h*(1-u)*.9,-Math.cos(d.a)*r));
   const dir=mouth.clone().sub(p).normalize();const cd=c.p.clone().sub(p).normalize();const z=cd.clone().addScaledVector(dir,-cd.dot(dir)).normalize();const y=z.clone().cross(dir);
   _m4.makeBasis(dir,y,z);s.quaternion.setFromRotationMatrix(_m4);s.position.copy(p);s.scale.set(2+4*(1-u),.6,1);const hc=V(glbHero.position.x,1.5,glbHero.position.z);const ch=hc.clone().sub(c.p);const L2=ch.length();const pr=p.clone().sub(c.p).dot(ch)/L2;const off=p.clone().sub(c.p).addScaledVector(ch,-pr/L2).length();const nh=p.distanceTo(hc)<2.2||p.distanceTo(c.p)<4||(pr>0&&pr<L2&&off<2.2);s.material.opacity=nh?0:on*.75*Math.sin(u*Math.PI);s.visible=on>0;});
  ARR.forEach(m=>{const d=m.userData;const on2=clamp((t-tPull+.2)/.5)*(1-clamp((t-tPush-1.6)/.5));const u=((t*.55+d.ph)%1);const r=4+d.r0*(1-u);const p=mouth.clone().add(V(Math.sin(d.a)*r,0,-Math.cos(d.a)*r));p.y=.06;m.position.copy(p);m.rotation.set(-Math.PI/2,0,Math.atan2(mouth.x-p.x,-(mouth.z-p.z))+Math.PI/2);m.material.opacity=on2*Math.min(1,1.6*Math.sin(u*Math.PI));m.visible=on2>0;});
  GRIT.forEach(m=>{const d=m.userData;const u=((t*d.sp+d.ph)%1);const r=d.r0*Math.pow(1-u,1.4);const p=mouth.clone().add(V(Math.sin(d.a)*r,0,-Math.cos(d.a)*r));p.y=.12+Math.abs(Math.sin(u*9+d.ph*6))*.5*d.h*(1-u)+(u>.8?(u-.8)*4:0);
   m.position.copy(p);m.rotation.set(t*3*d.sp,t*2,0);m.visible=on>.05&&u<.96;});}
 // tube
 if(ph==='tube'){const zt=hs.zt;TL.forEach((l,i)=>l.position.set(0,2.5,zt+[-14,6,26][i]));
  TDEB.forEach(m=>{const d=m.userData;const rel=d.big?(((d.z-t*d.sp*8)%40)+40)%40-20:(((d.z-t*d.sp*40)%120)+120)%120-60;m.position.set(Math.cos(d.a)*Math.min(d.r,TR-.4),Math.sin(d.a)*Math.min(d.r,TR-.4)-1.5,zt+rel);if(d.big)m.rotation.set(t*d.sp*5,t*3,0);});}
 // space: bin, dust, clumps, planet
 if(ph==='space'){const rv=ease(clamp((t-REV)/.8));
  BINM[0].opacity=clamp(1-rv*2.6);BIN.visible=rv<.4;BIN.userData.walls.forEach(w=>{if(w.userData.out){w.position.x=w.userData.out.x*(11+rv*26);w.position.z=w.userData.out.z*(11+rv*26);}else w.position.y=-rv*20;});
  BIN.userData.light.intensity=30*(1-rv);
  const a=ease(clamp((t-tS-.2)/2.8)),r=ease(clamp((t-tR)/2.4)),g=ease(clamp((t-tG)/Math.max(1,END-.8-tG)));
  const PR=12*Math.pow(g,.8);
  const C=CLC.map((cc,k)=>{const ang=t*.05+g*2.6;const v=cc.clone().applyAxisAngle(V(0,1,0),ang).multiplyScalar(1-g*.92);return PCR.clone().add(v);});
  for(let i=0;i<ND;i++){const d=DD[i];let base;
   if(d.near){base=d.p.clone().add(V(Math.sin(t*.4+d.ph)*.3,Math.sin(t*.33+d.ph*2)*.25,Math.cos(t*.37+d.ph)*.3));
    const lift=ease(clamp((t-REV-.1)/2.6));const pile=V(d.off.x*2.6,-5.95+Math.abs(d.off.y)*.35+d.s*.5,d.off.z*2.6);base=pile.lerp(base,lift);}
   else{base=d.p.clone().sub(PCR).applyAxisAngle(V(0,1,0),t*.025*(1+d.w*6)).add(PCR);base.y+=Math.sin(t*.3+d.ph)*.3;}
   const tg=C[d.k].clone().addScaledVector(d.off,.4*(1-r*.7));const p=base.lerp(tg,a).add(SP);const camNear=p.distanceTo(glbHero.position.clone().add(V(0,1.6,0)))<1.9||p.distanceTo(c.p)<3.2||(p.distanceTo(c.p)<c.p.distanceTo(c.q)&&p.clone().sub(c.p).normalize().dot(c.q.clone().sub(c.p).normalize())>.965);
   const pb=a*(1-r);const s=d.s*(1+1.9*pb)*(1-r*.7)*(1-g)*(p.distanceTo(PC)<PR*1.05?0:1)*(camNear?0:1);
   _dm.position.copy(p);_dm.rotation.set(d.rot.x+t*d.w*4,d.rot.y+t*d.w*3,0);_dm.scale.setScalar(Math.max(1e-4,s));_dm.updateMatrix();DUST.setMatrixAt(i,_dm.matrix);}
  DUST.instanceMatrix.needsUpdate=true;
  CLR.forEach((m,k)=>{const p=C[k].clone().add(SP);m.position.copy(p);const s=m.userData.s*r*(1+g*.6);m.scale.setScalar(Math.max(1e-4,s));m.rotation.y=t*.2+k;m.visible=s>.01&&p.distanceTo(PC)>PR*.85;});
  PLANET.visible=PR>.05;PLANET.scale.setScalar(Math.max(.01,PR));PLANET.rotation.y=t*.08;PLANET.material.emissiveIntensity=1.9+.6*Math.sin(t*1.3);PLANET.rotation.x=.3;
  PGLOW.material.opacity=.28*clamp(PR/12);PGLOW.scale.setScalar(PR*3.4+.01);
  // breath puff
  const hp=headPos();const f=HFW();
  PUFF.forEach((s,i)=>{const e=hs.exhale;if(!e){s.material.opacity=0;return;}const u=clamp(e*1.3-i*.06);const pd=f.clone().lerp(c.p.clone().sub(MP()).normalize(),.5).normalize();s.position.copy(MP()).addScaledVector(pd,.1+u*1.2).add(V((i-2.5)*.08*u,u*.2,0));const sz=.18+u*1.0;s.scale.set(sz,sz,1);s.material.opacity=.5*Math.sin(u*Math.PI)*(1-i*.08);});
  BUB.forEach(m=>{const d=m.userData;const on=hs.saliva||0;if(on<=0){m.visible=false;return;}m.visible=true;const u=((t*d.sp+d.ph)%1);
   const up=HUP();const side=HSW();
   m.position.copy(MP()).addScaledVector(f,.02).addScaledVector(up,-.03+d.oy+u*.08).addScaledVector(side,d.ox*1.1);m.scale.setScalar(d.sz*(.9+.8*clamp((t-K('saliva')-.9)/1.2))*on*Math.sin(Math.min(1,u*1.15)*Math.PI*.5+.0001)*(u>.88?0:1));});}
 else{PUFF.forEach(s=>s.material.opacity=0);BUB.forEach(m=>m.visible=false);}
 {const hp=glbHero.position.clone().add(V(0,2.4,0));heroL.position.copy(hp.clone().add(c.p.clone().sub(hp).setLength(5)).add(V(0,2.5,0)));heroL.intensity=ph==='space'?5:ph==='tube'?4.5:4.6;heroL.color.set(ph==='space'?0xc8d4ff:0xfff4ea);}
 cam.fov=c.fov;cam.updateProjectionMatrix();cam.position.copy(c.p);cam.lookAt(c.q);
 if(window._lastT==null||Math.abs(t-window._lastT)>.05||phaseAt(window._lastT)!==ph)renderer.render(scene,cam);window._lastT=t;
 renderer.render(scene,cam);if(renderer.getContext().isContextLost())console.log('GLCTX lost-at-frame '+t.toFixed(2));
 octx.filter='none';octx.drawImage(renderer.domElement,0,0,W,H);
 blurPass(5,c.band,c.bw,.06);blurPass(13,c.band,c.bw+.06,.12);
 tctx.clearRect(0,0,W,H);tctx.filter=`saturate(1.08) contrast(1.08)`;tctx.drawImage(out,0,0);tctx.filter='none';octx.drawImage(tmp,0,0);
 const dim=(hs.drowsy||0)*.85;
 const vg=octx.createRadialGradient(W/2,H*.48,H*(.26-.1*dim),W/2,H*.5,H*.78);vg.addColorStop(0,'rgba(6,8,16,0)');vg.addColorStop(1,`rgba(6,8,16,${.55+.35*dim})`);octx.fillStyle=vg;octx.fillRect(0,0,W,H);
 if(ph==='tube'||(ph==='room'&&t>LIFT)){const k=ph==='tube'?1:clamp((t-LIFT)/(GONE-LIFT));octx.globalAlpha=.18*k;octx.fillStyle='#000';octx.fillRect(0,0,W,H);octx.globalAlpha=1;}
 octx.globalAlpha=.05;octx.drawImage(GR,(Math.floor(t*30)*97)%256-256,(Math.floor(t*30)*53)%256-256,W+512,H+512);octx.globalAlpha=1;
};
function HF0(hs){return V(Math.sin(hs.ry),0,Math.cos(hs.ry)).applyAxisAngle(V(1,0,0),0);}
})();
