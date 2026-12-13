(function(){
const W=1080,H=1920,RW=900,RH=1600;
const B=window.BEATS;const T=i=>B.T[Math.max(0,Math.min(B.T.length-1,i))];const END=B.END;
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(RW,RH,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.55;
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
// canvas -> DataTexture (pixels copied now; a 2D canvas can be discarded by the browser before a lazy GPU upload)
function CT(c){const g=c.getContext('2d');const w=c.width,h=c.height;const src=g.getImageData(0,0,w,h).data;const d=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)d.set(src.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);
 const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;}
const AN=renderer.capabilities.getMaxAnisotropy();
const [plankTex,plankBump]=(()=>{const S=1024,c=document.createElement('canvas'),bc=document.createElement('canvas');c.width=c.height=bc.width=bc.height=S;const g=c.getContext('2d'),gb=bc.getContext('2d');gb.fillStyle='#808080';gb.fillRect(0,0,S,S);
 const W=128,cols=[[150,104,68],[142,97,62],[158,111,73],[146,100,64],[136,92,58],[154,108,70],[148,102,66],[140,95,60]];
 for(let i=0;i<8;i++){const [r,gg,bb]=cols[i];g.fillStyle=`rgb(${r},${gg},${bb})`;g.fillRect(i*W,0,W,S);
  for(let k=0;k<70;k++){const x=i*W+rnd()*W,w=.6+rnd()*2.2,a=.04+rnd()*.09,ph=rnd()*6;g.strokeStyle=`rgba(${70+rnd()*20},${40+rnd()*15},${22},${a})`;g.lineWidth=w;g.beginPath();for(let y=0;y<=S;y+=16){const xx=x+Math.sin(y*.012+ph)*3+Math.sin(y*.05+ph*2)*.8;y?g.lineTo(xx,y):g.moveTo(xx,y);}g.stroke();}
  for(let k=0;k<2;k++){const cx=i*W+20+rnd()*(W-40),cy=rnd()*S;const gr=g.createRadialGradient(cx,cy,0,cx,cy,10+rnd()*8);gr.addColorStop(0,'rgba(80,48,26,.55)');gr.addColorStop(1,'rgba(80,48,26,0)');g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy,9,16,0,0,7);g.fill();}
  const end=(i*389)%S;
  g.fillStyle='rgba(55,33,18,.75)';g.fillRect(i*W,0,3,S);g.fillRect(i*W,end,W,3);gb.fillStyle='#202020';gb.fillRect(i*W,0,3,S);gb.fillRect(i*W,end,W,3);
  gb.fillStyle='rgba(150,150,150,.25)';gb.fillRect(i*W+3,0,W-6,S);}
 const t=CT(c),tb=CT(bc);for(const x of [t,tb]){x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(3,3);x.anisotropy=AN;}t.colorSpace=THREE.SRGBColorSpace;return [t,tb];})();
const floor=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({map:plankTex,bumpMap:plankBump,bumpScale:.6,roughness:.62,envMapIntensity:.3}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
// ---------------- soft room environment for reflections (water, clay sheen)
{const es=new THREE.Scene();const sg=new THREE.SphereGeometry(100,32,16);const cols=[];const pp=sg.attributes.position;
 for(let i=0;i<pp.count;i++){const y=pp.getY(i)/100;const c=new THREE.Color().setRGB(.55+.35*Math.max(0,y),.52+.33*Math.max(0,y),.5+.38*Math.max(0,y));if(y<0)c.setRGB(.35,.25,.18);cols.push(c.r,c.g,c.b);}
 sg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));es.add(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 const wq=new THREE.Mesh(new THREE.PlaneGeometry(60,50),new THREE.MeshBasicMaterial({color:0xfff4e0}));wq.position.set(95,30,-20);wq.lookAt(0,0,0);es.add(wq);
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,.02).texture;}
// ================= 만약 3cm로 하룻밤: 침대 밑 세트 (cm 단위) =================
const K=k=>B.K[k],HAS=k=>(k in B.K);
const KK=(...ks)=>{for(const k of ks)if(HAS(k))return K(k);return END;};
scene.background=new THREE.Color(0x0d1220);scene.fog=new THREE.Fog(0x0d1220,70,260);
// ---- lights: 밤. 방 쪽(+z)에서 들어오는 달빛, 침대 밑은 어둑
const hemi=new THREE.HemisphereLight(0x8aa4d8,0x2a2018,0.5);scene.add(hemi);
const amb=new THREE.AmbientLight(0x9fb4e0,0.12);scene.add(amb);
const moon=new THREE.SpotLight(0xa8c2ff,260,260,0.55,0.85,1.6);moon.position.set(18,34,95);moon.target.position.set(-2,0,-6);
moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);moon.shadow.bias=-0.0004;moon.shadow.radius=6;scene.add(moon);scene.add(moon.target);
const bounce=new THREE.PointLight(0x6f86c4,30,70,1.8);bounce.position.set(0,6,24);scene.add(bounce);
const warmL=new THREE.PointLight(0xffa860,0,9,1.6);scene.add(warmL);
// ---- bed (underside is the "sky")
const BEDY=24,BEDZ=14;
const slatTex=(()=>{const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');g.fillStyle='#3a2a1f';g.fillRect(0,0,512,512);
 for(let i=0;i<8;i++){g.fillStyle=i%2?'#2e2118':'#45321f';g.fillRect(0,i*64,512,56);g.fillStyle='#1a120c';g.fillRect(0,i*64+56,512,8);
  for(let k=0;k<30;k++){g.strokeStyle=`rgba(20,12,6,${.1+rnd()*.15})`;g.lineWidth=1+rnd()*2;const y=i*64+rnd()*56;g.beginPath();g.moveTo(0,y);for(let x=0;x<=512;x+=32)g.lineTo(x,y+Math.sin(x*.02+k)*3);g.stroke();}}
 const t=CT(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,3);t.colorSpace=THREE.SRGBColorSpace;return t;})();
