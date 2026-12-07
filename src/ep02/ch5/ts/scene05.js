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
const _wc0=scene.children.length;
// water: leak trail from the fridge, puddle, droplets
const WM=new THREE.MeshPhysicalMaterial({color:0xcfe6ff,transparent:true,opacity:.42,roughness:.04,metalness:.05,clearcoat:1,clearcoatRoughness:.03,depthWrite:false});
{const blobPts=(rx,rz,sd)=>{const a=[];const N=72;for(let i=0;i<=N;i++){const q=i/N*Math.PI*2;const r=1+.16*Math.sin(3*q+sd)+.09*Math.sin(5*q+2*sd)+.05*Math.sin(9*q+sd*3);a.push(new THREE.Vector3(Math.cos(q)*r*rx,0,Math.sin(q)*r*rz));}return a;};
 const blobG=(rx,rz,sd)=>{const sh=new THREE.Shape();const N=72;for(let i=0;i<=N;i++){const q=i/N*Math.PI*2;const r=1+.16*Math.sin(3*q+sd)+.09*Math.sin(5*q+2*sd)+.05*Math.sin(9*q+sd*3);const x=Math.cos(q)*r*rx,z=Math.sin(q)*r*rz;i?sh.lineTo(x,z):sh.moveTo(x,z);}const g=new THREE.ShapeGeometry(sh,12);g.rotateX(Math.PI/2);return g;};
 const PM=new THREE.MeshPhysicalMaterial({color:0xd8ecff,transparent:true,opacity:.14,roughness:.01,metalness:0,clearcoat:1,clearcoatRoughness:0,envMapIntensity:2.2,depthWrite:true,side:THREE.DoubleSide});
 const pd=new THREE.Mesh(blobG(11,7,.7),PM);pd.position.set(106,.05,-100);pd.rotation.y=.5;pd.receiveShadow=true;pd.renderOrder=1;scene.add(pd);
 const wet=new THREE.MeshStandardMaterial({color:0x2a160a,transparent:true,opacity:.16,roughness:.3,depthWrite:false});const rimM=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.18});
 for(const [rx,rz,sd,x,z,ry,y] of [[11,7,.7,106,-100,.5,.05],[18,2.6,2.1,103,-80,-1.76,.045],[4,1.8,4.2,100.5,-63,-2.0,.04]]){const st=new THREE.Mesh(blobG(rx*1.06,rz*1.12,sd),wet);st.position.set(x,.02,z);st.rotation.y=ry;st.renderOrder=0;scene.add(st);
  const ln=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(blobPts(rx,rz,sd)),rimM);ln.position.set(x,y+.02,z);ln.rotation.y=ry;scene.add(ln);}
 const tr=new THREE.Mesh(blobG(18,2.6,2.1),PM);tr.position.set(103,.045,-80);tr.rotation.y=-1.76;tr.renderOrder=2;scene.add(tr);
 const tr2=new THREE.Mesh(blobG(4,1.8,4.2),PM);tr2.position.set(100.5,.04,-63);tr2.rotation.y=-2.0;tr2.renderOrder=3;scene.add(tr2);}
const WATERX=scene.children.slice(_wc0);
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
 pc.rotation.set(0,.9,Math.PI/2);pc.position.set(97,.38,-97);add(pc);pc.visible=false;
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
 const blk=new THREE.Mesh(new THREE.BoxGeometry(3,3,3),SM(0x7fb3d5,.7));blk.position.set(131,1.5,-70);blk.rotation.y=.5;add(blk);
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
// ---------------- CH.5: 로봇청소기 (hero, power strip, vacuum, cameras)
const NRM=V(-Math.cos(.4),0,Math.sin(.4)),TAN=V(Math.sin(.4),0,Math.cos(.4));
const WALLP=FOOT.clone().addScaledVector(NRM,-1.55).addScaledVector(TAN,-12);WALLP.y=0;
const P=(x,y,z)=>V(x,y,z);
const ST=(s,n,y)=>{const b=WALLP.clone().addScaledVector(TAN,s).addScaledVector(NRM,n);b.y=y||0;return b;};
const toward=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const angTo=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
const OUT=Math.atan2(NRM.x,NRM.z);
// ---- power strip (멀티탭): perpendicular to the wall, s -9.5..-4, n 6..34, h 4.4
const MTH=4.4,MTW=5.5,MTL=28;const MTC0=ST(-6.75,20);
const MT=new THREE.Group();scene.add(MT);MT.position.copy(MTC0);MT.rotation.y=OUT;   // local +z = NRM, local +x = -TAN? (checked by MTX)
{const wm=new THREE.MeshStandardMaterial({color:0xf3f2ee,roughness:.55}),gm=new THREE.MeshStandardMaterial({color:0xdcdcd6,roughness:.5}),hm=new THREE.MeshStandardMaterial({color:0x2a2a2a,roughness:.6});
 const body=new THREE.Mesh(new THREE.BoxGeometry(MTW,MTH-.5,MTL),wm);body.position.y=(MTH-.5)/2;MT.add(body);
 const lid=new THREE.Mesh(new THREE.BoxGeometry(MTW-.5,.5,MTL-.5),wm);lid.position.y=MTH-.25;MT.add(lid);
 for(const e of [-1,1]){const cap=new THREE.Mesh(new THREE.CylinderGeometry(MTW/2,MTW/2,MTH,32,1,false,-Math.PI/2,Math.PI),wm);cap.position.set(0,MTH/2,e*MTL/2);cap.rotation.y=e>0?0:Math.PI;MT.add(cap);}
 for(let k=0;k<4;k++){const z=-MTL/2+4.2+k*5.6;const so=new THREE.Mesh(new THREE.CylinderGeometry(1.75,1.75,.12,28),gm);so.position.set(0,MTH+.02,z);MT.add(so);
  for(const dx of [-.55,.55]){const h=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.14,10),hm);h.position.set(dx,MTH+.05,z);MT.add(h);}
  const sw=new THREE.Mesh(new THREE.BoxGeometry(1.1,.35,.8),new THREE.MeshStandardMaterial({color:0xe2563c,roughness:.4,emissive:0x5a1408,emissiveIntensity:.6}));sw.position.set(1.8,MTH+.12,z+2.2);MT.add(sw);}
 // one plugged charger at the far end
 const pl=new THREE.Mesh(new THREE.BoxGeometry(3.2,4,3.4),new THREE.MeshStandardMaterial({color:0x26272b,roughness:.5}));pl.position.set(0,MTH+2,MTL/2-4.2);MT.add(pl);
 MT.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});}
