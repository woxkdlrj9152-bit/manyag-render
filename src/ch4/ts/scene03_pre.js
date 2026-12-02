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
const fd=new THREE.Mesh(new THREE.BoxGeometry(2,80,52),MM(0xd5dadf));fd.position.set(29,0,0);fd.rotation.y=-.35;fr.add(fd);
const fl=new THREE.Mesh(new THREE.BoxGeometry(1,8,30),new THREE.MeshBasicMaterial({color:0x3ad06a}));fl.position.set(-28,30,0);fr.add(fl);
const hz=new THREE.Mesh(new THREE.BoxGeometry(10,6,1),MM(0xf2c23a));hz.position.set(0,20,27.6);fr.add(hz);
fr.rotation.z=Math.PI/2;fr.position.set(150,28,-120);fr.rotation.y=.4;scene.add(fr);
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
 const pd=new THREE.Mesh(blobG(15,10,.7),PM);pd.position.set(118,.05,-80);pd.rotation.y=.5;pd.receiveShadow=true;pd.renderOrder=1;scene.add(pd);
 const wet=new THREE.MeshStandardMaterial({color:0x2a160a,transparent:true,opacity:.28,roughness:.3,depthWrite:false});const rimM=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.55});
 for(const [rx,rz,sd,x,z,ry,y] of [[15,10,.7,118,-80,.5,.05],[12,2.6,2.1,107.5,-68.5,-2.3,.045],[4,1.8,4.2,100.5,-61,-2.2,.04]]){const st=new THREE.Mesh(blobG(rx*1.06,rz*1.12,sd),wet);st.position.set(x,.02,z);st.rotation.y=ry;st.renderOrder=0;scene.add(st);
  const ln=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(blobPts(rx,rz,sd)),rimM);ln.position.set(x,y+.02,z);ln.rotation.y=ry;scene.add(ln);}
 const tr=new THREE.Mesh(blobG(12,2.6,2.1),PM);tr.position.set(107.5,.045,-68.5);tr.rotation.y=-2.3;tr.renderOrder=2;scene.add(tr);
 const tr2=new THREE.Mesh(blobG(4,1.8,4.2),PM);tr2.position.set(100.5,.04,-61);tr2.rotation.y=-2.2;tr2.renderOrder=3;scene.add(tr2);}
const drops=[];{const D=[[97.25,-56.8,.55],[99.0,-58.6,.4],[95.6,-58.2,.3],[98.6,-55.2,.35],[100.2,-60.0,.5],[101.4,-57.4,.28]];for(const [x,z,r] of D){const d=new THREE.Mesh(new THREE.SphereGeometry(r,48,24),WM);d.scale.y=.72;d.position.set(x,r*.72*.92,z);d.castShadow=true;scene.add(d);drops.push(d);}}
// dust motes
const motes=[];{const mt=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,250,235,.9)');gr.addColorStop(1,'rgba(255,250,235,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);})();
 for(let k=0;k<40;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:mt,transparent:true,depthWrite:false,opacity:.0}));s.scale.setScalar(.25+rnd()*.35);s.userData={x:74+rnd()*14,z:10+rnd()*16,y0:60+rnd()*12,v:.6+rnd()*.9,ph:rnd()*6};scene.add(s);motes.push(s);}}
