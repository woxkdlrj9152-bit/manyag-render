(function(){
const W=1080,H=1920,RW=900,RH=1600;
const B=window.BEATS;const T=i=>B.T[Math.max(0,Math.min(B.T.length-1,i))];const END=B.END;
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(RW,RH,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x2a2f3a);
const cam=new THREE.PerspectiveCamera(40,RW/RH,0.05,3000);
const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85});
const MC={};const MM=c=>MC[c]||(MC[c]=M(c));
const SKIN=[0xf0c9a2,0xe0b48a,0xf0c9a2,0xe0b48a],HAIR=[0x2a1d16,0x3b2a20,0x2a1d16,0x3b2a20];
let pseed=5;const prnd=()=>{pseed=(pseed*16807)%2147483647;return (pseed-1)/2147483646;};
function makePerson(shirt,pants){const g=new THREE.Group();const skin=SKIN[Math.floor(prnd()*4)],hair=HAIR[Math.floor(prnd()*4)];
 const mk=(geo,c,x,y,z,par)=>{const m=new THREE.Mesh(geo,MM(c));m.position.set(x,y,z);m.castShadow=true;(par||g).add(m);return m;};
 const legs=[],arms=[],knees=[];
 for(const sx of [-.15,.15]){const hip=new THREE.Group();hip.position.set(sx,.95,0);g.add(hip);mk(new THREE.CapsuleGeometry(.13,.3,3,8),pants,0,-.22,0,hip);const kn=new THREE.Group();kn.position.y=-.45;hip.add(kn);mk(new THREE.CapsuleGeometry(.125,.3,3,8),pants,0,-.22,0,kn);mk(new THREE.BoxGeometry(.2,.12,.34),0x222222,0,-.45,.06,kn);legs.push(hip);knees.push(kn);}
 const torso=mk(new THREE.CapsuleGeometry(.31,.5,4,10),shirt,0,1.38,0);torso.scale.z=.78;
 for(const sx of [-.42,.42]){const sh=new THREE.Group();sh.position.set(sx,1.68,0);g.add(sh);mk(new THREE.CapsuleGeometry(.1,.5,3,8),shirt,0,-.32,0,sh);mk(new THREE.SphereGeometry(.1,8,6),skin,0,-.66,0,sh);arms.push(sh);}
 const head=new THREE.Group();head.position.y=2.12;g.add(head);
 mk(new THREE.SphereGeometry(.3,16,12),skin,0,0,0,head);
 const hr=mk(new THREE.SphereGeometry(.315,16,10,0,Math.PI*2,0,Math.PI*.5),hair,0,.03,-.02,head);hr.rotation.x=-.25;
 mk(new THREE.SphereGeometry(.045,8,6),0x141414,-.11,.04,.265,head);mk(new THREE.SphereGeometry(.045,8,6),0x141414,.11,.04,.265,head);
 mk(new THREE.SphereGeometry(.012,4,4),0xffffff,-.098,.058,.305,head);mk(new THREE.SphereGeometry(.012,4,4),0xffffff,.122,.058,.305,head);
 mk(new THREE.SphereGeometry(.04,8,6),skin,0,-.03,.3,head);
 const mo=mk(new THREE.BoxGeometry(.12,.025,.02),0x7a2a2a,0,-.12,.27,head);
 mk(new THREE.SphereGeometry(.05,8,6),0xf2a0a0,-.17,-.06,.22,head).scale.set(1,.6,.4);mk(new THREE.SphereGeometry(.05,8,6),0xf2a0a0,.17,-.06,.22,head).scale.set(1,.6,.4);
 g.userData={legs,arms,torso,head,knees};return g;}
function walkAnim(g,ph,amt){const u=g.userData,s=Math.sin(ph)*amt;u.legs[0].rotation.x=s*.6;u.legs[1].rotation.x=-s*.6;u.arms[0].rotation.x=-s*.5;u.arms[1].rotation.x=s*.5;
 const b=Math.abs(Math.cos(ph))*.05*amt;u.torso.position.y=1.38+b;u.head.position.y=2.12+b;u.head.rotation.y=Math.sin(ph*.23)*.15;}
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,V=(x,y,z)=>new THREE.Vector3(x,y,z);
// ---------------- lights (morning, cold room)
const hemi=new THREE.HemisphereLight(0xbcd2ff,0x5a4a3a,0.45);scene.add(hemi);scene.add(new THREE.AmbientLight(0xffffff,0.15));
const sun=new THREE.DirectionalLight(0xffe2b8,2.3);sun.position.set(260,180,60);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.radius=7;sun.shadow.blurSamples=16;
const sc=sun.shadow.camera;sc.left=-60;sc.right=60;sc.top=60;sc.bottom=-60;sc.near=50;sc.far=700;sun.shadow.bias=-0.0004;scene.add(sun);scene.add(sun.target);const rim=new THREE.DirectionalLight(0xa9c4ff,.9);const fill=new THREE.DirectionalLight(0xffd8b0,.35);fill.position.set(-120,60,220);scene.add(fill);rim.position.set(-200,120,-180);scene.add(rim);
// ---------------- room (cm)
const AN=renderer.capabilities.getMaxAnisotropy();
const [plankTex,plankBump]=(()=>{const S=1024,c=document.createElement('canvas'),bc=document.createElement('canvas');c.width=c.height=bc.width=bc.height=S;const g=c.getContext('2d'),gb=bc.getContext('2d');gb.fillStyle='#808080';gb.fillRect(0,0,S,S);
 const W=128,cols=[[150,104,68],[142,97,62],[158,111,73],[146,100,64],[136,92,58],[154,108,70],[148,102,66],[140,95,60]];
 for(let i=0;i<8;i++){const [r,gg,bb]=cols[i];g.fillStyle=`rgb(${r},${gg},${bb})`;g.fillRect(i*W,0,W,S);
  for(let k=0;k<70;k++){const x=i*W+rnd()*W,w=.6+rnd()*2.2,a=.04+rnd()*.09,ph=rnd()*6;g.strokeStyle=`rgba(${70+rnd()*20},${40+rnd()*15},${22},${a})`;g.lineWidth=w;g.beginPath();for(let y=0;y<=S;y+=16){const xx=x+Math.sin(y*.012+ph)*3+Math.sin(y*.05+ph*2)*.8;y?g.lineTo(xx,y):g.moveTo(xx,y);}g.stroke();}
  for(let k=0;k<2;k++){const cx=i*W+20+rnd()*(W-40),cy=rnd()*S;const gr=g.createRadialGradient(cx,cy,0,cx,cy,10+rnd()*8);gr.addColorStop(0,'rgba(80,48,26,.55)');gr.addColorStop(1,'rgba(80,48,26,0)');g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy,9,16,0,0,7);g.fill();}
  const end=(i*389)%S;
  g.fillStyle='rgba(55,33,18,.75)';g.fillRect(i*W,0,3,S);g.fillRect(i*W,end,W,3);gb.fillStyle='#202020';gb.fillRect(i*W,0,3,S);gb.fillRect(i*W,end,W,3);
  gb.fillStyle='rgba(150,150,150,.25)';gb.fillRect(i*W+3,0,W-6,S);}
 const t=new THREE.CanvasTexture(c),tb=new THREE.CanvasTexture(bc);for(const x of [t,tb]){x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(3,3);x.anisotropy=AN;}t.colorSpace=THREE.SRGBColorSpace;return [t,tb];})();
const floor=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({map:plankTex,bumpMap:plankBump,bumpScale:.6,roughness:.62,envMapIntensity:.3}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);

const wallM=MM(0xdfe3e6);
for(const [x0,x1,y0,y1] of [[-250,1,0,260],[79,250,0,260],[1,79,203,260]]){const w=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,y1-y0),wallM);w.position.set((x0+x1)/2,(y0+y1)/2,-160);w.receiveShadow=true;scene.add(w);}
{const jm=MM(0xdfe3e6);for(const x of [1,79]){const j=new THREE.Mesh(new THREE.PlaneGeometry(12,203),jm);j.rotation.y=Math.PI/2;j.position.set(x,101.5,-166);scene.add(j);}}
const wL=new THREE.Mesh(new THREE.PlaneGeometry(500,260),wallM);wL.position.set(-200,130,0);wL.rotation.y=Math.PI/2;wL.receiveShadow=true;scene.add(wL);
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({color:0xeef0f2,emissive:0x6a6e74,emissiveIntensity:.6}));ceil.position.y=250;ceil.rotation.x=Math.PI/2;scene.add(ceil);
const lampBase=new THREE.Mesh(new THREE.CylinderGeometry(18,18,3,32),MM(0xffffff));lampBase.position.set(0,248,-20);scene.add(lampBase);
const lampRing=new THREE.Mesh(new THREE.TorusGeometry(16,1.2,8,32),MM(0xb9bec4));lampRing.rotation.x=Math.PI/2;lampRing.position.set(0,246.5,-20);scene.add(lampRing);
// window (light source side, +x wall)
const wR=new THREE.Group();scene.add(wR);
const winGlow=new THREE.Mesh(new THREE.PlaneGeometry(120,110),new THREE.MeshBasicMaterial({color:0xfff1d6}));winGlow.position.set(199,150,-40);winGlow.rotation.y=-Math.PI/2;scene.add(winGlow);
// ---------------- bed
const bedFrame=new THREE.Mesh(new THREE.BoxGeometry(150,30,210),MM(0x6e4b33));bedFrame.position.set(0,15,0);bedFrame.castShadow=true;bedFrame.receiveShadow=true;scene.add(bedFrame);
const head=new THREE.Mesh(new THREE.BoxGeometry(150,70,6),MM(0x5e3f2a));head.position.set(0,65,-107);head.castShadow=true;scene.add(head);
const matt=new THREE.Mesh(new THREE.BoxGeometry(140,18,200),MM(0xf3efe6));matt.position.set(0,39,0);matt.castShadow=true;matt.receiveShadow=true;scene.add(matt);
// sheet surface with folds (heightfield). Flat working patch around hero (x -18..26, z -62..-24)
function sheetH(x,z){const inPatch=Math.exp(-Math.pow(Math.max(0,Math.abs(x-4)-20)/6,2)-Math.pow(Math.max(0,Math.abs(z+43)-17)/6,2));
  const folds=1.6*Math.sin(x*.21+z*.05)*Math.sin(z*.13)+1.1*Math.sin(x*.47+1.3)+ .6*Math.sin(z*.41+x*.17);
  return Math.max(0,folds+1.4)*(1-inPatch*.97)*(1-clamp((z+24)/5));}