// cord: from far end along +NRM out of frame
{const pts=[];for(let i=0;i<=24;i++){const u=i/24;pts.push(ST(-6.75+Math.sin(u*3)*4,34+u*70,.45));}
 const cord=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.45,8,false),new THREE.MeshStandardMaterial({color:0xf0efea,roughness:.5}));cord.castShadow=true;cord.receiveShadow=true;scene.add(cord);
 const pc=[];for(let i=0;i<=20;i++){const u=i/20;pc.push(ST(-6.75+Math.sin(u*2+1)*2.5,20+4.2+u*1,MTH+4+u*0).add(V(0,0,0)));}}
// ---- extra crumbs on the open floor (vacuum eats them)
const CR5=[];{const SM=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r});const crM=[SM(0xc79352,.85),SM(0xb07a3e,.85),SM(0xe2c48e,.9)],grM=SM(0x6e675e,.9);let sd=77;const R=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646;};
 for(let n=0;n<70;n++){let s=14+R()*76,nn=21+R()*20;if(112.94+.389*s-.921*nn<80)nn=Math.max(10,(112.94+.389*s-80)/.921);const big=R()<.3;const sz=big?.4+R()*.4:.1+R()*.15;const m=new THREE.Mesh(new THREE.DodecahedronGeometry(sz,0),big?crM[n%3]:grM);
  const p=ST(s,nn,sz*.4);m.position.copy(p);m.rotation.set(R()*3,R()*3,R()*3);m.scale.set(1,.6+R()*.5,.8+R()*.5);m.castShadow=big;scene.add(m);m.userData.y0=sz*.4;CR5.push(m);}}
// ---- robot vacuum
const VAC=new THREE.Group();scene.add(VAC);{const dm=new THREE.MeshStandardMaterial({color:0xe8e8ea,roughness:.4,metalness:.05}),tm=new THREE.MeshStandardMaterial({color:0xd2d4d8,roughness:.3,metalness:.1});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(17,17,7.5,48),dm);body.position.y=4.6;VAC.add(body);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(16.2,16.6,.6,48),tm);top.position.y=8.6;VAC.add(top);
 const tur=new THREE.Mesh(new THREE.CylinderGeometry(4,4.2,2.2,32),new THREE.MeshStandardMaterial({color:0x2a2c31,roughness:.4}));tur.position.set(0,10,-6);VAC.add(tur);
 const bump=new THREE.Mesh(new THREE.CylinderGeometry(17.3,17.3,4.5,64,1,true),new THREE.MeshStandardMaterial({color:0x15161a,roughness:.6,side:THREE.DoubleSide}));bump.position.y=4.2;VAC.add(bump);
 const led=new THREE.Mesh(new THREE.SphereGeometry(.7,12,8),new THREE.MeshBasicMaterial({color:0x6dffb0}));led.position.set(0,9,14.5);VAC.add(led);VAC.userData.led=led;
 const ll=new THREE.PointLight(0x6dffb0,1.4,60,1.5);ll.position.set(0,10,16);VAC.add(ll);VAC.userData.ll=ll;
 const wheels=[];for(const x of [-15.2,15.2]){const w=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.1,1.6,20),new THREE.MeshStandardMaterial({color:0x111214,roughness:.8}));w.rotation.z=Math.PI/2;w.position.set(x,2.1,0);VAC.add(w);wheels.push(w);}
 const brush=new THREE.Group();for(let k=0;k<3;k++){const a=new THREE.Mesh(new THREE.CylinderGeometry(.24,.06,5.8,5),new THREE.MeshStandardMaterial({color:0x1a1a1a}));a.rotation.z=Math.PI/2;a.position.x=2.9;const r=new THREE.Group();r.rotation.y=k*2.094;r.add(a);brush.add(r);}
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.5,16),new THREE.MeshStandardMaterial({color:0x222222}));brush.add(hub);
 brush.position.set(-10.2,.8,11.6);VAC.add(brush);VAC.userData.brush=brush;
 VAC.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});}