const bedM=new THREE.MeshStandardMaterial({map:slatTex,roughness:.85,color:0xb0a090});
const bed=new THREE.Mesh(new THREE.BoxGeometry(190,30,170),bedM);bed.position.set(0,BEDY+15,BEDZ-85);bed.castShadow=true;bed.receiveShadow=true;scene.add(bed);
const valance=new THREE.Mesh(new THREE.BoxGeometry(190,6,1.2),MM(0x5a4a6e));valance.position.set(0,BEDY+3,BEDZ+.6);valance.castShadow=true;scene.add(valance);
for(const [x,z] of [[-90,BEDZ-2],[90,BEDZ-2],[-90,BEDZ-168],[90,BEDZ-168]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.2,BEDY,24),MM(0x4a3526));l.position.set(x,BEDY/2,z);l.castShadow=l.receiveShadow=true;scene.add(l);}
// far room: wall + window glow (moon) beyond DOF
{const w=new THREE.Mesh(new THREE.PlaneGeometry(600,300),MM(0x3a4258));w.position.set(0,150,240);w.rotation.y=Math.PI;scene.add(w);
 const win=new THREE.Mesh(new THREE.PlaneGeometry(90,120),new THREE.MeshBasicMaterial({color:0x9fb8f0}));win.position.set(40,120,238);win.rotation.y=Math.PI;scene.add(win);
 const sk=new THREE.Mesh(new THREE.BoxGeometry(70,8,30),MM(0x2b3142));sk.position.set(-70,4,150);scene.add(sk);}
// ---- dust bunnies
const fluffT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(128,124,117,.85)');gr.addColorStop(.6,'rgba(112,108,101,.45)');gr.addColorStop(1,'rgba(100,96,90,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return CT(c);})();
function dust(x,z,r,sd){const g=new THREE.Group();g.position.set(x,r*.42,z);let s=sd;const R=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};
 for(let i=0;i<70;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:fluffT,color:0x9a968e,transparent:true,depthWrite:false,opacity:.42}));const d=new THREE.Vector3(R()-.5,(R()-.5)*.6,R()-.5).normalize().multiplyScalar(r*(.15+R()*.35));sp.position.copy(d);const sc=r*(.35+R()*.35);sp.scale.set(sc,sc,1);g.add(sp);}
 const pos=[];for(let i=0;i<260;i++){const a=new THREE.Vector3(R()-.5,(R()-.5)*.6,R()-.5).multiplyScalar(r*.9);const b=a.clone().add(new THREE.Vector3(R()-.5,(R()-.5)*.5,R()-.5).normalize().multiplyScalar(r*(.15+R()*.25)));pos.push(a.x,a.y,a.z,b.x,b.y,b.z);}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x8f8b84,transparent:true,opacity:.35})));
 scene.add(g);return g;}