const sg=new THREE.PlaneGeometry(140,140,150,150);sg.rotateX(-Math.PI/2);
{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-30;p.setZ(i,z);p.setY(i,48.2+sheetH(x,z));}sg.computeVertexNormals();}
// fabric texture
function fabricTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#f4f0e6';g.fillRect(0,0,256,256);
 for(let i=0;i<256;i+=4){g.fillStyle=i%8?'rgba(0,0,0,.035)':'rgba(255,255,255,.22)';g.fillRect(i,0,2,256);g.fillRect(0,i,256,2);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(40,40);t.anisotropy=AN;t.colorSpace=THREE.SRGBColorSpace;return t;}
const sheet=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({map:fabricTex(),roughness:.95,color:0xffffff}));sheet.receiveShadow=true;sheet.castShadow=true;scene.add(sheet);
// woven threads in the working patch ("logs")
const thM=new THREE.MeshStandardMaterial({color:0xf6f1e4,roughness:.9});
const TH=new THREE.Group();scene.add(TH);
const SP=.62,TR=.24;
for(let x=-16;x<=24;x+=SP){const c=new THREE.Mesh(new THREE.CylinderGeometry(TR,TR,40,7),thM);c.rotation.x=Math.PI/2;c.position.set(x,48.2+TR*.9+(Math.round(x/SP)%2?.08:0),-43);c.castShadow=true;c.receiveShadow=true;TH.add(c);}
for(let z=-62;z<=-24;z+=SP){const c=new THREE.Mesh(new THREE.CylinderGeometry(TR*.95,TR*.95,42,7),thM);c.rotation.z=Math.PI/2;c.position.set(4,48.2+TR*.6+(Math.round(z/SP)%2?.0:.1),z);c.castShadow=true;c.receiveShadow=true;TH.add(c);}
// fuzz fibres
for(let k=0;k<120;k++){const f=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.6+rnd()*.8,4),thM);f.position.set(-14+rnd()*36,48.8+rnd()*.3,-60+rnd()*34);f.rotation.set(rnd()*3,rnd()*3,rnd()*3);TH.add(f);}
// pillow (white cliff)
const pg=new THREE.SphereGeometry(1,48,24);pg.scale(36,9,22);const pillow=new THREE.Mesh(pg,new THREE.MeshStandardMaterial({color:0xfbfbf8,roughness:.9}));pillow.position.set(-6,56,-82);pillow.castShadow=true;pillow.receiveShadow=true;scene.add(pillow);
// blanket with big folds from z=-28 to 100
const bgG=new THREE.PlaneGeometry(150,130,110,110);bgG.rotateX(-Math.PI/2);
{const p=bgG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)+37;p.setZ(i,z);const edge=clamp((z+28)/6);
 let h=3.5+2.6*Math.sin(x*.11+z*.07)+1.8*Math.sin(z*.19+1)+1.2*Math.sin(x*.31);h=Math.max(1.6,h);
 const lip=Math.exp(-Math.pow((z+26)/3.2,2))*3.2; // rolled edge = cave
 p.setY(i,48.4+edge*(h)+lip);}bgG.computeVertexNormals();}
const blanket=new THREE.Mesh(bgG,new THREE.MeshStandardMaterial({color:0x8fa7c9,roughness:.95,side:THREE.DoubleSide}));blanket.castShadow=true;blanket.receiveShadow=true;scene.add(blanket);
// hanging blanket side
const hgG=new THREE.PlaneGeometry(130,44,90,24);{const p=hgG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const d=(22-y)/44;p.setZ(i,1.2+d*(1.4*Math.sin(x*.19)+.8*Math.sin(x*.47+1.1))+ (1-d)*0);}hgG.computeVertexNormals();}
const hang=new THREE.Mesh(hgG,new THREE.MeshStandardMaterial({color:0x8fa7c9,roughness:.95,side:THREE.DoubleSide}));hang.position.set(77.2,29,37);hang.rotation.y=Math.PI/2;hang.receiveShadow=true;scene.add(hang);
// hair strand (thick as a finger)
const hc=new THREE.CatmullRomCurve3([V(-12,48.5,-50),V(-4,48.45,-47),V(3,48.5,-50.5),V(9,48.45,-46),V(17,48.6,-49),V(26,48.7,-44)]);
const hair=new THREE.Mesh(new THREE.TubeGeometry(hc,120,.16,8,false),new THREE.MeshStandardMaterial({color:0x4a2e1c,roughness:.35,metalness:.1}));hair.castShadow=true;scene.add(hair);
// nightstand + water glass
const ns=new THREE.Mesh(new THREE.BoxGeometry(45,48,40),MM(0x7a5a40));ns.position.set(-105,24,-85);ns.castShadow=true;ns.receiveShadow=true;scene.add(ns);
const glass=new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.2,11,32,1,true),new THREE.MeshStandardMaterial({color:0xddeeff,transparent:true,opacity:.35,roughness:.05,metalness:.1,side:THREE.DoubleSide}));glass.position.set(-100,53.5,-82);scene.add(glass);
const water=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.15,7,32),new THREE.MeshStandardMaterial({color:0x9cc9f0,transparent:true,opacity:.55,roughness:.05}));water.position.set(-100,51.5,-82);scene.add(water);
// lab fridge fallen on floor + gas
const fr=new THREE.Group();const fb=new THREE.Mesh(new THREE.BoxGeometry(55,85,55),MM(0xe8ecef));fb.castShadow=true;fr.add(fb);
const fd=new THREE.Mesh(new THREE.BoxGeometry(2,80,52),MM(0xd5dadf));fd.position.set(-29,0,0);fd.rotation.y=-.35;fr.add(fd);
const fl=new THREE.Mesh(new THREE.BoxGeometry(1,8,30),new THREE.MeshBasicMaterial({color:0x3ad06a}));fl.position.set(-28,30,0);fr.add(fl);
const hz=new THREE.Mesh(new THREE.BoxGeometry(10,6,1),MM(0xf2c23a));hz.position.set(0,20,27.6);fr.add(hz);
fr.rotation.z=-Math.PI/2;fr.position.set(150,28,-120);fr.rotation.y=.4;scene.add(fr);
const FEET=[];{const fm=new THREE.MeshStandardMaterial({color:0x2c2c30,roughness:.5,metalness:.3}),sm=new THREE.MeshStandardMaterial({color:0x9a9ca2,roughness:.35,metalness:.8});
 const kp=new THREE.Mesh(new THREE.BoxGeometry(8,1,50),MM(0x8a8e95));kp.position.set(22,-42.9,0);fr.add(kp);
 for(const z of [-21,21])for(const x of [-20,25.2]){const st=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,2.6,12),sm);st.position.set(x,-43.8,z);fr.add(st);const ft=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.5,1.6,24),fm);ft.position.set(x,-45.6,z);ft.castShadow=true;fr.add(ft);FEET.push(ft);}}
fr.updateMatrixWorld(true);const FOOT=new THREE.Vector3();FEET[3].getWorldPosition(FOOT);
const gasTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(170,255,190,.55)');gr.addColorStop(1,'rgba(170,255,190,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const gas=[];for(let k=0;k<70;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:gasTex,transparent:true,depthWrite:false,opacity:.5}));const r=15+rnd()*35;s.scale.set(r,r,1);s.userData={x0:150+(rnd()-.5)*40,z0:-120+(rnd()-.5)*40,dx:-(60+rnd()*200),dz:(rnd()-.2)*180,y:10+rnd()*90,ph:rnd()*6};scene.add(s);gas.push(s);}
// spider: cephalothorax + abdomen, 8 two-segment legs with a real gait
const spider=new THREE.Group();const SPL=[];
{const bm=new THREE.MeshStandardMaterial({color:0x2a1c13,roughness:.55});const dm=new THREE.MeshStandardMaterial({color:0x5a3c27,roughness:.6});const em=new THREE.MeshStandardMaterial({color:0x050505,roughness:.08,metalness:.4});
 const ab=new THREE.Mesh(new THREE.SphereGeometry(1,20,16),bm);ab.scale.set(.95,.78,1.3);ab.position.set(0,1.05,-1.35);ab.castShadow=true;spider.add(ab);
 for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),dm);c.scale.set(1.6-k*.25,.35,.7);c.position.set(0,1.78-k*.07,-.85-k*.45);c.rotation.x=-.35-k*.1;spider.add(c);}
 const ce=new THREE.Mesh(new THREE.SphereGeometry(.62,18,14),bm);ce.scale.set(1,.68,1.15);ce.position.set(0,.95,.25);ce.castShadow=true;spider.add(ce);
 for(const x of [-.16,.16]){const e=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),em);e.position.set(x,1.22,.88);spider.add(e);}
 for(const x of [-.36,-.27,.27,.36]){const e=new THREE.Mesh(new THREE.SphereGeometry(.065,8,6),em);e.position.set(x,1.3,.7);spider.add(e);}
 for(const x of [-.13,.13]){const f=new THREE.Mesh(new THREE.CapsuleGeometry(.08,.22,3,6),bm);f.position.set(x,.68,.92);f.rotation.x=.5;spider.add(f);}
 const lm=new THREE.MeshStandardMaterial({color:0x24170f,roughness:.6});
 for(let s=-1;s<=1;s+=2)for(let k=0;k<4;k++){const a=new THREE.Mesh(new THREE.CylinderGeometry(.1,.08,1,7),lm),b=new THREE.Mesh(new THREE.CylinderGeometry(.08,.03,1,7),lm);a.castShadow=b.castShadow=true;spider.add(a);spider.add(b);SPL.push({s,k,a,b});}
 spider.scale.setScalar(1.05);scene.add(spider);}