// path keys: [t, s, n, heading(rad, null=auto)]
const TB1=Math.min(T(6)+2.6,T(7)-.25);
const VK=[
 [0,50,38],[T(1)-.4,42,31],[T(2)-.5,35,25],[T(2)+1.6,31,21.6],[T(3)+2,27,21.6],[T(4)+1,23,21.6],[T(5)+1.2,20,21.6],[TB1,13.4,21.6],
];
const BUMPS=(()=>{const a=[TB1];const n=Math.max(2,Math.min(4,Math.floor((T(8)-Math.max(T(7)+.3,TB1+1.2))/1.35)+1));const b0=Math.max(T(7)+.3,TB1+1.2);for(let k=0;k<n;k++)a.push(b0+k*(T(8)-b0-.3)/Math.max(1,n-1)*.92);return a;})();
function vacState(t){
 // before final bump: follow keys
 if(t<=VK[VK.length-1][0]){let i=0;while(i<VK.length-2&&t>VK[i+1][0])i++;const a=VK[i],b=VK[i+1];const u=clamp((t-a[0])/(b[0]-a[0]));
  const pa=ST(a[1],a[2]),pb=ST(b[1],b[2]);const p=pa.clone().lerp(pb,u);return {p,h:toward(pa,pb),mv:1};}
 const C=ST(13.4,21.6),hW=Math.atan2(-TAN.x,-TAN.z);
 if(t<T(8)+.4){// bumping the strip: back off, nudge in
  let off=0,h=hW;for(let k=1;k<BUMPS.length;k++){const b=BUMPS[k];const d=t-(b-1.1);if(d>0&&d<1.1){const u=d/1.1;off=u<.55?Math.sin(u/.55*Math.PI/2)*2.6:2.6*(1-Math.pow((u-.55)/.45,2));}}
  for(let k=1;k<BUMPS.length;k++)if(t>BUMPS[k]-1.1)h=hW+[0,.18,-.16,.12,-.05,.08][k];
  const p=C.clone().addScaledVector(TAN,off);return {p,h,mv:off>0?1:0};}
 // turn away and roll over the open floor, then go home
 const K2=[[T(8)+.2,13.4,21.6],[T(8)+1.4,13.4,21.6],[T(8)+2.3,19.5,22.6],[T(9),40,26],[T(10),70,30],[T(11)-.5,100,32],[T(11)+2,130,34]];
 if(t<K2[1][0]){const u=ease(clamp((t-K2[0][0])/1.2));return {p:C.clone(),h:hW+u*angTo(hW,toward(ST(13.4,21.6),ST(18,22.5))),mv:0};}
 let i=1;while(i<K2.length-2&&t>K2[i+1][0])i++;const a=K2[i],b=K2[i+1];const u=clamp((t-a[0])/(b[0]-a[0]));const pa=ST(a[1],a[2]),pb=ST(b[1],b[2]);
 return {p:pa.clone().lerp(pb,u),h:toward(pa,pb),mv:1};}
let lastH=null;
function vacPose(t){const s=vacState(t);VAC.position.copy(s.p);
 // smooth heading: sample a bit earlier and lerp
 const s2=vacState(Math.max(0,t-.35));VAC.rotation.y=s.h+angTo(s.h,s2.h)*.5;
 VAC.userData.brush.rotation.y=t*14;const home=t>T(10);VAC.userData.led.material.color.set(home?0x6db8ff:0x6dffb0);VAC.userData.ll.color.set(home?0x6db8ff:0x6dffb0);
 VAC.userData.ll.intensity=1.4*(home?(.6+.4*Math.sin(t*6)):1);VAC.visible=true;}
// eat crumbs: hidden after the vacuum body first passes over them
const STEPC=ST(-16.0,9),STEPE=ST(-12.3,9.1);
{const cm=new THREE.MeshStandardMaterial({color:0x5f9fd6,roughness:.45});const cap=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,1.3,40),cm);cap.position.set(STEPC.x,.65,STEPC.z);cap.castShadow=cap.receiveShadow=true;scene.add(cap);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(1.3,.06,8,40),cm);rim.rotation.x=Math.PI/2;rim.position.set(STEPC.x,1.3,STEPC.z);scene.add(rim);
 const em=new THREE.MeshStandardMaterial({color:0xf1efe8,roughness:.8}),sl=new THREE.MeshStandardMaterial({color:0x2f5fb3,roughness:.7});
 const er=new THREE.Mesh(new THREE.BoxGeometry(2.4,2.8,3.0),em);er.position.set(STEPE.x,1.4,STEPE.z);er.rotation.y=OUT;er.castShadow=er.receiveShadow=true;scene.add(er);
 const sv=new THREE.Mesh(new THREE.BoxGeometry(2.46,1.6,3.06),sl);sv.position.set(STEPE.x,1.1,STEPE.z);sv.rotation.y=OUT;sv.castShadow=true;scene.add(sv);}
const BAND=new THREE.Mesh(new THREE.TorusGeometry(.9,.12,8,32),new THREE.MeshStandardMaterial({color:0xc8322a,roughness:.6}));{const b=ST(30,24.5);BAND.position.set(b.x,.12,b.z);BAND.rotation.x=Math.PI/2;BAND.scale.set(1,.7,1);scene.add(BAND);}
const EATEN=new Map();{const all=(window._CR||[]).concat(CR5,drops);for(const m of all){for(let t=0;t<END;t+=.1){const p=vacState(t).p;const dx=m.position.x-p.x,dz=m.position.z-p.z;if(dx*dx+dz*dz<20*20){EATEN.set(m,t);break;}}}}
{for(let t=T(8);t<END;t+=.05){const p=vacState(t).p;if(Math.hypot(BAND.position.x-p.x,BAND.position.z-p.z)<6){EATEN.set(BAND,t);break;}}}
{scene.updateMatrixWorld(true);const hits=[];scene.traverse(o=>{if(!o.isMesh||o===BAND||!o.material||!o.material.color||o.geometry.type!=='CylinderGeometry')return;const c=o.material.color;if(!(c.r>.45&&c.g<.3&&c.b<.3))return;const p=o.getWorldPosition(new THREE.Vector3());const d=p.clone().sub(WALLP);if(p.y<2&&Math.abs(d.dot(TAN)-21.2)<1&&Math.abs(d.dot(NRM)-25.7)<1)hits.push([o.parent&&o.parent!==scene?o.parent:o,p]);});
 for(const [g,p] of hits){for(let t=T(8);t<END;t+=.05){const v=vacState(t).p;if(Math.hypot(p.x-v.x,p.z-v.z)<7){EATEN.set(g,t);break;}}}}
