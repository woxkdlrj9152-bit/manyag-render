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
const wB=new THREE.Mesh(new THREE.PlaneGeometry(500,260),wallM);wB.position.set(0,130,-160);wB.receiveShadow=true;scene.add(wB);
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
 const kp=new THREE.Mesh(new THREE.BoxGeometry(8,1,50),MM(0x3b3e44));kp.position.set(22,-42.9,0);fr.add(kp);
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
 const bb1=new THREE.Mesh(new THREE.BoxGeometry(500,9,1.6),bbM);bb1.position.set(0,4.5,-159.2);add(bb1,false);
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
 const pball=new THREE.Mesh(pg,new THREE.MeshStandardMaterial({color:0xf2f0ea,roughness:.9,flatShading:true}));pball.position.set(78,3,-119);add(pball);
 // wooden chair far back (legs only visible at our scale)
 const ch=new THREE.Group();const wm=SM(0x8a5a3a,.6);for(const [x,z] of [[-20,-20],[20,-20],[-20,20],[20,20]]){const l=new THREE.Mesh(new THREE.BoxGeometry(3.6,45,3.6),wm);l.position.set(x,22.5,z);ch.add(l);}
 const seat=new THREE.Mesh(new THREE.BoxGeometry(46,3.5,46),wm);seat.position.y=46.5;ch.add(seat);
 for(const z of [-14,14]){const r=new THREE.Mesh(new THREE.BoxGeometry(40,2.2,2.2),wm);r.position.set(0,14,z);ch.add(r);}
 ch.position.set(52,0,-128);ch.rotation.y=.25;add(ch);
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
  const big=R()<.25;const s=big?.35+R()*.35:.08+R()*.14;const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),big?crM[n%3]:grM);m.scale.set(1,.6+R()*.5,.8+R()*.5);m.position.set(x,s*.4,z);m.rotation.set(R()*3,R()*3,R()*3);add(m,big);}

 // door on back wall (x 0..80) with frame
 {const dm=SM(0xc9a27c,.55),tm=SM(0xf3efe8,.5);const door=new THREE.Mesh(new THREE.BoxGeometry(78,200,3.5),dm);door.position.set(40,101.2,-158.6);add(door,false);
  for(const [x,w] of [[-1.5,5],[81.5,5]]){const f=new THREE.Mesh(new THREE.BoxGeometry(w,206,2.4),tm);f.position.set(x,103,-158.2);add(f,false);}
  const top=new THREE.Mesh(new THREE.BoxGeometry(88,5,2.4),tm);top.position.set(40,206,-158.2);add(top,false);
  for(const y of [55,150])for(const x of [21,59]){const pn=new THREE.Mesh(new THREE.BoxGeometry(30,y>100?70:60,.8),SM(0xbd956f,.6));pn.position.set(x,y,-156.6);add(pn,false);}
  const knob=new THREE.Mesh(new THREE.SphereGeometry(2.6,20,14),SM(0xc9ccd1,.25,.9));knob.position.set(70,95,-154.5);add(knob,false);}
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
// ---------------- hero state
const W0=V(60,0,14);W0.y=blH(60,14);const E=V(74.3,0,18);E.y=blH(74.3,18);
const LZ=18;const LAND=V(80.6,0,18);const PW0=V(92,0,-48),PW1=V(96.4,0,-55.4);
const NRM=V(-Math.cos(.4),0,Math.sin(.4)),TAN=V(Math.sin(.4),0,Math.cos(.4));
const HIDE=FOOT.clone().addScaledVector(NRM,2.0).addScaledVector(TAN,-2.6);HIDE.y=0;
const H0=HIDE.clone().addScaledVector(NRM,4.4);const BEND=H0.clone().addScaledVector(NRM,4.4).addScaledVector(TAN,.5);
const RL=(f,s,y,o)=>{const b=(o||H0).clone().addScaledVector(NRM,f).addScaledVector(TAN,s);b.y=y;return b;};
function beetleState(t){let p;const P0=BEND.clone().addScaledVector(NRM,5.5).addScaledVector(TAN,4);
 if(t<T(2))p=P0.clone().lerp(BEND,ease(clamp((t-1)/(T(2)-1))));else p=BEND.clone();
 const toH=H0.clone().sub(p).normalize();let dir=toH.clone();
 const turn=clamp((t-T(9)+.4)/1.6);const away=V(.25,0,1).normalize();dir.lerp(away,ease(turn)).normalize();
 const moving=t<T(2)||(t>T(6)-.5&&t<T(6)+1.2);
 if(t>T(6)-.5&&t<T(7)){p=BEND.clone().lerp(BEND.clone().addScaledVector(toH,.9),ease(clamp((t-T(6)+.5)/1.7)));}
 else if(t>=T(7))p=BEND.clone().addScaledVector(toH,.9);
 if(t>T(9)+1.0){p.addScaledVector(away,(t-T(9)-1.0)*.55);}
 return {p,dir,moving:moving||t>T(9)+1.0,sweep:Math.sin(t*1.7)*.6+(t>T(9)-.3?-.8*clamp((t-T(9)+.3)/1):0),lift:t>T(7)+.4&&t<T(9)?ease(clamp((t-T(7)-.4)/.8))*(1-clamp((t-T(9)+.6)/.6)):0};}