const _up=new THREE.Vector3(0,1,0);
function seg(m,p,q){const d=q.clone().sub(p);const L=d.length();m.position.copy(p).add(q).multiplyScalar(.5);m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(_up,d.normalize());}
function spiderPose(t,speed){
 for(const L of SPL){const yaw=(L.k-1.5)*0.52;const ox=L.s*Math.cos(yaw),oz=-Math.sin(yaw)*1.0;
  const grp=(L.k+(L.s>0?1:0))%2;const ph=t*speed*6+grp*Math.PI;const lift=Math.max(0,Math.sin(ph))*.45*Math.min(1,speed*3);const sw=Math.cos(ph)*.38*Math.min(1,speed*3);
  const H=V(L.s*.5,.95,.42-L.k*.24);const F=V(H.x+ox*2.9,0+lift,H.z+oz*2.9*1.15+sw);const K=V(H.x+ox*1.45,2.05+lift*.5,H.z+oz*1.45+sw*.5);
  seg(L.a,H,K);seg(L.b,K,F);}}
// hero 3cm
const hero=makePerson(0xe23a2c,0x22314f);hero.rotation.order='YXZ';const HS=3/2.45;hero.scale.setScalar(HS);scene.add(hero);
const breath=[];{const bt=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);})();
 for(let k=0;k<6;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bt,transparent:true,depthWrite:false,opacity:0}));scene.add(s);breath.push(s);}}

// ======================= CH.2 additions =======================
function blH(x,z){const edge=clamp((z+28)/6);let h=3.5+2.6*Math.sin(x*.11+z*.07)+1.8*Math.sin(z*.19+1)+1.2*Math.sin(x*.31);h=Math.max(1.6,h);const lip=Math.exp(-Math.pow((z+26)/3.2,2))*3.2;return 48.4+edge*h+lip;}
function hangX(z,y){const lx=37-z,ly=y-29;const d=clamp((22-ly)/44);return 77.2+1.2+d*(1.4*Math.sin(lx*.19)+.8*Math.sin(lx*.47+1.1));}
// woven threads on the hanging blanket where the hero climbs (z 12..24)
const THP=new THREE.Group();scene.add(THP);{const tm=new THREE.MeshStandardMaterial({color:0x9cb2d2,roughness:.9});const TRh=.26;const gH=new THREE.CylinderGeometry(TRh,TRh,1,7);
 for(let y=7.5;y<=50.5;y+=.62){const z0=11,z1=25;const m=new THREE.Mesh(gH,tm);m.scale.y=z1-z0;m.rotation.x=Math.PI/2;m.position.set(hangX(18,y)+TRh*.9+((Math.round(y/.62))%2?.07:0),y,(z0+z1)/2);m.castShadow=m.receiveShadow=true;THP.add(m);}
 for(let z=11;z<=25;z+=.62)for(let y=7.5;y<50.5;y+=3){const m=new THREE.Mesh(gH,tm);m.scale.y=3;m.position.set(hangX(z,y+1.5)+TRh*.55,y+1.5,z);m.castShadow=m.receiveShadow=true;THP.add(m);}
 for(let k=0;k<90;k++){const f=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.5+rnd()*.9,4),tm);const z=11+rnd()*14,y=8+rnd()*42;f.position.set(hangX(z,y)+.55,y,z);f.rotation.set(rnd()*3,rnd()*3,rnd()*3);THP.add(f);}}
// floor clutter near the landing
{const cm=new THREE.MeshStandardMaterial({color:0xc9a46a,roughness:.8});for(let k=0;k<14;k++){const c=new THREE.Mesh(new THREE.DodecahedronGeometry(.25+rnd()*.45,0),cm);c.position.set(80+rnd()*18,.25,4+rnd()*26);c.rotation.set(rnd()*3,rnd()*3,rnd()*3);c.scale.y=.6;c.castShadow=true;scene.add(c);}
 const coin=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,.16,40),new THREE.MeshStandardMaterial({color:0xc8a24a,metalness:.85,roughness:.3}));coin.position.set(89,.08,9);coin.castShadow=true;scene.add(coin);
 const pin=new THREE.Mesh(new THREE.TorusGeometry(2.2,.09,6,40,Math.PI*1.1),new THREE.MeshStandardMaterial({color:0x222222,metalness:.7,roughness:.35}));pin.rotation.x=-Math.PI/2;pin.position.set(93,.1,26);scene.add(pin);}
// water: leak trail from the fridge, puddle, droplets
const WM=new THREE.MeshPhysicalMaterial({color:0xcfe6ff,transparent:true,opacity:.42,roughness:.04,metalness:.05,clearcoat:1,clearcoatRoughness:.03,depthWrite:false});
{const blobPts=(rx,rz,sd)=>{const a=[];const N=72;for(let i=0;i<=N;i++){const q=i/N*Math.PI*2;const r=1+.16*Math.sin(3*q+sd)+.09*Math.sin(5*q+2*sd)+.05*Math.sin(9*q+sd*3);a.push(new THREE.Vector3(Math.cos(q)*r*rx,0,Math.sin(q)*r*rz));}return a;};
 const blobG=(rx,rz,sd)=>{const sh=new THREE.Shape();const N=72;for(let i=0;i<=N;i++){const q=i/N*Math.PI*2;const r=1+.16*Math.sin(3*q+sd)+.09*Math.sin(5*q+2*sd)+.05*Math.sin(9*q+sd*3);const x=Math.cos(q)*r*rx,z=Math.sin(q)*r*rz;i?sh.lineTo(x,z):sh.moveTo(x,z);}const g=new THREE.ShapeGeometry(sh,12);g.rotateX(Math.PI/2);return g;};
 const PM=new THREE.MeshPhysicalMaterial({color:0xd8ecff,transparent:true,opacity:.3,roughness:.01,metalness:0,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.2,depthWrite:true,side:THREE.DoubleSide});
 const pd=new THREE.Mesh(blobG(11,7,.7),PM);pd.position.set(106,.05,-100);pd.rotation.y=.5;pd.receiveShadow=true;pd.renderOrder=1;scene.add(pd);
 const wet=new THREE.MeshStandardMaterial({color:0x2a160a,transparent:true,opacity:.28,roughness:.3,depthWrite:false});const rimM=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.55});
 for(const [rx,rz,sd,x,z,ry,y] of [[11,7,.7,106,-100,.5,.05],[18,2.6,2.1,103,-80,-1.76,.045],[4,1.8,4.2,100.5,-63,-2.0,.04]]){const st=new THREE.Mesh(blobG(rx*1.06,rz*1.12,sd),wet);st.position.set(x,.02,z);st.rotation.y=ry;st.renderOrder=0;scene.add(st);
  const ln=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(blobPts(rx,rz,sd)),rimM);ln.position.set(x,y+.02,z);ln.rotation.y=ry;scene.add(ln);}
 const tr=new THREE.Mesh(blobG(18,2.6,2.1),PM);tr.position.set(103,.045,-80);tr.rotation.y=-1.76;tr.renderOrder=2;scene.add(tr);
 const tr2=new THREE.Mesh(blobG(4,1.8,4.2),PM);tr2.position.set(100.5,.04,-63);tr2.rotation.y=-2.0;tr2.renderOrder=3;scene.add(tr2);}
const drops=[];{const D=[[97.25,-56.8,.55],[99.0,-58.6,.4],[95.6,-58.2,.3],[98.6,-55.2,.35],[100.2,-60.0,.5],[101.4,-57.4,.28]];for(const [x,z,r] of D){const d=new THREE.Mesh(new THREE.SphereGeometry(r,48,24),WM);d.scale.y=.72;d.position.set(x,r*.72*.92,z);d.castShadow=true;scene.add(d);drops.push(d);}}
// dust motes
const motes=[];{const mt=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,250,235,.9)');gr.addColorStop(1,'rgba(255,250,235,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);})();
 for(let k=0;k<40;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:mt,transparent:true,depthWrite:false,opacity:.0}));s.scale.setScalar(.25+rnd()*.35);s.userData={x:74+rnd()*14,z:10+rnd()*16,y0:60+rnd()*12,v:.6+rnd()*.9,ph:rnd()*6};scene.add(s);motes.push(s);}}
// ground beetle in the dark (same detail level as the CH.1 spider)
const cent=new THREE.Group();const BL=[],ANT=[];{const bm=new THREE.MeshStandardMaterial({color:0x2b2119,roughness:.32,metalness:.15});const dm=new THREE.MeshStandardMaterial({color:0x17110c,roughness:.4});const lm=new THREE.MeshStandardMaterial({color:0x3a2c20,roughness:.55});const em=new THREE.MeshStandardMaterial({color:0x050505,roughness:.15});
 const mkb=(g,m,sx,sy,sz,x,y,z)=>{const o=new THREE.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=true;cent.add(o);return o;};
 const ABD=mkb(new THREE.SphereGeometry(1,24,16),bm,.82,.46,1.22,0,.62,-.6);window._ABD=ABD;
 mkb(new THREE.SphereGeometry(1,20,14),bm,.6,.34,.46,0,.62,.62);
 mkb(new THREE.SphereGeometry(1,16,12),bm,.34,.26,.32,0,.56,1.12);
 for(const x of [-.24,.24])mkb(new THREE.SphereGeometry(.09,10,8),em,1,1,1,x,.66,1.24);
 for(const sd of [-1,1]){const m=mkb(new THREE.ConeGeometry(.05,.32,6),dm,1,1,1,sd*.1,.48,1.44);m.rotation.set(Math.PI/2,0,-sd*.5);
  const a=new THREE.Mesh(new THREE.CylinderGeometry(.025,.02,1,5),lm),b2=new THREE.Mesh(new THREE.CylinderGeometry(.02,.012,1,5),lm);cent.add(a);cent.add(b2);ANT.push({sd,a,b:b2});}
 for(const sd of [-1,1])for(let k=0;k<3;k++){const a=new THREE.Mesh(new THREE.CylinderGeometry(.07,.055,1,7),lm),b2=new THREE.Mesh(new THREE.CylinderGeometry(.05,.022,1,7),lm);a.castShadow=b2.castShadow=true;cent.add(a);cent.add(b2);BL.push({sd,k,a,b:b2});}
 cent.scale.setScalar(1.25);scene.add(cent);}