for(const m of WATERX)EATEN.set(m,T(8)+.9);
{scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh||o.geometry.type!=='CylinderGeometry')return;const g=o.geometry.parameters;if(!(g.radiusBottom>.4&&g.radiusBottom<.5&&g.height>2&&g.height<2.4))return;const p=o.getWorldPosition(new THREE.Vector3());if(p.y>2)return;for(let t=T(7);t<END;t+=.05){const v=vacState(t).p;if(Math.hypot(p.x-v.x,p.z-v.z)<17.5){EATEN.set(o,t);break;}}});}
{const cz=ST(25,15);for(const m of (window._CR||[]).concat(CR5,drops)){if(!EATEN.has(m)&&m.position.distanceTo(cz)<48)EATEN.set(m,T(8)+.9);}}
// strip shake on bumps
function stripPose(t){let rz=0,push=0,dy=0;for(let k=0;k<BUMPS.length;k++){const d=t-BUMPS[k];if(d<0)continue;push+=Math.min(1,d*6)*.35;if(d<.9){const e=Math.exp(-d*5);rz+=Math.sin(d*38)*.05*e;dy+=Math.abs(Math.sin(d*30))*.35*e;}}
 MT.position.copy(MTC0).addScaledVector(TAN,-push);MT.position.y=dy;MT.rotation.set(0,OUT+push*.012,0);MT.rotateOnAxis(V(0,0,1),rz);MT.updateMatrixWorld(true);return {push,rz,dy};}
const LANDS=BUMPS.map(t=>({t,p:MTC0.clone()}));
// ---- hero
const CP=ST(-2.95,13.5),TOPP=ST(-6.75,13.5);   // climb spot (face s=-4), top of the strip
const HDIR=Math.atan2(-TAN.x,-TAN.z);
function onStrip(localS,localN,y){const p=ST(localS,localN);const d=p.clone().sub(MTC0);// to strip local frame: follow push/shake
 const v=MT.localToWorld(MT.worldToLocal(p.clone()).setY(y));return v;}
function heroState(t){
 const BL=.55,bl=tc=>ease(clamp((t-tc)/BL));const vf=toward(WALLP,ST(70,40));
 if(t<T(2)+.8)return {p:WALLP.clone(),ry:OUT-.7+(angTo(OUT-.7,vf))*ease(clamp((t-.6)/1.5)),anim:'Idle',lt:t*.5,wall:.25*(1-ease(clamp(t/1.2)))};
 const vnow=toward(WALLP,vacState(t).p);
 if(t<T(3)+1.5)return {p:WALLP.clone(),ry:vf+angTo(vf,vnow)*.5,anim:'Terrified',lt:t-T(2)+1.5,anim2:'Idle',lt2:t*.5,w:1-bl(T(2)+.8)};
 const cd=toward(WALLP,CP);
 const tr=T(5)+.7,W1=ST(-6.75,1.45),W2=ST(-17.6,5.4),B=ST(-18.4,9.0),C=STEPC,E=STEPE,L=ST(-8.0,9.6),bd=toward(WALLP,W1),HUP=Math.atan2(TAN.x,TAN.z);
 const top=onStrip(-6.75,13.5,MTH);
 if(t<tr)return {p:WALLP.clone(),ry:vnow+angTo(vnow,bd)*ease(clamp((t-T(4))/.6)),anim:'Idle',lt:2+(t-T(3))*.7,anim2:'Terrified',lt2:T(3)+1.5-T(2)+1.5,w:1-bl(T(3)+1.5),choice:t>T(4)?1:0};
 const PTS=[WALLP,W1,W2,B];const SEG=[];let tot=0;for(let i=0;i<3;i++){const d=PTS[i].distanceTo(PTS[i+1]);SEG.push(d);tot+=d;}
 const run=tot/8.5;if(t<tr+run){const u=clamp((t-tr)/run);let x=u<.15?u*u/.3:u>.88?1-(1-u)*(1-u)/.24:(u-.075)/(1-.075-.06);x=clamp(x);let dd=x*tot,i=0;while(i<2&&dd>SEG[i]){dd-=SEG[i];i++;}
  const p=PTS[i].clone().lerp(PTS[i+1],clamp(dd/SEG[i]));const r0=toward(PTS[i],PTS[i+1]);return {p,ry:r0,anim:'Walking',lt:(t-tr)*2.6,anim2:'Idle',lt2:t*.7,w:1-ease(clamp((t-tr)/.25))};}
 window._RUNEND=tr+run;
 const hop=(t0,dur,p0,y0,p1,y1,H,ry)=>{const u=clamp((t-t0)/dur),k=.22;if(u<k){const c=ease(u/k);return {p:p0.clone().setY(y0),ry,anim:'Crouch_Idle',lt:.3,anim2:'Idle',lt2:t*.7,w:1-c,gy:y0};}
  const v=(u-k)/(1-k);const hx=v*v*(3-2*v);const p=p0.clone().lerp(p1,hx);p.y=y0+(y1-y0)*(1-Math.pow(1-v,3))+H*4*v*(1-v);return {p,ry,anim:'Crouch_Idle',lt:.3,air:1};};
 const rest=(t0,dur,pp,y,ry0,ry1)=>{const u=clamp((t-t0)/dur);return {p:pp.clone().setY(y),ry:ry0+angTo(ry0,ry1)*ease(u),anim:'Idle',lt:t*.7,anim2:'Crouch_Idle',lt2:.3,w:1-ease(clamp(u/.6)),gy:y};};
 let t0=tr+run;const ry0=toward(W2,B),HD2=HUP;
 if(t<t0+.25)return rest(t0,.25,B,0,ry0,HD2);t0+=.25;
 if(t<t0+.55)return hop(t0,.55,B,0,C,1.3,.8,HD2);t0+=.55;
 if(t<t0+.2)return rest(t0,.2,C,1.3,HD2,HD2);t0+=.2;
 if(t<t0+.65)return hop(t0,.65,C,1.3,E,2.8,.9,HD2);t0+=.65;
 if(t<t0+.3)return rest(t0,.3,E,2.8,HD2,HD2);t0+=.3;
 if(t<t0+.8)return hop(t0,.8,E,2.8,L,MTH,1.0,HD2);t0+=.8;window._LAND=t0;
 const wd=toward(L,top);
 if(t<t0+.25)return {...rest(t0,.25,L,MTH,HD2,wd),gy:MTH+stripPose(t).dy};t0+=.25;
 if(t<t0+.6){const u=clamp((t-t0)/.6);return {p:L.clone().lerp(top,ease(u)).setY(MTH),ry:wd,anim:'Walking',lt:(t-t0)*2.2,gy:MTH+stripPose(t).dy};}t0+=.6;
 const tt=t0;
 if(t<tt+.5){const u=ease(clamp((t-tt)/.5));return {p:top,ry:wd+angTo(wd,HDIR)*u,anim:'Crouch_Idle',lt:(t-tt),anim2:'Walking',lt2:1.4,w:1-u,gy:MTH+stripPose(t).dy};}
 const vf2=toward(top,vacState(t).p);
 const PR=T(7)+(T(8)-T(7))*.5-.1;
 if(t<PR)return {p:top,ry:HDIR+angTo(HDIR,vf2)*ease(clamp((t-tt-.3)/1)),anim:'Crouch_Idle',lt:(t-tt),gy:MTH+stripPose(t).dy};
 if(t<T(10)+.8){const pw=ease(clamp((t-PR)/.9));return {p:top,ry:vf2,anim:'Crawling',lt:.35,anim2:'Crouch_Idle',lt2:(t-tt),w:1-pw,gy:MTH+stripPose(t).dy,prone:pw*(1-ease(clamp((t-T(10)-.2)/.6)))};}
 const vh=toward(top,vacState(t).p);
 return {p:top,ry:vh,anim:'Idle',lt:(t-T(10))*.6,anim2:'Crawling',lt2:.35,w:1-ease(clamp((t-T(10)-.8)/.9)),gy:MTH+stripPose(t).dy,hungry:t>T(11)};}