function heroState(t){const bs=beetleState(t);const look=bs.p.clone().sub(H0);const ry=Math.atan2(look.x,look.z);
 if(t<T(0)+1.6) return {p:H0.clone(),ry:ry-.5*(1-clamp((t-T(0))/1.6)),anim:'Kneeling_Idle',lt:t};
 if(t<T(0)+2.6) return {p:H0.clone(),ry,anim:'Idle',lt:t};
 if(t<T(5)) return {p:H0.clone(),ry,anim:'Idle',lt:t*.7};
 if(t<T(6)) return {p:H0.clone(),ry,anim:'Terrified',lt:t-T(5)+3};
 if(t<T(9)+.6) return {p:H0.clone(),ry,anim:'Idle',lt:1.2};
 if(t<T(10)+.8){const u=clamp((t-T(9)-.6)/(T(10)+.8-T(9)-.6));return {p:H0.clone().lerp(HIDE,ease(u)),ry,anim:'Walking',lt:-(t-T(9))*.55+5};}
 const out=NRM.clone();return {p:HIDE.clone(),ry:Math.atan2(out.x,out.z)+.6,anim:t<T(11)+.2?'Crouch_Idle':'Terrified',lt:t*.8};}
const HH=()=>{const h=heroState(SHT).p.clone();h.y+=2.0;return h;};const BB=()=>{const b=beetleState(SHT).p.clone();b.y+=.9;return b;};let SHT=0;
function shots(){const HD=HIDE.clone();const MID=RL(2.2,.2,1.2),BH=RL(4.4,.5,1.0);
 return [
 [0,T(0),[[0,RL(3,20,11),MID,40,.55,.12],[1,RL(2.5,17,8.5),MID,36,.55,.12]]],
 [T(0),T(1),[[0,RL(-4.8,1.0,3.6),RL(5,.6,.6),36,.5,.07],[1,RL(-4.4,.9,3.3),RL(4.5,.6,.6),33,.5,.07]]],
 [T(1),T(2),[[0,RL(7,15,1.8),"B",32,.5,.06],[1,RL(6.4,13.5,1.6),"B",30,.5,.06]]],
 [T(2),T(3),[[0,RL(2.2,16,2.6),MID,34,.5,.07],[1,RL(2.2,14.5,2.3),MID,32,.5,.07]]],
 [T(3),T(4),[[0,RL(1.4,-3.8,1.5),RL(3.0,.4,.9),30,.5,.05],[1,RL(1.6,-3.4,1.4),RL(3.0,.4,.9),27,.5,.05]]],
 [T(4),T(5),[[0,RL(8,13,15),MID,34,.55,.14],[1,RL(7,11.5,13),MID,32,.55,.13]]],
 [T(5),T(6),[[0,RL(1.0,8,2.4),RL(0,0,1.6),26,.5,.06],[1,RL(.8,7.2,2.2),RL(0,0,1.6),24,.5,.06]]],
 [T(6),T(7),[[0,RL(2.2,-16,1.4),MID,34,.5,.08],[1,RL(2.2,-14.5,1.3),MID,32,.5,.08]]],
 [T(7),T(8),[[0,RL(10,4.5,1.8),"B",30,.5,.06],[1,RL(9.2,4,1.6),"B",27,.5,.06]]],
 [T(8),T(9),[[0,RL(2.2,15,2.2),RL(2.2,.2,1.6),32,.5,.07],[1,RL(2.2,13.5,2.0),RL(2.2,.2,1.6),30,.5,.07]]],
 [T(9),T(10),[[0,RL(-2.5,-9,3.0),RL(0,0,1.4),32,.5,.07],[1,RL(-3,-8.5,2.8),RL(-2.2,0,1.3),30,.5,.07]]],
 [T(10),T(11),[[0,RL(-1.5,-8.5,1.8,HD),RL(.5,1,1.3,HD),30,.5,.07],[1,RL(-1.2,-7.5,1.6,HD),RL(.5,1,1.2,HD),28,.5,.07]]],
 [T(11),END-4.6,[[0,RL(1,-9,6,HD),RL(0,0,1,HD),34,.52,.09],[1,RL(.8,-8,4.5,HD),RL(0,0,1,HD),31,.52,.09]]],
 [END-4.6,END,[[0,RL(3,-13,10,HD),RL(0,0,1,HD),36,.55,.12],[1,RL(30,-30,55,HD),RL(4,0,0,HD),44,.56,.18]]],
];}
let SH=null;
function camAt(t){if(!SH)SH=shots();SHT=t;let s=SH[SH.length-1];for(const x of SH){if(t>=x[0]&&t<x[1]){s=x;break;}}
 const u=clamp((t-s[0])/Math.max(.01,s[1]-s[0]));const K=s[2];let k=0;while(k<K.length-2&&u>K[k+1][0])k++;const a=K[k],b=K[k+1];const v=ease(clamp((u-a[0])/Math.max(.001,b[0]-a[0])));
 if(a[1]==="pov"){const hs=heroState(t);const eye=hs.p.clone().add(V(Math.sin(hs.ry)*.35,2.6*HS/1.22+.2,Math.cos(hs.ry)*.35));const pt=lerp(a[2],b[2],v);const fwd=V(Math.sin(hs.ry)*Math.cos(pt),Math.sin(pt),Math.cos(hs.ry)*Math.cos(pt));return {p:eye,q:eye.clone().add(fwd.multiplyScalar(5)),fov:lerp(a[3],b[3],v),band:a[4],bw:a[5],pov:true};}
 const R=k=>k==="H"?HH():k==="B"?BB():k;const qa=R(a[2]),qb=R(b[2]);
 return {p:a[1].clone().lerp(b[1],v),q:qa.clone().lerp(qb,v),fov:lerp(a[3],b[3],v),band:lerp(a[4],b[4],v),bw:lerp(a[5],b[5],v)};}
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
  if(nm==='Idle'){const bb=new THREE.Box3().setFromObject(o);const h=bb.max.y-bb.min.y;o.scale.multiplyScalar(3/h);o.position.y=-bb.min.y*3/h;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const ms=Array.isArray(m.material)?m.material:[m.material];ms.forEach(q=>{q.envMapIntensity=.45;if('roughness'in q)q.roughness=.75;if('metalness'in q)q.metalness=0;if('shininess'in q)q.shininess=8;});}});glbHero.add(o);MX=new THREE.AnimationMixer(o);window.CHAR=o;}
  if(--left===0){for(const k in clips)ACT[k]=MX.clipAction(clips[k]);setTimeout(()=>{window.GLB_READY=1;},2500);}}));}