function centPose(t,head,dir,o){o=o||{};const sw=o.sweep||0,lift=o.lift||0;
 for(const A of ANT){const ph=t*3.1+(A.sd>0?0:1.7);const sx=A.sd*.5+sw*.35+Math.sin(ph)*.12,mid=V(sx,1.05+Math.sin(ph*1.3)*.06,1.85),tip=V(A.sd*.78+sw*.75+Math.sin(ph+.6)*.25,.95+Math.sin(ph*.9)*.15,2.45);seg(A.a,V(A.sd*.14,.7,1.3),mid);seg(A.b,mid,tip);}
 window._ABD.rotation.x=-.45*lift;window._ABD.position.y=.62+.28*lift;
 if(o.still){t=o.still;}
 cent.position.copy(head);cent.position.y=Math.abs(Math.sin(t*9))*.04;cent.rotation.y=Math.atan2(dir.x,dir.z);
 for(const L of BL){const zk=[.55,.2,-.2][L.k];const grp=(L.k%2===0)===(L.sd>0)?0:Math.PI;const ph=t*9+grp;const sw=Math.sin(ph);const lift=Math.max(0,Math.cos(ph))*.25;
  const H=V(L.sd*.36,.5,zk),K=V(L.sd*1.05,.95+lift,zk+[.35,0,-.35][L.k]+sw*.15),F=V(L.sd*1.7,lift*.6,zk+[.85,.05,-.95][L.k]+sw*.35);seg(L.a,H,K);seg(L.b,K,F);}}