// back flat on the wall helper (for the opening pose)
const _v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion();
function aimBone(b,c,dir,w){b.updateWorldMatrix(true,false);c.updateWorldMatrix(false,false);b.getWorldPosition(_v1);c.getWorldPosition(_v2);
 const cur=_v2.sub(_v1).normalize();const tg=cur.clone().lerp(dir,w).normalize();const q=new THREE.Quaternion().setFromUnitVectors(cur,tg);
 b.getWorldQuaternion(_q1);b.parent.getWorldQuaternion(_q2);b.quaternion.copy(_q2.invert().multiply(q.multiply(_q1)));b.updateWorldMatrix(false,true);}
function wallPose(w,t){const o=window.CHAR;if(!o||w<=.001)return;const g=n=>o.getObjectByName('mixamorig'+n);
 glbHero.updateMatrixWorld(true);const back=NRM.clone().negate(),up=V(0,1,0);
 const la=g('LeftArm'),ra=g('RightArm');la.getWorldPosition(_v1);ra.getWorldPosition(_v2);const sideL=_v1.clone().sub(_v2);sideL.y=0;sideL.normalize();
 aimBone(g('Spine'),g('Spine2'),up.clone().addScaledVector(back,.08).normalize(),w);
 for(const [s,sg] of [['Left',1],['Right',-1]]){const sd=sideL.clone().multiplyScalar(sg);
  aimBone(g(s+'Arm'),g(s+'ForeArm'),V(0,-1,0).addScaledVector(sd,.38).addScaledVector(back,.22).normalize(),w);
  aimBone(g(s+'ForeArm'),g(s+'Hand'),V(0,-.9,0).addScaledVector(sd,.25).addScaledVector(back,.4).normalize(),w);}}
function ik2(o,s,tg,pole,w){const g=n=>o.getObjectByName('mixamorig'+n);const A=g(s+'Arm'),F=g(s+'ForeArm'),H=g(s+'Hand');
 glbHero.updateMatrixWorld(true);const S=new THREE.Vector3(),E=new THREE.Vector3(),Hh=new THREE.Vector3();A.getWorldPosition(S);F.getWorldPosition(E);H.getWorldPosition(Hh);
 const a=S.distanceTo(E),b=E.distanceTo(Hh);const D=tg.clone().sub(S);const d=Math.min(D.length(),a+b-.002);const u=D.normalize();
 const ca=clamp((a*a+d*d-b*b)/(2*a*d),-1,1),sa=Math.sqrt(1-ca*ca);const pp=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();
 const El=S.clone().addScaledVector(u,a*ca).addScaledVector(pp,a*sa);const Tg=S.clone().addScaledVector(u,d);
 aimBone(A,F,El.sub(S).normalize(),w);F.getWorldPosition(E);aimBone(F,H,Tg.sub(E).normalize(),w);}
function climbPose(w){const o=window.CHAR;if(!o||w<=.001)return;const g=n=>o.getObjectByName('mixamorig'+n);glbHero.updateMatrixWorld(true);
 const up=V(0,1,0),fwd=TAN.clone().negate();aimBone(g('Spine'),g('Spine2'),up.clone().addScaledVector(fwd,.2).normalize(),w);
 const hn=glbHero.position.clone().sub(WALLP).dot(NRM);
 for(const s of ['Left','Right']){const sh=g(s+'Arm');sh.getWorldPosition(_v1);const nOff=_v1.clone().sub(glbHero.position).dot(NRM);
  const tg=ST(-4.3,hn+nOff*1.25,MTH+.12);const pole=TAN.clone().multiplyScalar(1).add(V(0,-.6,0)).addScaledVector(NRM,Math.sign(nOff)*.6);
  ik2(o,s,tg,pole,w);}}