const DUST=[dust(-24,-16,6.5,7),dust(25,-40,4.2,9),dust(-6,-30,3.2,13),dust(33,-9,5,17),dust(-34,4,3.4,21),dust(-46,-30,7,23)];
// ---- tissue (thin, crumpled)
const TIS=V(-11,0,-3);
{const g=new THREE.PlaneGeometry(13,12,64,60);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const e=Math.max(Math.abs(x)/6.5,Math.abs(z)/6);let h=.05+.18*Math.abs(Math.sin(x*1.3+z*.7))+.12*Math.abs(Math.sin(z*2.1-x*.4))+Math.pow(Math.max(0,e-.75),2)*1.3;p.setY(i,h);}
 g.computeVertexNormals();const tt=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.fillStyle='#d8d6d0';q.fillRect(0,0,512,512);
 for(let i=0;i<2600;i++){q.strokeStyle=`rgba(${150+rnd()*60},${150+rnd()*60},${150+rnd()*55},.35)`;q.lineWidth=.6;const x=rnd()*512,y=rnd()*512,a=rnd()*6.28,l=4+rnd()*14;q.beginPath();q.moveTo(x,y);q.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);q.stroke();}
 for(let y=0;y<512;y+=16)for(let x=(y/16%2)*8;x<512;x+=16){q.fillStyle='rgba(120,120,115,.18)';q.beginPath();q.arc(x,y,2.2,0,6.3);q.fill();}
 const t=CT(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tt,bumpMap:tt,bumpScale:.15,color:0xb8b6b0,roughness:.95,side:THREE.DoubleSide}));m.position.copy(TIS);m.rotation.y=.35;m.castShadow=m.receiveShadow=true;scene.add(m);
 // perforation line
 const pl=new THREE.Mesh(new THREE.BoxGeometry(12.6,.02,.06),MM(0xd8d6d0));pl.position.set(TIS.x,.32,TIS.z+1.5);pl.rotation.y=.35;scene.add(pl);}
// ---- sock (knit tube lying on the floor; opening faces +z toward the room)
const SOCK=new THREE.CatmullRomCurve3([V(11,3,3.2),V(11.4,3,-4),V(12.6,3,-11),V(15.5,3,-16.5),V(20.5,3,-19.5),V(26,3,-20.5)]);
const SR=3.0,SQ=.8; // radius, vertical squash -> interior height 4.8
const knit=(()=>{const c=document.createElement('canvas');c.width=2048;c.height=256;const g=c.getContext('2d');g.fillStyle='#5d636d';g.fillRect(0,0,2048,256);
 for(let y=0;y<256;y+=8){for(let x=0;x<2048;x+=10){const v=78+((x*7+y*13)%19);g.strokeStyle=`rgb(${v},${v+3},${v+8})`;g.lineWidth=2.2;g.beginPath();g.moveTo(x,y+1);g.lineTo(x+5,y+7);g.lineTo(x+10,y+1);g.stroke();}}
 for(let x=0;x<2048;x+=10){g.fillStyle='rgba(30,32,40,.25)';g.fillRect(x,0,1,256);}
 for(const [a,b] of [[90,150],[180,215]]){g.fillStyle='rgba(44,58,96,.92)';g.fillRect(a,0,b-a,256);for(let y=0;y<256;y+=8)for(let x=a;x<b;x+=10){g.strokeStyle='rgba(70,88,140,.7)';g.lineWidth=2;g.beginPath();g.moveTo(x,y+1);g.lineTo(x+5,y+7);g.lineTo(x+10,y+1);g.stroke();}}
 g.fillStyle='rgba(44,58,96,.9)';g.fillRect(1900,0,148,256);
 const t=CT(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=AN;return t;})();
const knitB=(()=>{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,512,128);
 for(let y=0;y<128;y+=8)for(let x=0;x<512;x+=10){g.strokeStyle='#c8c8c8';g.lineWidth=2.4;g.beginPath();g.moveTo(x,y+1);g.lineTo(x+5,y+7);g.lineTo(x+10,y+1);g.stroke();}
 const t=CT(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,2);return t;})();
const sockM=new THREE.MeshStandardMaterial({map:knit,bumpMap:knitB,bumpScale:.35,roughness:1,side:THREE.DoubleSide});
const sockG=new THREE.TubeGeometry(SOCK,140,SR,40,false);
{const p=sockG.attributes.position;for(let i=0;i<p.count;i++){p.setY(i,p.getY(i)*SQ);}
 // taper toward the toe, fuzzy irregularity
 const n=p.count;for(let i=0;i<n;i++){const ring=Math.floor(i/41),u=ring/140;const c=SOCK.getPointAt(Math.min(1,u));c.y*=SQ;const v=new THREE.Vector3().fromBufferAttribute(p,i).sub(c);const k=1-.14*u+.03*Math.sin(i*1.7);v.multiplyScalar(k);v.y=Math.max(v.y,-c.y+.02);p.setXYZ(i,c.x+v.x,c.y+v.y,c.z+v.z);}
 sockG.computeVertexNormals();}