const doorL=new THREE.PointLight(0xffc27a,0,220,1.2);doorL.position.set(40,3,-150);scene.add(doorL);const doorS=new THREE.Mesh(new THREE.PlaneGeometry(80,1.4),new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0}));doorS.position.set(40,.7,-159.4);scene.add(doorS);
const camL=new THREE.PointLight(0xffe2c4,.9,30,1.4);scene.add(camL);
const hallS=new THREE.SpotLight(0xffd6a0,0,420,.5,.7,1.1);hallS.position.set(40,150,-205);hallS.target.position.set(75,0,-95);hallS.castShadow=true;hallS.shadow.mapSize.set(2048,2048);hallS.shadow.bias=-.0005;scene.add(hallS);scene.add(hallS.target);
const darkL=new THREE.PointLight(0x7aa0ff,0,60,1.6);darkL.position.set(112,6,-74);scene.add(darkL);
// ---------------- soft room environment for reflections (water, clay sheen)
{const es=new THREE.Scene();const sg=new THREE.SphereGeometry(100,32,16);const cols=[];const pp=sg.attributes.position;
 for(let i=0;i<pp.count;i++){const y=pp.getY(i)/100;const c=new THREE.Color().setRGB(.55+.35*Math.max(0,y),.52+.33*Math.max(0,y),.5+.38*Math.max(0,y));if(y<0)c.setRGB(.35,.25,.18);cols.push(c.r,c.g,c.b);}
 sg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));es.add(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 const wq=new THREE.Mesh(new THREE.PlaneGeometry(60,50),new THREE.MeshBasicMaterial({color:0xfff4e0}));wq.position.set(95,30,-20);wq.lookAt(0,0,0);es.add(wq);
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,.02).texture;}
// ---------------- clay / diorama surface pass
const clayN=(()=>{const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');const im=g.createImageData(S,S);
 const f=(x,y)=>Math.sin(x*.11+Math.sin(y*.07)*2)+Math.sin(y*.13+Math.sin(x*.05)*2)+.6*Math.sin((x+y)*.31)+.35*(rnd()-.5);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const v=128+22*f(x,y);const i=(y*S+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
// ---------------- props (CH.3 room dressing, cm units)
{let ps=77;const R=()=>{ps=(ps*16807)%2147483647;return (ps-1)/2147483646;};
 const SM=(c,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const add=(o,cs=true)=>{o.traverse(k=>{if(k.isMesh){k.castShadow=cs;k.receiveShadow=true;}});scene.add(o);return o;};
 // walls: baseboards + right wall under window
 const bbM=SM(0xf1ede6,.55);
 for(const [x0,x1] of [[-250,-4],[84,250]]){const bb1=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,9,1.6),bbM);bb1.position.set((x0+x1)/2,4.5,-159.2);add(bb1,false);}
 const bb2=new THREE.Mesh(new THREE.BoxGeometry(1.6,9,500),bbM);bb2.position.set(-199.2,4.5,0);add(bb2,false);
 const wRb=new THREE.Mesh(new THREE.PlaneGeometry(320,92),MM(0xdfe3e6));wRb.position.set(200,46,0);wRb.rotation.y=-Math.PI/2;wRb.receiveShadow=true;scene.add(wRb);
 const bb3=new THREE.Mesh(new THREE.BoxGeometry(1.6,9,320),bbM);bb3.position.set(199.2,4.5,0);add(bb3,false);
 // wall outlet + plugged charger cable
 const op=new THREE.Group();const plate=new THREE.Mesh(new THREE.BoxGeometry(8.6,8.6,.8),SM(0xf6f4ef,.4));op.add(plate);
 const cup=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.5,32),SM(0xe9e6df,.45));cup.rotation.x=Math.PI/2;cup.position.z=.5;op.add(cup);
 const plug=new THREE.Mesh(new THREE.BoxGeometry(3.4,4.2,3.2),SM(0xfafafa,.35));plug.position.set(0,0,2.2);op.add(plug);
 op.position.set(92,24,-159.4);add(op);
 const cab=new THREE.CatmullRomCurve3([V(92,22,-155.5),V(92,10,-154.6),V(91.5,1.2,-153),V(89,.3,-146),V(84,.3,-132),V(83.5,.3,-118),V(87,.3,-104),V(91.5,.3,-95),V(93,.3,-88),V(91,.3,-80),V(88.5,.3,-72),V(89.5,.3,-64)]);
 const cable=new THREE.Mesh(new THREE.TubeGeometry(cab,220,.3,10,false),SM(0xf4f4f2,.45));add(cable);
 const cn=new THREE.Group();const boot=new THREE.Mesh(new THREE.CylinderGeometry(.34,.45,2.2,14),SM(0xf4f4f2,.45));boot.rotation.x=Math.PI/2;cn.add(boot);
 const hd=new THREE.Mesh(new THREE.BoxGeometry(1.25,.62,3),SM(0xf6f6f6,.4));hd.position.z=2.4;cn.add(hd);
 const usb=new THREE.Mesh(new THREE.BoxGeometry(.85,.3,.9),SM(0xc9ccd1,.25,.9));usb.position.z=4.3;cn.add(usb);
 cn.position.set(89.6,.62,-62.6);cn.rotation.y=-.12;add(cn);
 // pencil
 const pc=new THREE.Group();const pb=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,15.5,6),SM(0xf0b52a,.45));pc.add(pb);
 const pw=new THREE.Mesh(new THREE.ConeGeometry(.38,1.6,6,1,true),SM(0xe7c79b,.8));pw.position.y=-8.55;pw.rotation.x=Math.PI;pc.add(pw);
 const lead=new THREE.Mesh(new THREE.ConeGeometry(.12,.5,8),SM(0x2b2b2e,.35,.4));lead.position.y=-9.6;lead.rotation.x=Math.PI;pc.add(lead);
 const fer=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,1.1,16),SM(0xbfc3c8,.3,.85));fer.position.y=8.3;pc.add(fer);
 const er=new THREE.Mesh(new THREE.CylinderGeometry(.37,.37,.9,16),SM(0xe98a8a,.85));er.position.y=9.3;pc.add(er);
 pc.rotation.set(0,.9,Math.PI/2);pc.position.set(97,.38,-97);add(pc);
 // coin (500)
 const coin=new THREE.Group();const cd=new THREE.Mesh(new THREE.CylinderGeometry(1.32,1.32,.2,48),SM(0xcfd2d6,.28,.9));coin.add(cd);
 const rim2=new THREE.Mesh(new THREE.TorusGeometry(1.22,.05,6,48),SM(0xdfe2e6,.25,.9));rim2.rotation.x=Math.PI/2;rim2.position.y=.1;coin.add(rim2);
 coin.position.set(117,.1,-75);add(coin);
 // bottle cap (upside down)
 const capG=new THREE.CylinderGeometry(1.6,1.6,.65,24,1,true);{const p=capG.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i));const f=1+.06*Math.sign(Math.sin(a*21));p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f);}capG.computeVertexNormals();}
 const cap=new THREE.Group();const cw=new THREE.Mesh(capG,new THREE.MeshStandardMaterial({color:0xc4332e,roughness:.35,metalness:.5,side:THREE.DoubleSide}));cap.add(cw);
 const ctop=new THREE.Mesh(new THREE.CircleGeometry(1.6,32),SM(0xd9d9dc,.4,.6));ctop.rotation.x=-Math.PI/2;ctop.position.y=-.3;cap.add(ctop);
 cap.position.set(97.5,.34,-65);cap.rotation.z=.05;add(cap);
 // paper clip
 const clipC=new THREE.CurvePath();const L=[[0,0],[2.6,0],[2.6,.9],[-.1,.9],[-.1,.25],[2.1,.25],[2.1,.62],[.4,.62]];
 const pts=[];{const r=.32;const P=[V(-.3,0,0),V(2.9,0,0),V(2.9,1.05,0),V(-.55,1.05,0),V(-.55,.2,0),V(2.4,.2,0),V(2.4,.78,0),V(.3,.78,0)];
  const cc=new THREE.CatmullRomCurve3(P,false,'centripetal',.5);const clip=new THREE.Mesh(new THREE.TubeGeometry(cc,120,.055,6,false),SM(0xb9bec6,.25,.95));clip.rotation.x=-Math.PI/2;clip.position.set(115,.06,-93);clip.rotation.z=.6;add(clip);}
 // wooden toy block
 const blk=new THREE.Mesh(new THREE.BoxGeometry(3,3,3),SM(0x7fb3d5,.7));blk.position.set(124,1.5,-66);blk.rotation.y=.5;add(blk);
 for(const [dx,dz,c] of [[-1.2,1.2,0xe8d6a8]]){}
 // crumpled paper ball
 const pg=new THREE.IcosahedronGeometry(3.6,3);{const p=pg.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));const k=.78+.32*Math.abs(Math.sin(v.x*1.9+v.y*1.3)*Math.cos(v.z*1.7-v.x));v.multiplyScalar(k);p.setXYZ(i,v.x,v.y,v.z);}pg.computeVertexNormals();}
 const pball=new THREE.Mesh(pg,new THREE.MeshStandardMaterial({color:0xf2f0ea,roughness:.9,flatShading:true}));pball.position.set(128,3,-132);add(pball);
 // wooden chair far back (legs only visible at our scale)
 const ch=new THREE.Group();const wm=SM(0x8a5a3a,.6);for(const [x,z] of [[-20,-20],[20,-20],[-20,20],[20,20]]){const l=new THREE.Mesh(new THREE.BoxGeometry(3.6,45,3.6),wm);l.position.set(x,22.5,z);ch.add(l);}
 const seat=new THREE.Mesh(new THREE.BoxGeometry(46,3.5,46),wm);seat.position.y=46.5;ch.add(seat);
 for(const z of [-14,14]){const r=new THREE.Mesh(new THREE.BoxGeometry(40,2.2,2.2),wm);r.position.set(0,14,z);ch.add(r);}
 ch.position.set(-62,0,-118);ch.rotation.y=.25;add(ch);
 // dust bunnies
 const fM=new THREE.MeshStandardMaterial({color:0x9b9a98,roughness:1});const dM=new THREE.MeshStandardMaterial({color:0xa9a7a3,roughness:1,transparent:true,opacity:.85});
 const bun=(x,z,s)=>{const g=new THREE.Group();const core=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),dM);core.scale.set(s,s*.55,s*.8);core.position.y=s*.35;g.add(core);
  for(let k=0;k<70;k++){const f=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,s*(.5+R()*.9),3),fM);const a=R()*6.28,b=R()*1.4;f.position.set(Math.cos(a)*s*.7*R(),s*.35+Math.sin(b)*s*.3*R(),Math.sin(a)*s*.6*R());f.rotation.set(R()*3,R()*3,R()*3);g.add(f);}
  g.position.set(x,0,z);add(g,false);};
 bun(128,-98,2.2);bun(135,-88,1.4);bun(120,-150,3);bun(70,-154,2.4);bun(104,-104,1.3);bun(142,-108,2.8);
 // crumbs and grit
 const crM=[SM(0xc79352,.85),SM(0xb07a3e,.85),SM(0xe2c48e,.9)];const grM=SM(0x6e675e,.9);
 const keep=(x,z)=>{const segs=[[109.3,-82.8,113.3,-84.5],[101.9,-74.8,105.4,-80.6],[105.4,-80.6,107.5,-52]];for(const [a,b,c,d] of segs){const vx=c-a,vz=d-b,l=vx*vx+vz*vz;let u=((x-a)*vx+(z-b)*vz)/l;u=Math.max(0,Math.min(1,u));const dx=x-(a+u*vx),dz=z-(b+u*vz);if(dx*dx+dz*dz<12)return false;}return true;};
 let n=0;while(n<90){const a=R()*6.28,r=4+R()*26;const x=109+Math.cos(a)*r,z=-80+Math.sin(a)*r;if(!keep(x,z))continue;n++;
  const big=R()<.25;const s=big?.35+R()*.35:.08+R()*.14;const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),big?crM[n%3]:grM);m.scale.set(1,.6+R()*.5,.8+R()*.5);m.position.set(x,s*.4,z);m.rotation.set(R()*3,R()*3,R()*3);add(m,big);m.userData.y0=s*.4;(window._CR=window._CR||[]).push(m);}

 // door on back wall (x 0..80) with frame
 {const dm=SM(0xc9a27c,.55),tm=SM(0xf3efe8,.5);const DG=new THREE.Group();DG.position.set(1.2,0,-158.6);scene.add(DG);window._DOOR=DG;
  const door=new THREE.Mesh(new THREE.BoxGeometry(78,200,3.5),dm);door.position.set(39,101.2,0);door.castShadow=true;door.receiveShadow=true;DG.add(door);
  for(const [x,w] of [[-1.5,5],[81.5,5]]){const f=new THREE.Mesh(new THREE.BoxGeometry(w,206,2.4),tm);f.position.set(x,103,-158.2);add(f,false);}
  const top=new THREE.Mesh(new THREE.BoxGeometry(88,5,2.4),tm);top.position.set(40,206,-158.2);add(top,false);
  for(const y of [55,150])for(const x of [21,59]){const pn=new THREE.Mesh(new THREE.BoxGeometry(30,y>100?70:60,.8),SM(0xbd956f,.6));pn.position.set(x-1.2,y,2);DG.add(pn);}
  const knob=new THREE.Mesh(new THREE.SphereGeometry(2.6,20,14),SM(0xc9ccd1,.25,.9));knob.position.set(68.8,95,4.1);DG.add(knob);
  {const hm=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8,side:THREE.DoubleSide});const HG=new THREE.Group();scene.add(HG);
   const hf=new THREE.Mesh(new THREE.PlaneGeometry(140,90),hm(0xb08a63));hf.rotation.x=-Math.PI/2;hf.position.set(40,.05,-205);hf.receiveShadow=true;HG.add(hf);
   const hb=new THREE.Mesh(new THREE.PlaneGeometry(140,220),hm(0xf2e2c8));hb.position.set(40,110,-250);HG.add(hb);
   for(const x of [-30,110]){const w=new THREE.Mesh(new THREE.PlaneGeometry(90,220),hm(0xeedcc0));w.rotation.y=Math.PI/2;w.position.set(x,110,-205);HG.add(w);}
   const hc=new THREE.Mesh(new THREE.PlaneGeometry(140,90),hm(0xfff1dc));hc.rotation.x=Math.PI/2;hc.position.set(40,215,-205);HG.add(hc);
   const hl=new THREE.PointLight(0xffd9a8,1.6,260,1.2);hl.position.set(40,190,-205);HG.add(hl);
   const kb=new THREE.Mesh(new THREE.BoxGeometry(140,8,1),hm(0xe8e2d8));kb.position.set(40,4,-249.4);HG.add(kb);}}
 // potted plant in the corner
 {const g=new THREE.Group();const pot=new THREE.Mesh(new THREE.CylinderGeometry(15,11,26,32),SM(0xb9714f,.8));pot.position.y=13;g.add(pot);
  const soil=new THREE.Mesh(new THREE.CylinderGeometry(14,14,1,32),SM(0x3a2a1e,1));soil.position.y=25.6;g.add(soil);
  const lm=new THREE.MeshStandardMaterial({color:0x4f8a4a,roughness:.65,side:THREE.DoubleSide});
  for(let k=0;k<16;k++){const a=k/16*6.28+R()*.3,h=40+R()*45;const st=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,h,6),SM(0x5b7a3a,.7));const tilt=.25+R()*.3;st.position.set(Math.cos(a)*Math.sin(tilt)*h/2,26+Math.cos(tilt)*h/2,Math.sin(a)*Math.sin(tilt)*h/2);st.rotation.set(Math.sin(a)*tilt,0,-Math.cos(a)*tilt);g.add(st);
   const lf=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),lm);lf.scale.set(9,.6,5);lf.position.set(Math.cos(a)*Math.sin(tilt)*h,26+Math.cos(tilt)*h,Math.sin(a)*Math.sin(tilt)*h);lf.rotation.set(R()*.6,-a,-.4-R()*.5);g.add(lf);}
  g.position.set(178,0,-142);add(g);}
 // cardboard box + stacked books along back wall
 {const bx=new THREE.Mesh(new THREE.BoxGeometry(40,30,32),SM(0xc49a6c,.9));bx.position.set(-40,15,-140);bx.rotation.y=.15;add(bx);
  const tp=new THREE.Mesh(new THREE.BoxGeometry(41,.4,6),SM(0xd8c7a0,.6));tp.position.set(-40,30.2,-140);tp.rotation.y=.15;add(tp);
  const cols=[0x3d5a80,0xb44c43,0xe0c56e,0x4c7a5a];let y=0;for(let k=0;k<4;k++){const h=3+R()*2;const b=new THREE.Mesh(new THREE.BoxGeometry(24+R()*4,h,17+R()*3),SM(cols[k],.75));b.position.set(118,y+h/2,-150);b.rotation.y=(R()-.5)*.3;y+=h;add(b);}}
 // a hair strand
 const hp=[];let hx=84,hz=-110;for(let k=0;k<14;k++){hp.push(V(hx,.05,hz));hx+=1.6+Math.sin(k)*.6;hz+=Math.sin(k*.9)*1.3-.4;}
 add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp),80,.035,4),SM(0x1d1814,.5)),false);
}

scene.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(!m||!m.isMeshStandardMaterial||m.bumpMap||m.transparent)return;if(o===floor)return;m.bumpMap=clayN;m.bumpScale=.25;m.envMapIntensity=.35;m.roughness=Math.max(m.roughness,.62);m.needsUpdate=true;});
// ---------------- CH.4: 엄마의 발소리 (hero, mom, vacuum, cameras)
const NRM=V(-Math.cos(.4),0,Math.sin(.4)),TAN=V(Math.sin(.4),0,Math.cos(.4));
const HIDE=FOOT.clone().addScaledVector(NRM,2.0).addScaledVector(TAN,-2.6);HIDE.y=0;
const P1=HIDE.clone().addScaledVector(NRM,6.0);                       // 열린 바닥 (시작 위치)
const WALLP=FOOT.clone().addScaledVector(NRM,-1.55).addScaledVector(TAN,-12);WALLP.y=0; // 냉장고 바닥면(벽)에 등 붙인 자리
const DOORC=V(40,0,-158);
const P=(x,y,z)=>V(x,y,z);
const toward=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
// ---- mom footsteps: [time, foot(0=L,1=R), x, z]
const MS=[
 [T(0)+.5,1,45,-172],[T(0)+1.05,0,33,-149],[T(0)+1.75,1,47,-128],[T(0)+2.45,0,61,-123],
 [T(1)+0.9,1,80,-115],[T(1)+2.3,0,89,-105],
 [T(2)+0.9,1,95,-90],
 [T(5)+1.2,0,93,-98],
 [T(8)+0.5,0,95,-96],[T(8)+1.35,1,99.3,-86.3],
 [T(9)+1.3,1,93,-91],[T(9)+3.3,1,98.7,-87.7],
 [T(10)+0.35,0,80,-110],[T(10)+0.95,1,66,-121],[T(10)+1.55,0,52,-136],[T(10)+2.15,1,43,-151],[T(10)+2.75,0,38,-176],[T(10)+3.3,1,42,-182]];