// ground beetle in the dark (same detail level as the CH.1 spider)
const cent=new THREE.Group();const BL=[];{const bm=new THREE.MeshStandardMaterial({color:0x2b2119,roughness:.32,metalness:.15});const dm=new THREE.MeshStandardMaterial({color:0x17110c,roughness:.4});const lm=new THREE.MeshStandardMaterial({color:0x3a2c20,roughness:.55});const em=new THREE.MeshStandardMaterial({color:0x050505,roughness:.15});
 const mkb=(g,m,sx,sy,sz,x,y,z)=>{const o=new THREE.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=true;cent.add(o);return o;};
 mkb(new THREE.SphereGeometry(1,24,16),bm,.82,.46,1.22,0,.62,-.6);
 mkb(new THREE.BoxGeometry(.03,.04,2.2),dm,1,1,1,0,1.07,-.6);
 mkb(new THREE.SphereGeometry(1,20,14),bm,.6,.34,.46,0,.62,.62);
 mkb(new THREE.SphereGeometry(1,16,12),bm,.34,.26,.32,0,.56,1.12);
 for(const x of [-.24,.24])mkb(new THREE.SphereGeometry(.09,10,8),em,1,1,1,x,.66,1.24);
 for(const sd of [-1,1]){const m=mkb(new THREE.ConeGeometry(.05,.32,6),dm,1,1,1,sd*.1,.48,1.44);m.rotation.set(Math.PI/2,0,-sd*.5);
  const a=new THREE.Mesh(new THREE.CylinderGeometry(.025,.02,1,5),lm),b2=new THREE.Mesh(new THREE.CylinderGeometry(.02,.012,1,5),lm);cent.add(a);cent.add(b2);seg(a,V(sd*.14,.7,1.3),V(sd*.5,1.05,1.85));seg(b2,V(sd*.5,1.05,1.85),V(sd*.75,.95,2.45));}
 for(const sd of [-1,1])for(let k=0;k<3;k++){const a=new THREE.Mesh(new THREE.CylinderGeometry(.07,.055,1,7),lm),b2=new THREE.Mesh(new THREE.CylinderGeometry(.05,.022,1,7),lm);a.castShadow=b2.castShadow=true;cent.add(a);cent.add(b2);BL.push({sd,k,a,b:b2});}
 cent.scale.setScalar(1.25);scene.add(cent);}
function centPose(t,head,dir){cent.position.copy(head);cent.position.y=Math.abs(Math.sin(t*9))*.04;cent.rotation.y=Math.atan2(dir.x,dir.z);
 for(const L of BL){const zk=[.55,.2,-.2][L.k];const grp=(L.k%2===0)===(L.sd>0)?0:Math.PI;const ph=t*9+grp;const sw=Math.sin(ph);const lift=Math.max(0,Math.cos(ph))*.25;
  const H=V(L.sd*.36,.5,zk),K=V(L.sd*1.05,.95+lift,zk+[.35,0,-.35][L.k]+sw*.15),F=V(L.sd*1.7,lift*.6,zk+[.85,.05,-.95][L.k]+sw*.35);seg(L.a,H,K);seg(L.b,K,F);}}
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
scene.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(!m||!m.isMeshStandardMaterial||m.bumpMap||m.transparent)return;if(o===floor)return;m.bumpMap=clayN;m.bumpScale=.25;m.envMapIntensity=.35;m.roughness=Math.max(m.roughness,.62);m.needsUpdate=true;});
// ---------------- hero state
const W0=V(60,0,14);W0.y=blH(60,14);const E=V(74.3,0,18);E.y=blH(74.3,18);
const LZ=18;const LAND=V(80.6,0,18);const PW0=V(92,0,-48),PW1=V(96.4,0,-55.4);
function heroState(t){
 if(t<T(0)) return {p:W0.clone(),ry:1.28,w:0};
 if(t<T(1)){const u=clamp((t-T(0))/(T(1)-T(0)-.4));const p=W0.clone().lerp(E,u);p.y=blH(p.x,p.z);return {p,ry:1.28,w:u<1?.8:0};}
 if(t<T(6)) return {p:E.clone(),ry:Math.PI/2,w:0,shiver:t>T(3)?0:.5,look:t>T(1)&&t<T(3)?1:(t>T(5)?1:0)};
 const c0=T(6)+.9,c1=T(7)+1.4;
 if(t<c0){const u=ease(clamp((t-T(6))/.9));const p=E.clone().lerp(V(hangX(LZ,50)+1.0,50.2,LZ),u);return {p,ry:lerp(Math.PI/2,-Math.PI/2,u),w:0,climb:u};}
 if(t<c1){const u=clamp((t-c0)/(c1-c0));const y=lerp(50.2,8.6,u);return {p:V(hangX(LZ,y)+1.0,y,LZ),ry:-Math.PI/2,climb:1,ph:(t-c0)*7};}
 if(t<c1+.42){const u=clamp((t-c1)/.42);const y=8.6*(1-u*u);return {p:V(hangX(LZ,8.6)+1.0+u*1.6,y,LZ),ry:-Math.PI/2,climb:1-u,ph:0};}
 if(t<T(8)){const k=clamp(1-(t-c1-.42)/1.8);return {p:LAND.clone(),ry:-Math.PI/2+(1-k)*.4,crouch:k*.9,breath:1};}
 if(t<T(9)+1){const u=clamp((t-T(8))/(T(9)+1-T(8)));return {p:PW0.clone().lerp(PW1,ease(u)),ry:2.6,w:u<.95?.75:0};}
 if(t<T(10)) return {p:PW1.clone(),ry:2.6,w:0,look:.6};
 if(t<T(11)){const u=ease(clamp((t-T(10))/1.0));const p=PW1.clone().add(V(.52,0,-.85).multiplyScalar(.45*u));return {p,ry:2.6,kneel:u,drink:t-T(10)-1.0};}
 {const u=clamp((t-T(11))/1.2);return {p:PW1.clone(),ry:lerp(2.6,2.25,ease(u)),crouch:.75*(1-ease(u)),reach:0,look:0};}}