const sock=new THREE.Mesh(sockG,sockM);sock.castShadow=sock.receiveShadow=true;scene.add(sock);
{const tg=SOCK.getTangentAt(0),c0=SOCK.getPointAt(0);const cuff=new THREE.Mesh(new THREE.TorusGeometry(SR,.32,10,40),new THREE.MeshStandardMaterial({color:0x666c76,bumpMap:knitB,bumpScale:.3,roughness:1}));
 cuff.position.set(c0.x,c0.y*SQ,c0.z);cuff.lookAt(c0.x+tg.x,c0.y*SQ,c0.z+tg.z);cuff.scale.set(1,SQ,1);cuff.castShadow=true;scene.add(cuff);
 const toe=SOCK.getPointAt(1);const cap=new THREE.Mesh(new THREE.SphereGeometry(SR*.86,24,16),sockM);cap.position.set(toe.x,toe.y*SQ,toe.z);cap.scale.set(1,SQ,1);cap.castShadow=true;scene.add(cap);}
const SOPEN=V(11,0,3.2);const SFRONT=V(11.2,0,6.8);
const sockAt=u=>{const c=SOCK.getPointAt(u);return V(c.x,0,c.z);};
// ---- crumbs / lint on the floor
for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.12+rnd()*.25,0),MM([0x8a7a66,0x6d6a66,0xb9b2a6][i%3]));m.position.set(-40+rnd()*80,.1,-36+rnd()*48);m.rotation.set(rnd()*3,rnd()*3,rnd()*3);m.receiveShadow=true;
 if(Math.hypot(m.position.x-TIS.x,m.position.z-TIS.z)<8||(m.position.x>7&&m.position.x<30&&m.position.z<8&&m.position.z>-24)||Math.hypot(m.position.x,m.position.z-4)<4)continue;scene.add(m);}
// ---- cold mist (sprites hugging the floor) + breath
const puffT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return CT(c);})();
const MIST=[];for(let i=0;i<34;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0xb9ccff,transparent:true,depthWrite:false,opacity:0}));const sc=6+rnd()*8;s.scale.set(sc,sc*.35,1);s.userData={x:-40+rnd()*80,z:-30+rnd()*50,y:.4+rnd()*.9,sp:.6+rnd()*.8,ph:rnd()*6};scene.add(s);MIST.push(s);}
const BREATH=[];for(let i=0;i<5;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0xffffff,transparent:true,depthWrite:false,opacity:0}));scene.add(s);BREATH.push(s);}
const TMIST=[];for(let i=0;i<22;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0x6f8fd8,transparent:true,depthWrite:false,opacity:0}));const sc=2.5+rnd()*2.5;s.scale.set(sc,sc*.7,1);s.userData={x:(rnd()-.5)*10,z:(rnd()-.5)*9,ph:rnd()};scene.add(s);TMIST.push(s);}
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
  aimBone(g(s+'UpLeg'),g(s+'Leg'),f.clone().negate().addScaledVector(side,sg*.12).addScaledVector(V(0,1,0),-.12).normalize(),w);
  aimBone(g(s+'Leg'),g(s+'Foot'),f.clone().negate().addScaledVector(side,sg*.1).normalize(),w);
  aimBone(g(s+'Arm'),g(s+'ForeArm'),f.clone().addScaledVector(side,sg*.55).addScaledVector(V(0,1,0),-.15).normalize(),w);
  aimBone(g(s+'ForeArm'),g(s+'Hand'),f.clone().addScaledVector(side,sg*.15).addScaledVector(V(0,1,0),-.3).normalize(),w);}}
function proneGround(gy){const o=window.CHAR;glbHero.updateMatrixWorld(true);let mn=1e9;o.traverse(b=>{if(b.isBone&&/(Hips|Spine|Spine1|Spine2|Head|Leg|Foot|Hand)$/.test(b.name)){b.getWorldPosition(_wp);if(_wp.y<mn)mn=_wp.y;}});glbHero.position.y+=gy+.35-mn;}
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