const START=[[30,-196],[46,-190]];const SW=.42;
// yaw of each landing: from previous landing of the other foot toward this one (walking direction)
const MSY=MS.map((m,i)=>{let px=null,pz=null;for(let k=i-1;k>=0;k--){px=MS[k][2];pz=MS[k][3];break;}if(px===null){px=40;pz=-190;}
 let y=Math.atan2(m[2]-px,m[3]-pz);if(Math.hypot(m[2]-px,m[3]-pz)<6)y=null;return y;});
for(let i=0;i<MSY.length;i++)if(MSY[i]===null)MSY[i]=i?MSY[i-1]:0;
function footState(f,t){let last=null,next=null,li=-1;for(let i=0;i<MS.length;i++){if(MS[i][1]!==f)continue;if(MS[i][0]<=t){last=MS[i];li=i;}else{next=MS[i];var ni=i;break;}}
 const lp=last?V(last[2],0,last[3]):V(START[f][0],0,START[f][1]);let yaw=last?MSY[li]:Math.PI*.15;
 if(next&&t>next[0]-SW){const u=clamp((t-(next[0]-SW))/SW);const np=V(next[2],0,next[3]);const e=u*u*(3-2*u);
  const p=lp.clone().lerp(np,e);p.y=Math.sin(Math.PI*u)*7.5;const ny=MSY[ni];let dy=ny-yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;
  return {p,yaw:yaw+dy*e,pitch:-Math.sin(Math.PI*Math.min(1,u*1.3))*.35};}
 return {p:lp,yaw,pitch:0};}
// ---- mom geometry (clay)
const MOM=new THREE.Group();scene.add(MOM);
const momSkin=new THREE.MeshStandardMaterial({color:0xe6b493,roughness:.72}),pantsM=new THREE.MeshStandardMaterial({color:0x8a8d95,roughness:.92}),
 slipM=new THREE.MeshStandardMaterial({color:0xe7a9b6,roughness:.85,side:THREE.DoubleSide}),soleM=new THREE.MeshStandardMaterial({color:0xd9c2bb,roughness:.9});
const FT=[];for(let f=0;f<2;f++){const g=new THREE.Group();
 {const sh=new THREE.Shape();sh.moveTo(-3.6,-11.6);sh.quadraticCurveTo(0,-13.4,3.6,-11.6);sh.quadraticCurveTo(4.6,-4,5.1,4);sh.quadraticCurveTo(5.3,12.6,0,12.9);sh.quadraticCurveTo(-5.3,12.6,-5.1,4);sh.quadraticCurveTo(-4.6,-4,-3.6,-11.6);
  const sg=new THREE.ExtrudeGeometry(sh,{depth:.9,bevelEnabled:true,bevelThickness:.35,bevelSize:.4,bevelSegments:3,curveSegments:24});
  const sole=new THREE.Mesh(sg,soleM);sole.rotation.x=Math.PI/2;sole.position.y=1.25;g.add(sole);
  const bed=new THREE.Mesh(new THREE.ShapeGeometry(sh,24),slipM);bed.rotation.x=-Math.PI/2;bed.scale.set(.92,.92,1);bed.position.y=1.62;g.add(bed);}
 {const cap=new THREE.Mesh(new THREE.SphereGeometry(5.4,32,16,0,Math.PI,0,Math.PI/2),slipM);cap.scale.set(1,.82,1.85);cap.position.set(0,1.6,1.6);g.add(cap);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(5.4,.7,10,28,Math.PI),slipM);rim.scale.set(1,.82,1);rim.position.set(0,1.6,1.6);g.add(rim);}
 const foot=new THREE.Mesh(new THREE.CapsuleGeometry(3.3,13,6,16),momSkin);foot.rotation.x=Math.PI/2;foot.scale.set(1,1,.62);foot.position.set(0,3.4,-.6);g.add(foot);
 const ank=new THREE.Mesh(new THREE.CylinderGeometry(3.0,3.4,9,16),momSkin);ank.position.set(0,9.5,-6.2);g.add(ank);
 g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});MOM.add(g);
 const leg=new THREE.Mesh(new THREE.CylinderGeometry(6.0,5.6,1,24),pantsM);leg.castShadow=true;MOM.add(leg);
 const cuff=new THREE.Mesh(new THREE.TorusGeometry(6.4,1.4,8,20),pantsM);cuff.castShadow=true;MOM.add(cuff);FT.push({g,leg,cuff});}
function momPose(t){const S=[footState(0,t),footState(1,t)];const mid=S[0].p.clone().add(S[1].p).multiplyScalar(.5);mid.y=0;
 const yaw=(S[0].yaw+S[1].yaw)/2;const side=V(Math.cos(yaw),0,-Math.sin(yaw));
 for(let f=0;f<2;f++){const s=S[f],F=FT[f];F.g.position.copy(s.p);F.g.rotation.set(s.pitch,s.yaw,0,'YXZ');F.g.updateMatrixWorld(true);
  const ank=V(0,9.5,-6.0).applyMatrix4(F.g.matrixWorld);const hip=mid.clone().addScaledVector(side,f?9:-9);hip.y=92;
  seg(F.leg,ank.clone(),hip);F.cuff.visible=false;F.cuff.quaternion.copy(F.leg.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI/2));}
 MOM.visible=t>T(0)-.3&&t<T(10)+3.4;return S;}
// ---- door hinge
function doorOpen(t){const o=ease(clamp((t-T(0)+.25)/1.2));const c=ease(clamp((t-T(10)-3.35)/.5));return o*(1-c);}
// ---- landing events (shake, crumbs, expression)
const LANDS=MS.map(m=>({t:m[0],p:V(m[2],0,m[3])}));
// ---- robot vacuum (teaser)
const VAC=new THREE.Group();scene.add(VAC);{const dm=new THREE.MeshStandardMaterial({color:0x2a2c31,roughness:.45,metalness:.2}),tm=new THREE.MeshStandardMaterial({color:0x3a3d44,roughness:.35,metalness:.3});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(17,17,7.5,48),dm);body.position.y=4.6;VAC.add(body);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(16.2,16.6,.6,48),tm);top.position.y=8.6;VAC.add(top);
 const tur=new THREE.Mesh(new THREE.CylinderGeometry(4,4.2,2.2,32),dm);tur.position.set(0,10,-6);VAC.add(tur);
 const bump=new THREE.Mesh(new THREE.CylinderGeometry(17.3,17.3,4.5,48,1,true,-1.3,2.6),new THREE.MeshStandardMaterial({color:0x15161a,roughness:.6,side:THREE.DoubleSide}));bump.position.y=4.2;VAC.add(bump);
 const led=new THREE.Mesh(new THREE.SphereGeometry(.7,12,8),new THREE.MeshBasicMaterial({color:0x6dffb0}));led.position.set(0,9,14.5);VAC.add(led);
 const ll=new THREE.PointLight(0x6dffb0,0,60,1.5);ll.position.set(0,10,16);VAC.add(ll);VAC.userData.ll=ll;
 const brush=new THREE.Group();for(let k=0;k<3;k++){const a=new THREE.Mesh(new THREE.CylinderGeometry(.18,.08,7,5),new THREE.MeshStandardMaterial({color:0x111111}));a.rotation.z=Math.PI/2;a.position.x=3.5;const r=new THREE.Group();r.rotation.y=k*2.094;r.add(a);brush.add(r);}
 brush.position.set(11,.9,11);VAC.add(brush);VAC.userData.brush=brush;VAC.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});}
function vacPose(t){const u=clamp((t-T(11)+.6)/(END-T(11)+.6));const a=P(2,0,-127),b=P(54,0,-125);const p=a.clone().lerp(b,u);VAC.position.copy(p);VAC.rotation.y=toward(a,b);
 VAC.userData.brush.rotation.y=t*14;VAC.userData.ll.intensity=t>T(11)-.35?1.4:0;VAC.visible=t>T(11)-.35;}
// ---- hero
function heroState(t){
 const fd=toward(P1,DOORC),BL=.55,bl=tc=>ease(clamp((t-tc)/BL));
 if(t<T(2)+0.8) return {p:P1.clone(),ry:fd,anim:'Idle',lt:t*.8};
 if(t<T(3)+1.0) return {p:P1.clone(),ry:fd+.5*bl(T(2)+.8),anim:'Terrified',lt:t-T(2)+2.2,anim2:'Idle',lt2:t*.8,w:1-bl(T(2)+.8)};
 if(t<T(4)) return {p:P1.clone(),ry:fd+.5,anim:'Idle',lt:1.1+(t-T(3)-1)*.5,anim2:'Terrified',lt2:T(3)+1-T(2)+2.2,w:1-bl(T(3)+1)};
 if(t<T(5)) return {p:P1.clone(),ry:fd+.5+(toward(P1,P(150,0,-40))-fd-.5)*ease(clamp((t-T(4))/.6)),anim:'Idle',lt:1.1+(T(4)-T(3)-1)*.5+(t-T(4))*.9,choice:1};
 const run=1.7,out=Math.atan2(NRM.x,NRM.z),tr=toward(P1,WALLP);
 if(t<T(5)+run){const u=clamp((t-T(5))/run);return {p:P1.clone().lerp(WALLP,ease(u)),ry:tr,anim:'Walking',lt:(t-T(5))*1.9,anim2:'Idle',lt2:t*.9,w:1-ease(clamp((t-T(5))/.3))};}
 const ta=T(5)+run;let dr=out-tr;while(dr>Math.PI)dr-=2*Math.PI;while(dr<-Math.PI)dr+=2*Math.PI;
 const wallIn=ease(clamp((t-ta-.25)/.6));
 if(t<ta+.5){const u=ease(clamp((t-ta)/.5));return {p:WALLP.clone(),ry:tr+dr*u,anim:'Idle',lt:t*.6,anim2:'Walking',lt2:run*1.9+(t-ta)*1.9,w:1-ease(clamp((t-ta)/.35)),wall:wallIn};}
 if(t<T(8)+.3) return {p:WALLP.clone(),ry:out,anim:'Idle',lt:t*.6,wall:wallIn};
 if(t<T(9)+3.9) return {p:WALLP.clone(),ry:out,anim:'Terrified',lt:t-T(8)+1,anim2:'Idle',lt2:t*.6,w:1-bl(T(8)+.3),wall:1-bl(T(8)+.3)};
 const wb=ease(clamp((t-T(9)-4.1)/.6));
 if(t<T(11)+.4) return {p:WALLP.clone(),ry:out,anim:'Idle',lt:t*.5,anim2:'Terrified',lt2:T(9)+3.9-T(8)+1,w:1-bl(T(9)+3.9),wall:wb};
 const tv=ease(clamp((t-T(11)-.4)/1.2));
 return {p:WALLP.clone(),ry:out-.7*tv,anim:'Idle',lt:t*.5,wall:wb*(1-.75*tv)};}