function pronePose(w,ry){const o=window.CHAR;if(!o||w<=.001)return;const g=n=>o.getObjectByName('mixamorig'+n);glbHero.updateMatrixWorld(true);
 const f=V(Math.sin(ry),0,Math.cos(ry)),side=V(Math.cos(ry),0,-Math.sin(ry));
 aimBone(g('Hips'),g('Spine'),f.clone().addScaledVector(V(0,1,0),.05).normalize(),w);
 aimBone(g('Spine'),g('Spine2'),f.clone().addScaledVector(V(0,1,0),.12).normalize(),w);
 aimBone(g('Neck'),g('Head'),f.clone().addScaledVector(V(0,1,0),.9).normalize(),w);
 for(const [s,sg] of [['Left',1],['Right',-1]]){
  aimBone(g(s+'UpLeg'),g(s+'Leg'),f.clone().negate().addScaledVector(side,sg*.12).addScaledVector(V(0,1,0),-.04).normalize(),w);
  aimBone(g(s+'Leg'),g(s+'Foot'),f.clone().negate().addScaledVector(side,sg*.1).normalize(),w);
  aimBone(g(s+'Arm'),g(s+'ForeArm'),f.clone().addScaledVector(side,sg*.55).addScaledVector(V(0,1,0),-.15).normalize(),w);
  aimBone(g(s+'ForeArm'),g(s+'Hand'),f.clone().addScaledVector(side,sg*.15).addScaledVector(V(0,1,0),-.3).normalize(),w);}}
function proneGround(gy){const o=window.CHAR;glbHero.updateMatrixWorld(true);let mn=1e9;o.traverse(b=>{if(b.isBone&&/(Hips|Spine|Spine1|Spine2|Head|Leg|Foot|Hand)$/.test(b.name)){b.getWorldPosition(_wp);if(_wp.y<mn)mn=_wp.y;}});glbHero.position.y+=gy+.35-mn;}
function faceState(t,hs){let eye=1,mouth=0;
 for(const L of LANDS){const d=t-L.t;if(d<0||d>1.6)continue;const k=Math.exp(-d*1.8);eye=Math.max(eye,1+.25*k);mouth=Math.max(mouth,k);}
 const vd=vacState(t).p.distanceTo(hs.p);if(vd<45&&t<T(10)){const k=1-vd/45;eye=Math.max(eye,1+.2*k);mouth=Math.max(mouth,.5*k);}
 if(hs.anim==='Terrified'){eye=Math.max(eye,1.12);mouth=Math.max(mouth,.35);}
 if(hs.choice){eye=Math.max(eye,1.2);mouth=Math.max(mouth,.45);}
 if(hs.hungry){const u=t-T(11);eye=Math.min(eye,.92);mouth=Math.max(mouth,.25+.2*Math.max(0,Math.sin(u*2.2)));}
 return {eye,mouth};}
// ---- cameras
const V0="V";let SHT=0;const HH=()=>{const h=heroState(SHT).p.clone();h.y+=2.0;return h;};
function shots(){return [
 [0,1.3,[[0,P(96,40,-130),V0,40,.6,.16],[1,P(97,36,-126),V0,36,.6,.16]]],
 [1.3,T(1),[[0,"F",HH,30,.5,.06],[1,"F2",HH,26,.5,.06]]],
 [T(1),T(2),[[0,P(131,22,-72),"BR",34,.62,.1],[1,P(130,20,-70),"BR",30,.62,.1]]],
 [T(2),(T(3)+T(4))/2,[[0,P(98,34,-128),P(108,0,-62),40,.6,.16],[1,P(100,29,-121),P(108,0,-66),36,.6,.16]]],
 [(T(3)+T(4))/2,T(4),[[0,"F",HH,30,.5,.06],[1,"F2",HH,26,.5,.06]]],
 [T(4),T(5),[[0,"F",HH,28,.5,.06],[1,"F2",HH,25,.5,.06]]],
 [T(5),T(5)+2.0,[[0,"F",HH,28,.5,.06],[1,"F",HH,34,.5,.06]]],
 [T(5)+2.0,T(5)+6.3,[[0,ST(-30,2,9),ST(-17,8.5,2.2),36,.55,.2],[1,ST(-27,3.5,11),ST(-9,10.5,4.6),33,.55,.1]]],
 [T(5)+6.3,T(8)+1.2,[[0,ST(-14,0.8,12.5),ST(-3.5,16,4.2),40,.5,.12],[1,ST(-12.5,1.2,11.5),ST(-3.5,15.5,4.2),34,.5,.12]]],
 [T(8)+1.2,T(9),[[0,ST(55,36,44),ST(12,20,0),50,.55,.45],[1,ST(52,34,42),ST(16,21,0),48,.55,.45]]],
 [T(9),T(10),[[0,ST(-12,30,30),ST(26,26,0),46,.58,.16],[1,ST(-11,30,28),ST(30,27,0),44,.58,.16]]],
 [T(10),T(11),[[0,ST(-3,19,12),V0,42,.55,.12],[1,ST(-3,19,13),V0,40,.55,.12]]],
 [T(11),END-3.4,[[0,ST(-1.5,15,9.5),ST(-6.75,13.5,6.3),36,.5,.08],[1,ST(-2,14.8,9),ST(-6.75,13.5,6.3),32,.5,.08]]],
 [END-3.4,END,[[0,ST(-2,20,9),ST(-6.75,13.5,5),36,.55,.12],[1,ST(10,30,40),ST(-6.75,13.5,4),40,.56,.18]]],
];}
let SH=null;
function camAt(t){if(!SH)SH=shots();SHT=t;let s=SH[SH.length-1];for(const x of SH){if(t>=x[0]&&t<x[1]){s=x;break;}}
 const u=clamp((t-s[0])/Math.max(.01,s[1]-s[0]));const K=s[2];let k=0;while(k<K.length-2&&u>K[k+1][0])k++;const a=K[k],b=K[k+1];const v=ease(clamp((u-a[0])/Math.max(.001,b[0]-a[0])));
 const hs=heroState(t);const hf=V(Math.sin(hs.ry),0,Math.cos(hs.ry));const vs=vacState(t);const vfw=V(Math.sin(vs.h),0,Math.cos(vs.h)),vrt=V(Math.cos(vs.h),0,-Math.sin(vs.h));
 const RP=k=>k==="F"?hs.p.clone().addScaledVector(hf,7.5).add(V(1.2,2.5,0)):k==="F2"?hs.p.clone().addScaledVector(hf,6.5).add(V(.9,2.4,0)):
  k==="VF"?vs.p.clone().addScaledVector(vfw,34).addScaledVector(vrt,6).add(V(0,1.6,0)):k==="VF2"?vs.p.clone().addScaledVector(vfw,30).addScaledVector(vrt,5).add(V(0,1.4,0)):(k==="OTS"||k==="OTS2")?(()=>{const d=vs.p.clone().sub(hs.p);d.y=0;d.normalize();return hs.p.clone().addScaledVector(d,k==="OTS"?-5:-4.2).addScaledVector(NRM,1.6).add(V(0,3.3,0));})():k==="VB"?vs.p.clone().addScaledVector(vfw,22).addScaledVector(vrt,-14).add(V(0,2.2,0)):k==="VB2"?vs.p.clone().addScaledVector(vfw,20).addScaledVector(vrt,-13).add(V(0,2,0)):k;
 const R=k=>typeof k==="function"?k():k==="H"?HH():k==="V"?VAC.position.clone().add(V(0,5,0)):k==="BR"?VAC.userData.brush.getWorldPosition(new THREE.Vector3()):k==="VH"?HH().lerp(VAC.position.clone().add(V(0,4,0)),.6):k;
 let qa=R(a[2]),qb=R(b[2]);
 const pa=RP(a[1]),pbb=RP(b[1]);
 return {p:pa.clone().lerp(pbb,v),q:qa.clone().lerp(qb,v),fov:lerp(a[3],b[3],v),band:lerp(a[4],b[4],v),bw:lerp(a[5],b[5],v)};}