let CB=null;const _wp=new THREE.Vector3();
function groundChar(gy){if(!window.CHAR)return;if(!CB){CB=[];window.CHAR.traverse(b=>{if(b.isBone&&/(Foot|ToeBase|Toe_End|Leg)$/.test(b.name)&&!/UpLeg/.test(b.name))CB.push(b);});}
 glbHero.updateMatrixWorld(true);let mn=1e9;for(const b of CB){b.getWorldPosition(_wp);if(_wp.y<mn)mn=_wp.y;}if(mn<1e8)glbHero.position.y+=gy+.09-mn;}
function charPose(name,lt){if(!MX)return;const A=ACT[name];if(CUR!==A){for(const k in ACT)ACT[k].stop();A.play();CUR=A;}A.time=lt%A.getClip().duration;MX.update(0);}
window._dbg=t=>{const h=heroState(t),b=beetleState(t);return {t,h:[h.p.x,h.p.z,h.ry,h.anim].map(v=>typeof v=="number"?+v.toFixed(2):v),b:[b.p.x,b.p.z,b.dir.x,b.dir.z].map(v=>+v.toFixed(2)),HD:typeof HD!="undefined"?[HD.x,HD.z].map(v=>+v.toFixed(2)):0,FOOT:[FOOT.x,FOOT.y,FOOT.z].map(v=>+v.toFixed(2))}};
window.renderFrame=function(t){
 gas.forEach(s=>{s.material.opacity=0;});
 const hs=heroState(t);hero.visible=!hs.hide;hero.position.copy(hs.p);hero.rotation.set(0,hs.ry,0);const U=hero.userData;
 walkAnim(hero,t*8,hs.w||0);U.head.rotation.x=0;U.knees[0].rotation.x=0;U.knees[1].rotation.x=0;U.arms[0].rotation.z=0;U.arms[1].rotation.z=0;
 if(hs.look){U.head.rotation.x=.45*hs.look;}
 if(hs.shiver){hero.position.x+=Math.sin(t*60)*.012;U.arms[0].rotation.z=-.4*hs.shiver;U.arms[1].rotation.z=.4*hs.shiver;}
 if(hs.climb){const c=hs.climb,ph=hs.ph||0;U.arms[0].rotation.x=-2.7*c+.35*Math.sin(ph)*c;U.arms[1].rotation.x=-2.7*c-.35*Math.sin(ph)*c;U.legs[0].rotation.x=-.35*Math.sin(ph)*c-.25*c;U.legs[1].rotation.x=.35*Math.sin(ph)*c-.25*c;hero.position.y+=Math.abs(Math.sin(ph))*.05*c;}
 if(hs.crouch){const c=hs.crouch;hero.rotation.x=.42*c;hero.position.y-=.18*HS*c;U.legs[0].rotation.x+=-.55*c;U.legs[1].rotation.x+=-.55*c;if(!hs.reach){U.arms[0].rotation.x=-.5*c;U.arms[1].rotation.x=-.5*c;}}
 if(hs.reach){U.arms[1].rotation.x=-1.5*hs.reach;U.arms[0].rotation.x=-.3;}
 if(hs.kneel){const k=hs.kneel;hero.position.y-=.38*HS*k;U.legs[0].rotation.x=-.12*k;U.legs[1].rotation.x=-.12*k;U.knees[0].rotation.x=1.55*k;U.knees[1].rotation.x=1.55*k;hero.rotation.x=.22*k;U.arms[0].rotation.x=-.25*k;U.arms[0].rotation.z=-.12*k;
  const d=hs.drink;let m=0;if(d>0){const c=(d%2.2)/2.2;m=c<.35?0:(c<.55?(c-.35)/.2:(c<.8?1:1-(c-.8)/.2));m=m*m*(3-2*m);}
  const down=d>0?1:clamp(1+d);U.arms[1].rotation.x=lerp(-1.05*down,-2.39,m);U.arms[1].rotation.z=lerp(0,-.78,m);U.head.rotation.x=lerp(.35*k,-.15,m);}
 if(hs.breath){U.torso.scale.y=1+Math.sin(t*4.5)*.03;}else U.torso.scale.y=1;
 breath.forEach(b=>{b.material.opacity=0;});
 spider.position.set(18,48.2+sheetH(18,-64.5),-64.5);spiderPose(t,0);
 // motes drift down slowly (air resistance beat)
 motes.forEach(m=>{const d=m.userData;const on=false;const y=d.y0-((t-T(3)+1)*d.v)%22;m.position.set(d.x+Math.sin(t*.7+d.ph)*.8,y,d.z+Math.cos(t*.5+d.ph)*.6);m.material.opacity=on?.85:0;});
 // droplet wobble when touched
 const tw=clamp((t-T(10)-1.0)/2.5);drops[0].scale.set(1+Math.sin(t*14)*.03*tw,.72-Math.sin(t*14)*.02*tw,1);
 // centipede emerges in the dark
 {const bs=beetleState(t);cent.visible=true;centPose(t,bs.p,bs.dir,{sweep:bs.sweep,lift:bs.lift,still:bs.moving?0:T(2)});}
 // fridge hum
 const TH=[T(11)+.35,T(11)+1.15,T(11)+1.95,T(11)+2.75,T(11)+3.55];let vib=0;for(const q of TH){const d=t-q;if(d>0&&d<.45)vib+=Math.exp(-d*9)*Math.sin(d*60)*.9;}
 // light: dims toward the end
 const dk=.62;hemi.intensity=.6-dk*.45;sun.intensity=2.3-dk*1.8;darkL.intensity=dk*2.2;hemi.color.set(0xbcd2ff);{let fl=0;for(const q of TH){const d=t-q;if(d>-.05&&d<.6)fl=Math.max(fl,1-Math.abs(d-.08)/.55);}doorL.intensity=t>T(11)?(.6+1.8*fl)*clamp((t-T(11))/.6):0;doorS.material.opacity=t>T(11)?(.35+.65*fl)*clamp((t-T(11))/.6):0;}
 THP.visible=false;hero.visible=false;
 glbHero.position.copy(hs.p);{charPose(hs.anim,hs.lt);groundChar(0);}glbHero.rotation.set(0,hero.rotation.y,0);glbHero.visible=!!window.GLB_READY;if(window.GLB_READY)hero.visible=false;
 let c=camAt(t);if(c.pov){hero.visible=false;glbHero.visible=false;}
 if(vib){c.p=c.p.clone().add(V(Math.sin(t*70)*.06*vib,Math.cos(t*83)*.09*vib,0));c.q=c.q.clone().add(V(0,vib*.05,0));}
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