// back flat on the wall: aim bones in world space (arms down-out-back, palms on wall, slight lean)
const _v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion();
function aimBone(b,c,dir,w){b.updateWorldMatrix(true,false);c.updateWorldMatrix(false,false);b.getWorldPosition(_v1);c.getWorldPosition(_v2);
 const cur=_v2.sub(_v1).normalize();const tg=cur.clone().lerp(dir,w).normalize();const q=new THREE.Quaternion().setFromUnitVectors(cur,tg);
 b.getWorldQuaternion(_q1);b.parent.getWorldQuaternion(_q2);b.quaternion.copy(_q2.invert().multiply(q.multiply(_q1)));b.updateWorldMatrix(false,true);}
function wallPose(w,t){const o=window.CHAR;if(!o||w<=.001)return;const g=n=>o.getObjectByName('mixamorig'+n);
 glbHero.updateMatrixWorld(true);const back=NRM.clone().negate(),up=V(0,1,0);
 const la=g('LeftArm'),ra=g('RightArm');la.getWorldPosition(_v1);ra.getWorldPosition(_v2);const sideL=_v1.clone().sub(_v2);sideL.y=0;sideL.normalize();
 const br=.5+.5*Math.sin(t*5.2);
 aimBone(g('Spine'),g('Spine2'),up.clone().addScaledVector(back,.08).normalize(),w);
 aimBone(g('Neck'),g('Head'),up.clone().addScaledVector(back,.1+.03*br).normalize(),w);
 for(const [s,sg] of [['Left',1],['Right',-1]]){const sd=sideL.clone().multiplyScalar(sg);
  aimBone(g(s+'Arm'),g(s+'ForeArm'),V(0,-1,0).addScaledVector(sd,.38).addScaledVector(back,.22).normalize(),w);
  aimBone(g(s+'ForeArm'),g(s+'Hand'),V(0,-.9,0).addScaledVector(sd,.25).addScaledVector(back,.4).normalize(),w);}
}
function faceState(t,hs){let eye=1,mouth=0;
 for(const L of LANDS){const d=t-L.t;if(d<0||d>2)continue;const dist=L.p.distanceTo(hs.p);if(dist>40)continue;const k=Math.exp(-d*1.6)*(1-dist/40);eye=Math.max(eye,1+.25*k);mouth=Math.max(mouth,k);}
 if(hs.anim==='Terrified'){eye=Math.max(eye,1.12);mouth=Math.max(mouth,.35);}
 if(hs.choice){eye=Math.max(eye,1.2);mouth=Math.max(mouth,.45);}
 if(t>T(7)&&t<T(7)+2.6){const u=(t-T(7))/2.6;mouth=Math.max(mouth,.9*Math.abs(Math.sin(u*Math.PI*3)));eye=Math.max(eye,1.1);}
 return {eye,mouth};}
// ---- cameras
const HH=()=>{const h=heroState(SHT).p.clone();h.y+=2.0;return h;};let SHT=0;
const WALLF=(n,s,y)=>{const b=WALLP.clone().addScaledVector(NRM,n).addScaledVector(TAN,s);b.y=y;return b;};
const dirD=DOORC.clone().sub(P1).normalize();
function shots(){const pb=(k,y)=>{const b=P1.clone().addScaledVector(dirD,k);b.y=y;return b;};
 return [
 [0,T(0),[[0,pb(-7.5,3.2).add(V(2.5,0,1)),pb(22,6.5),38,.6,.1],[1,pb(-6.5,2.9).add(V(2,0,1)),pb(22,7.5),35,.6,.1]]],
 [T(0),T(1),[[0,pb(-4,1.8).add(V(3.5,0,0)),P(40,30,-158),40,.6,.12],[1,pb(-4,1.6).add(V(3.5,0,0)),P(52,14,-125),36,.58,.12]]],
 [T(1),T(2),[[0,P(100,5,-80),P(84,12,-110),44,.62,.12],[1,P(101.5,4.2,-79),P(86,10,-108),42,.62,.12]]],
 [T(2),T(3),[[0,P(84,5,-58),P(101.4,5,-86.1),44,.6,.12],[1,P(85,4.6,-59),P(101.4,5,-86.1),42,.6,.12]]],
 [T(3),T(4),[[0,P1.clone().add(V(8.5,2.4,5.5)),P(94,11,-93),48,.64,.13],[1,P1.clone().add(V(9.2,2.6,6)),P(94,13,-93),48,.64,.13]]],
 [T(4),T(5),[[0,"F",HH,28,.5,.06],[1,"F2",HH,25,.5,.06]]],
 [T(5),T(6),[[0,P(100,2.4,-74),"H",34,.5,.07],[1,P(103,2.6,-76),"H",32,.5,.07]]],
 [T(6),T(7),[[0,WALLF(3.2,9,1.7),WALLF(.4,-1,1.5),32,.5,.06],[1,WALLF(3.0,8,1.6),WALLF(.4,-1,1.5),30,.5,.06]]],
 [T(7),T(8),[[0,WALLF(3.2,6,2.3),WALLF(.5,1.4,2.1),32,.5,.07],[1,WALLF(3.2,5.5,2.2),WALLF(.5,1.4,2.1),30,.5,.07]]],
 [T(8),T(9),[[0,WALLF(3,-11,2.2),WALLF(1.6,-.5,1.5),50,.62,.12],[1,WALLF(3,-10.5,2.1),WALLF(1.6,-.5,1.5),48,.62,.12]]],
 [T(9),T(10),[[0,P(103.1,12,-105.6),P(112,2.5,-94),42,.6,.12],[1,P(103.8,11,-104),P(112,2.5,-94),40,.6,.12]]],
 [T(10),T(11),[[0,WALLF(1.4,-2,1.9),P(48,16,-150),36,.6,.1],[1,WALLF(1.4,-2,1.9),P(44,22,-158),34,.6,.1]]],
 [T(11),END-4.6,[[0,P(104,7,-140),"V",40,.58,.12],[1,P(101,6,-138),"V",38,.58,.12]]],
 [END-4.6,END,[[0,WALLF(9,2,6),WALLF(0,-2,1),36,.55,.12],[1,P(170,80,-10),P(80,0,-105),44,.56,.18]]],
];}
let SH=null;
function camAt(t){if(!SH)SH=shots();SHT=t;let s=SH[SH.length-1];for(const x of SH){if(t>=x[0]&&t<x[1]){s=x;break;}}
 const u=clamp((t-s[0])/Math.max(.01,s[1]-s[0]));const K=s[2];let k=0;while(k<K.length-2&&u>K[k+1][0])k++;const a=K[k],b=K[k+1];const v=ease(clamp((u-a[0])/Math.max(.001,b[0]-a[0])));
 const hs=heroState(t);const hf=V(Math.sin(hs.ry),0,Math.cos(hs.ry));
 const RP=k=>k==="F"?hs.p.clone().addScaledVector(hf,7.5).add(V(1.2,2.5,0)):k==="F2"?hs.p.clone().addScaledVector(hf,6.5).add(V(.9,2.4,0)):k;
 const R=k=>typeof k==="function"?k():k==="H"?HH():k==="V"?VAC.position.clone().add(V(0,5,0)):k;
 const pa=RP(a[1]),pbb=RP(b[1]);
 return {p:pa.clone().lerp(pbb,v),q:R(a[2]).clone().lerp(R(b[2]),v),fov:lerp(a[3],b[3],v),band:lerp(a[4],b[4],v),bw:lerp(a[5],b[5],v)};}

// ---------------- composite (tilt-shift / macro DOF)
const GR=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const im=g.createImageData(256,256);for(let i=0;i<im.data.length;i+=4){const v=Math.floor(rnd()*255);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}g.putImageData(im,0,0);const big=document.createElement('canvas');big.width=W+512;big.height=H+512;const bg=big.getContext('2d');bg.fillStyle=bg.createPattern(c,'repeat');bg.fillRect(0,0,big.width,big.height);return big;})();
const out=document.getElementById('ts');const octx=out.getContext('2d');const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tctx=tmp.getContext('2d');
function blurPass(px,band,bw,soft){tctx.clearRect(0,0,W,H);tctx.filter=`blur(${px}px)`;tctx.drawImage(renderer.domElement,0,0,W,H);tctx.filter='none';tctx.globalCompositeOperation='destination-out';
 const g=tctx.createLinearGradient(0,0,0,H);const c=band,a=Math.max(0,c-bw-soft),b=Math.max(0,c-bw),d=Math.min(1,c+bw),e=Math.min(1,c+bw+soft);
 g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(a,'rgba(0,0,0,0)');g.addColorStop(b,'rgba(0,0,0,1)');g.addColorStop(d,'rgba(0,0,0,1)');g.addColorStop(e,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,0)');
 tctx.fillStyle=g;tctx.fillRect(0,0,W,H);tctx.globalCompositeOperation='source-over';octx.drawImage(tmp,0,0);}