// ---------------- shots
const HH=()=>{const h=heroState(SHT).p.clone();h.y+=1.6;return h;};let SHT=0;
function shots(){return [
 [0,T(0),[[0,V(178,36,96),V(74,40,10),44,.55,.14],[1,V(158,40,74),V(74,44,14),42,.55,.13]]],
 [T(0),T(1),[[0,V(52,59.5,30),"H",36,.5,.08],[1,V(60,58.5,31),"H",34,.5,.08]]],
 [T(1),T(2),[[0,V(81.2,55,16.5),V(86,0,24),62,.5,.35],[1,V(81.6,54.4,17.2),V(88,0,23),54,.5,.35]]],
 [T(2),T(3),[[0,V(77,55.5,21),V(73.5,52,18),40,.5,.1],[.25,V(86,60,30),V(76,40,18),42,.52,.12],[1,V(210,70,130),V(76,26,16),46,.55,.18]]],
 [T(3),T(4),[[0,V(82,56,31),V(74,52.5,18),34,.5,.08],[1,V(81,55.4,29),V(74,52,18),31,.5,.08]]],
 [T(4),T(5),[[0,V(79.5,62,19.5),V(86,0,18),46,.5,.2],[1,V(79,60,19.3),V(86,0,18),40,.5,.2]]],
 [T(5),T(6),[[0,V(66,57.5,13.5),V(84,34,22),40,.5,.12],[1,V(67.5,57,14.2),V(84,30,22),38,.5,.12]]],
 [T(6),T(6)+.9,[[0,V(68,58.5,10),"H",36,.5,.1],[1,V(69,58,9.5),"H",34,.5,.1]]],
 [T(6)+.9,T(6)+(T(7)-T(6))*.55,[[0,V(86,53,25),"H",34,.5,.08],[1,V(85.5,44,25),"H",32,.5,.08]]],
 [T(6)+(T(7)-T(6))*.55,T(7)+1.0,[[0,V(130,32,52),"H",36,.5,.12],[1,V(124,22,48),"H",36,.5,.12]]],
 [T(7)+1.0,T(8),[[0,V(95,3.2,31),V(81,3,18),34,.5,.08],[1,V(91,2.6,26.5),V(81,1.8,18),30,.5,.07]]],
 [T(8),T(9),[[0,V(97,15,-24),V(112,3,-76),40,.52,.12],[1,V(97,8,-36),V(104,2,-64),38,.5,.1]]],
 [T(9),T(10),[[0,V(99.2,1.0,-58.9),V(96.4,1.5,-55.4),34,.5,.07],[1,V(98.8,0.85,-58.4),V(96.4,1.6,-55.4),28,.5,.06]]],
 [T(10),T(11),[[0,V(100.6,3.0,-51.2),V(96.9,1.0,-56.3),34,.5,.08],[1,V(100.1,2.6,-51.9),V(96.9,.9,-56.3),30,.5,.07]]],
 [T(11),END-4.6,[[0,V(93.4,2.6,-49.8),V(106,1.4,-66),36,.5,.08],[1,V(93.8,2.4,-50.6),V(105,1.2,-65),32,.5,.07]]],
 [END-4.6,END,[[0,V(100,20,-28),V(100,1,-58),44,.55,.14],[1,V(122,58,4),V(100,0,-58),48,.55,.18]]],
];}
let SH=null;
function camAt(t){if(!SH)SH=shots();SHT=t;let s=SH[SH.length-1];for(const x of SH){if(t>=x[0]&&t<x[1]){s=x;break;}}
 const u=clamp((t-s[0])/Math.max(.01,s[1]-s[0]));const K=s[2];let k=0;while(k<K.length-2&&u>K[k+1][0])k++;const a=K[k],b=K[k+1];const v=ease(clamp((u-a[0])/Math.max(.001,b[0]-a[0])));
 if(a[1]==="pov"){const hs=heroState(t);const eye=hs.p.clone().add(V(Math.sin(hs.ry)*.35,2.6*HS/1.22+.2,Math.cos(hs.ry)*.35));const pt=lerp(a[2],b[2],v);const fwd=V(Math.sin(hs.ry)*Math.cos(pt),Math.sin(pt),Math.cos(hs.ry)*Math.cos(pt));return {p:eye,q:eye.clone().add(fwd.multiplyScalar(5)),fov:lerp(a[3],b[3],v),band:a[4],bw:a[5],pov:true};}
 const qa=a[2]==="H"?HH():a[2],qb=b[2]==="H"?HH():b[2];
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
 motes.forEach(m=>{const d=m.userData;const on=t>T(3)-.5&&t<T(5);const y=d.y0-((t-T(3)+1)*d.v)%22;m.position.set(d.x+Math.sin(t*.7+d.ph)*.8,y,d.z+Math.cos(t*.5+d.ph)*.6);m.material.opacity=on?.85:0;});
 // droplet wobble when touched
 const tw=clamp((t-T(10)-1.0)/2.5);drops[0].scale.set(1+Math.sin(t*14)*.03*tw,.72-Math.sin(t*14)*.02*tw,1);
 // centipede emerges in the dark
 const cu=clamp((t-T(11)+.3)/6);const head=V(113,0,-74).lerp(V(104.5,0,-64.5),cu);cent.visible=t>T(11)-1;centPose(t,head,V(-.67,0,.74).normalize());
 // fridge hum
 const vib=(t>T(8)&&t<T(9))?Math.sin(t*95)*.25:0;fr.position.y=28+vib*.2;
 // light: dims toward the end
 const dk=clamp((t-T(11)+.5)/2.5)*(1-clamp((t-(END-4.6))/1.5)*.6);hemi.intensity=.6-dk*.45;sun.intensity=2.3-dk*1.8;darkL.intensity=dk*2.2;hemi.color.set(0xbcd2ff);
 THP.visible=t>=T(6)+.9&&t<T(6)+(T(7)-T(6))*.55;
 glbHero.position.copy(hs.p);{const nm=hs.climb?'Climbing':hs.kneel?'Kneeling_Idle':hs.crouch?'Crouch_Idle':hs.shiver?'Terrified':(hs.w>0?'Walking':'Idle');charPose(nm,t);if(!hs.climb)groundChar(hs.p.y);}glbHero.rotation.set(0,hero.rotation.y,0);glbHero.visible=hero.visible&&!!window.GLB_READY;if(window.GLB_READY)hero.visible=false;
 let c=camAt(t);if(c.pov){hero.visible=false;glbHero.visible=false;}
 if(vib){c.p=c.p.clone().add(V(Math.sin(t*70)*.02,Math.cos(t*83)*.02,0));}
 cam.fov=c.fov;cam.updateProjectionMatrix();cam.position.copy(c.p);cam.lookAt(c.q);
 const f=c.q.clone();sun.target.position.copy(f);sun.position.set(f.x+220,f.y+150,f.z+40);
 renderer.render(scene,cam);
 octx.filter='none';octx.drawImage(renderer.domElement,0,0,W,H);
 blurPass(5,c.band,c.bw,.06);blurPass(13,c.band,c.bw+.06,.12);
 tctx.clearRect(0,0,W,H);tctx.filter=`saturate(${1.22-dk*.3}) contrast(1.07)`;tctx.drawImage(out,0,0);tctx.filter='none';octx.drawImage(tmp,0,0);
 const vg=octx.createRadialGradient(W/2,H*.48,H*.28,W/2,H*.5,H*.78);vg.addColorStop(0,'rgba(8,10,16,0)');vg.addColorStop(1,`rgba(8,10,16,${.38+dk*.25})`);octx.fillStyle=vg;octx.fillRect(0,0,W,H);
 octx.globalAlpha=.035;octx.drawImage(GR,(Math.floor(t*30)*97)%256-256,(Math.floor(t*30)*53)%256-256,W+512,H+512);octx.globalAlpha=1;
};
})();