// ---------------- composite (tilt-shift / macro DOF)
const GR=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const im=g.createImageData(256,256);for(let i=0;i<im.data.length;i+=4){const v=Math.floor(rnd()*255);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}g.putImageData(im,0,0);const big=document.createElement('canvas');big.width=W+512;big.height=H+512;const bg=big.getContext('2d');bg.fillStyle=bg.createPattern(c,'repeat');bg.fillRect(0,0,big.width,big.height);return big;})();
const out=document.getElementById('ts');const octx=out.getContext('2d');const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tctx=tmp.getContext('2d');
function blurPass(px,band,bw,soft){tctx.clearRect(0,0,W,H);tctx.filter=`blur(${px}px)`;tctx.drawImage(renderer.domElement,0,0,W,H);tctx.filter='none';tctx.globalCompositeOperation='destination-out';
 const g=tctx.createLinearGradient(0,0,0,H);const c=band,a=Math.max(0,c-bw-soft),b=Math.max(0,c-bw),d=Math.min(1,c+bw),e=Math.min(1,c+bw+soft);
 g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(a,'rgba(0,0,0,0)');g.addColorStop(b,'rgba(0,0,0,1)');g.addColorStop(d,'rgba(0,0,0,1)');g.addColorStop(e,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,0)');
 tctx.fillStyle=g;tctx.fillRect(0,0,W,H);tctx.globalCompositeOperation='source-over';octx.drawImage(tmp,0,0);}

const glbHero=new THREE.Group();scene.add(glbHero);const heroL=new THREE.PointLight(0xffeedd,2.6,16,1.4);scene.add(heroL);let MX=null,ACT={},CUR=null;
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
window._clips=()=>{const r={};for(const k in ACT){const c=ACT[k].getClip();const tr=c.tracks.find(x=>/Hips\.position$/.test(x.name));let y0=1e9,y1=-1e9;if(tr)for(let i=1;i<tr.values.length;i+=3){y0=Math.min(y0,tr.values[i]);y1=Math.max(y1,tr.values[i]);}r[k]=[c.duration.toFixed(2),y0.toFixed(1),y1.toFixed(1)];}return r;};
function MOMHIDE(){}
window._ev=s=>eval(s);
window._coll=function(){const out=[];const st=[];const skip=new Set();
 const mark=o=>o&&o.traverse(m=>skip.add(m));mark(VAC);mark(glbHero);mark(MT);
 scene.traverse(o=>{if(!o.isMesh||skip.has(o)||!o.visible)return;const g=o.geometry;if(g.type==='PlaneGeometry'||g.type==='ShapeGeometry'||g.type==='TubeGeometry'||g.type==='DodecahedronGeometry')return;
  o.updateWorldMatrix(true,false);const b=new THREE.Box3().setFromObject(o);const s=b.getSize(new THREE.Vector3());if(s.x>300||s.z>300)return;if(b.max.y<1.0)return;st.push([o,b]);});
 const MTm=[];MT.traverse(m=>{if(m.isMesh)MTm.push(m);});
 const chk=(name,obj,t,list)=>{obj.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(obj);const pts=[];obj.traverse(m=>{if(!m.isMesh)return;m.geometry.computeBoundingBox();const gb=m.geometry.boundingBox;for(let i=0;i<27;i++){const p=new THREE.Vector3(gb.min.x+(gb.max.x-gb.min.x)*(i%3)/2,gb.min.y+(gb.max.y-gb.min.y)*(((i/3)|0)%3)/2,gb.min.z+(gb.max.z-gb.min.z)*((i/9)|0)/2);pts.push(p.applyMatrix4(m.matrixWorld));}});
  for(const [o,sb] of list){o.updateWorldMatrix(true,false);const ob=new THREE.Box3().setFromObject(o);if(!ob.intersectsBox(b))continue;o.geometry.computeBoundingBox();const lb=o.geometry.boundingBox;const inv=o.matrixWorld.clone().invert();if(pts.some(p=>lb.containsPoint(p.clone().applyMatrix4(inv)))){const c=ob.getCenter(new THREE.Vector3());out.push([name,+t.toFixed(2),o.geometry.type,c.toArray().map(v=>+v.toFixed(0))].join(' '));}}};
 const mtl=MTm.map(m=>[m,null]);
 for(let t=0;t<END;t+=.5){renderFrame(t);chk('vac',VAC,t,st);if(t%4<.5)chk('mt',MT,t,st);}
 const seen={};return out.map(x=>x).slice(0,60);};