const glbHero=new THREE.Group();scene.add(glbHero);let MX=null,ACT={},CUR=null;
if(window.FBXLoader){const L=new window.FBXLoader();const names=['Idle','Walking','Crawling','Kneeling_Idle','Crouch_Idle','Terrified','Climbing'];const clips={};let left=names.length;
 names.forEach(nm=>L.load('char/fbx/'+nm+'.fbx',o=>{const cl=o.animations[0];
  for(const tr of cl.tracks){if(/Hips\.position$/.test(tr.name)){const v=tr.values;const x0=v[0],z0=v[2];for(let i=0;i<v.length;i+=3){v[i]=x0;v[i+2]=z0;}}}
  clips[nm]=cl;
  if(nm==='Idle'){const bb=new THREE.Box3().setFromObject(o);const h=bb.max.y-bb.min.y;o.scale.multiplyScalar(3/h);o.position.y=-bb.min.y*3/h;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const ms=Array.isArray(m.material)?m.material:[m.material];ms.forEach(q=>{q.envMapIntensity=.45;if('roughness'in q)q.roughness=.75;if('metalness'in q)q.metalness=0;if('shininess'in q)q.shininess=8;});}});glbHero.add(o);MX=new THREE.AnimationMixer(o);window.CHAR=o;if(window.makeFace)window.FACE=window.makeFace(THREE,o);}
  if(--left===0){for(const k in clips)ACT[k]=MX.clipAction(clips[k]);setTimeout(()=>{window.GLB_READY=1;},2500);}}));}
let CB=null;const _wp=new THREE.Vector3();
function groundChar(gy){if(!window.CHAR)return;if(!CB){CB=[];window.CHAR.traverse(b=>{if(b.isBone&&/(Foot|ToeBase|Toe_End|Leg)$/.test(b.name)&&!/UpLeg/.test(b.name))CB.push(b);});}
 glbHero.updateMatrixWorld(true);let mn=1e9;for(const b of CB){b.getWorldPosition(_wp);if(_wp.y<mn)mn=_wp.y;}if(mn<1e8)glbHero.position.y+=gy+.09-mn;}
function charPose(name,lt,n2,lt2,w){if(!MX)return;if(!n2||w<=.001){n2=null;w=0;}if(w>=.999){name=n2;lt=lt2;n2=null;w=0;}
 for(const k in ACT){const A=ACT[k];if(k===name||k===n2){if(!A.isRunning())A.play();A.enabled=true;}else if(A.isRunning())A.stop();}
 const A=ACT[name];A.setEffectiveWeight(1-w);A.time=lt%A.getClip().duration;if(n2){const B=ACT[n2];B.setEffectiveWeight(w);B.time=lt2%B.getClip().duration;}MX.update(0);}
window._fb=function(t){renderFrame(t);const r=[];MOM.children.forEach((c,i)=>{c.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(c);r.push(i+':'+b.min.toArray().map(Math.round)+'/'+b.max.toArray().map(Math.round));});return r;};
window._who=function(){const r=[];scene.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'){const p=o.geometry.parameters;if(Math.abs(p.height-30)<1||Math.abs(p.depth-30)<1||Math.abs(p.width-30)<1){o.updateWorldMatrix(true,false);const b=new THREE.Box3().setFromObject(o);r.push([p.width,p.height,p.depth,b.min.toArray().map(Math.round),b.max.toArray().map(Math.round),o.parent&&o.parent.type].join(' '));}}});return r;};
window._coll=function(){const out=[];const st=[];const skip=new Set();
 const mark=o=>o&&o.traverse(m=>skip.add(m));mark(MOM);mark(VAC);mark(glbHero);
 scene.traverse(o=>{if(!o.isMesh||skip.has(o)||!o.visible)return;const g=o.geometry;if(g.type==='PlaneGeometry'||g.type==='ShapeGeometry'||g.type==='TubeGeometry')return;
  o.updateWorldMatrix(true,false);const b=new THREE.Box3().setFromObject(o);const s=b.getSize(new THREE.Vector3());if(s.x>300||s.z>300)return;if(b.max.y<1.5)return;st.push([o,b]);});
 const chk=(name,obj,t)=>{obj.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(obj);const pts=[];obj.traverse(m=>{if(!m.isMesh)return;m.geometry.computeBoundingBox();const gb=m.geometry.boundingBox;for(let i=0;i<27;i++){const p=new THREE.Vector3(gb.min.x+(gb.max.x-gb.min.x)*(i%3)/2,gb.min.y+(gb.max.y-gb.min.y)*(((i/3)|0)%3)/2,gb.min.z+(gb.max.z-gb.min.z)*((i/9)|0)/2);pts.push(p.applyMatrix4(m.matrixWorld));}});
 for(const [o,sb] of st){if(!sb.intersectsBox(b))continue;o.geometry.computeBoundingBox();const lb=o.geometry.boundingBox;const inv=o.matrixWorld.clone().invert();if(pts.some(p=>lb.containsPoint(p.clone().applyMatrix4(inv)))){const c=sb.getCenter(new THREE.Vector3()),z=sb.getSize(new THREE.Vector3());out.push([name,+t.toFixed(2),o.geometry.type,c.toArray().map(v=>+v.toFixed(0)),z.toArray().map(v=>+v.toFixed(0))].join(' '));}}};
 const st0=st.slice();for(let t=2;t<68;t+=.25){renderFrame(t);st.length=0;st0.forEach(x=>{let p=x[0];while(p&&p!==window._DOOR)p=p.parent;if(p){x[0].updateWorldMatrix(true,false);x[1]=new THREE.Box3().setFromObject(x[0]);}st.push(x);});if(MOM.visible){MOM.children.forEach((c,i)=>{if(c.isGroup)chk('foot'+i,c,t);});}if(VAC.visible)chk('vac',VAC,t);}
 return out.slice(0,80);};

window._dbg=t=>{const h=heroState(t);return {t,h:[h.p.x,h.p.z,h.ry,h.anim],P1:P1.toArray(),W:WALLP.toArray(),FOOT:FOOT.toArray()};};
window.renderFrame=function(t){
 gas.forEach(s=>{s.material.opacity=0;});
 const hs=heroState(t);hero.visible=false;hero.position.copy(hs.p);hero.rotation.set(0,hs.ry,0);
 breath.forEach(b=>{b.material.opacity=0;});
 spider.position.set(18,48.2+sheetH(18,-64.5),-64.5);spiderPose(t,0);
 motes.forEach(m=>{m.material.opacity=0;});cent.visible=false;THP.visible=false;
 // door + hallway light
 const dop=doorOpen(t);if(window._DOOR)window._DOOR.rotation.y=-1.35*dop;
 const dk=.62;hemi.intensity=.6-dk*.45;sun.intensity=2.3-dk*1.8;darkL.intensity=dk*1.6;hemi.color.set(0xbcd2ff);
 hallS.intensity=dop*5.5;doorL.intensity=.35+dop*1.2;doorS.material.opacity=.55*(1-dop);
 // mom + vacuum
 const MSt=momPose(t);vacPose(t);
 // landings: crumbs hop + camera shake
 let shake=0;const cpos=camAt(t).p;
 if(window._CR)for(const m of window._CR){let y=0;for(const L of LANDS){const d=t-L.t;if(d<0||d>.8)continue;const r=L.p.distanceTo(m.position);if(r>34)continue;y=Math.max(y,(1-r/34)*.9*Math.exp(-d*6)*Math.abs(Math.sin(d*22)));}m.position.y=m.userData.y0+y;}
 for(const L of LANDS){const d=t-L.t;if(d<0||d>.7)continue;const r=L.p.distanceTo(cpos);shake+=Math.max(0,1-r/140)*Math.exp(-d*8)*Math.sin(d*55);}
 // hero (FBX) + face
 glbHero.position.copy(hs.p);glbHero.rotation.set(0,hs.ry,0);{charPose(hs.anim,hs.lt,hs.anim2,hs.lt2,hs.w||0);wallPose(hs.wall||0,t);if(window.FACE){window.FACE.fixHands();window.FACE.solveHands();const fs=faceState(t,hs);window.FACE.set({blink:window.blinkAmt?window.blinkAmt(t):0,eye:fs.eye,mouth:fs.mouth});}groundChar(0);}
 glbHero.rotation.set(0,hs.ry,0);glbHero.visible=!!window.GLB_READY;
 let c=camAt(t);if(window.CAMOVR){const o=window.CAMOVR;c={p:V(...o.p),q:V(...o.q),fov:o.fov||40,band:.5,bw:.6};}
 if(shake){const k=shake;c.p=c.p.clone().add(V(Math.sin(t*71)*.35*k,Math.cos(t*83)*.5*k,Math.sin(t*59)*.25*k));c.q=c.q.clone().add(V(0,k*.3,0));}
 camL.position.copy(c.p);cam.fov=c.fov;cam.updateProjectionMatrix();cam.position.copy(c.p);cam.lookAt(c.q);
 const f=c.q.clone();sun.target.position.copy(f);sun.position.set(f.x+220,f.y+150,f.z+40);
 renderer.render(scene,cam);
 octx.filter='none';octx.drawImage(renderer.domElement,0,0,W,H);
 blurPass(5,c.band,c.bw,.06);blurPass(13,c.band,c.bw+.06,.12);
 tctx.clearRect(0,0,W,H);tctx.filter=`saturate(${1.22-dk*.3}) contrast(1.07)`;tctx.drawImage(out,0,0);tctx.filter='none';octx.drawImage(tmp,0,0);
 const vg=octx.createRadialGradient(W/2,H*.48,H*.28,W/2,H*.5,H*.78);vg.addColorStop(0,'rgba(8,10,16,0)');vg.addColorStop(1,`rgba(8,10,16,${.38+dk*.25})`);octx.fillStyle=vg;octx.fillRect(0,0,W,H);
 octx.globalAlpha=.035;octx.drawImage(GR,(Math.floor(t*30)*97)%256-256,(Math.floor(t*30)*53)%256-256,W+512,H+512);octx.globalAlpha=1;
};
})();