window._dbg=t=>{const h=heroState(t);return {t,h:[h.p.x,h.p.z,h.ry,h.anim],W:WALLP.toArray(),FOOT:FOOT.toArray()};};
window.renderFrame=function(t){
 gas.forEach(s=>{s.material.opacity=0;});
 const hs=heroState(t);hero.visible=false;hero.position.copy(hs.p);hero.rotation.set(0,hs.ry,0);
 breath.forEach(b=>{b.material.opacity=0;});
 spider.position.set(18,48.2+sheetH(18,-64.5),-64.5);spiderPose(t,0);
 motes.forEach(m=>{m.material.opacity=0;});cent.visible=false;THP.visible=false;
 // door closed, quiet room
 if(window._DOOR)window._DOOR.rotation.y=0;
 const dk=.62;hemi.intensity=.6-dk*.45;sun.intensity=2.3-dk*1.8;darkL.intensity=dk*1.6;hemi.color.set(0xbcd2ff);
 hallS.intensity=0;doorL.intensity=.35;doorS.material.opacity=.55;MOMHIDE();
 const SP5=stripPose(t);vacPose(t);
 for(const [m,te] of EATEN){m.visible=t<te;}
 if(window._CR)for(const m of window._CR){m.position.y=m.userData.y0;}
 let shake=0;const cpos=camAt(t).p;
 for(const L of LANDS){const d=t-L.t;if(d<0||d>.7)continue;const r=L.p.distanceTo(cpos);shake+=Math.max(0,1-r/90)*Math.exp(-d*8)*Math.sin(d*55)*1.4;}
 // hero (FBX) + face
 glbHero.position.copy(hs.p);glbHero.rotation.set(0,hs.ry,0);{charPose(hs.anim,hs.lt,hs.anim2,hs.lt2,hs.w||0);wallPose(hs.wall||0,t);if(hs.prone>.001)pronePose(hs.prone,hs.ry);if(window.FACE){window.FACE.fixHands();if(!(hs.climb>.5)&&!(hs.prone>.001))window.FACE.solveHands();const fs=faceState(t,hs);window.FACE.set({blink:window.blinkAmt?window.blinkAmt(t):0,eye:fs.eye,mouth:fs.mouth});}groundChar(hs.air?hs.p.y:(hs.gy||0));if(hs.prone>.001){const y0=glbHero.position.y;proneGround(hs.gy||0);glbHero.position.y=y0+(glbHero.position.y-y0)*hs.prone;}climbPose(hs.climb||0);}
 glbHero.rotation.set(0,hs.ry,0);glbHero.visible=!!window.GLB_READY;{const cc=camAt(t).p;const hp=glbHero.position.clone().add(V(0,2.6,0));heroL.position.copy(hp.clone().add(cc.clone().sub(hp).setLength(5)).add(V(0,2.5,0)));}
 let c=camAt(t);if(window.CAMOVR){const o=window.CAMOVR;c={p:V(...o.p),q:V(...o.q),fov:o.fov||40,band:.5,bw:.6};}
 if(shake){const k=shake;c.p=c.p.clone().add(V(Math.sin(t*71)*.35*k,Math.cos(t*83)*.5*k,Math.sin(t*59)*.25*k));c.q=c.q.clone().add(V(0,k*.3,0));}
 {const dd=c.p.distanceTo(c.q)*.0035;c.p=c.p.clone().add(V(Math.sin(t*1.3)+.5*Math.sin(t*2.9+1),Math.sin(t*1.7+2)*.7,Math.cos(t*1.1)+.4*Math.sin(t*3.3)).multiplyScalar(dd));}
 camL.position.copy(c.p);cam.fov=c.fov;cam.updateProjectionMatrix();cam.position.copy(c.p);cam.lookAt(c.q);
 const f=c.q.clone();sun.target.position.copy(f);sun.position.set(f.x+220,f.y+150,f.z+40);
 renderer.render(scene,cam);
 octx.filter='none';octx.drawImage(renderer.domElement,0,0,W,H);
 blurPass(5,c.band,c.bw,.06);blurPass(13,c.band,c.bw+.06,.12);
 tctx.clearRect(0,0,W,H);tctx.filter=`saturate(${1.22-dk*.3}) contrast(1.07)`;tctx.drawImage(out,0,0);tctx.filter='none';octx.drawImage(tmp,0,0);
 const vg=octx.createRadialGradient(W/2,H*.48,H*.28,W/2,H*.5,H*.78);vg.addColorStop(0,'rgba(8,10,16,0)');vg.addColorStop(1,`rgba(8,10,16,${.38+dk*.25})`);octx.fillStyle=vg;octx.fillRect(0,0,W,H);
 octx.globalAlpha=.05;octx.drawImage(GR,(Math.floor(t*30)*97)%256-256,(Math.floor(t*30)*53)%256-256,W+512,H+512);octx.globalAlpha=1;
};
})();