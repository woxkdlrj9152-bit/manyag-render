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
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,3);t.colorSpace=THREE.SRGBColorSpace;return t;})();
const bedM=new THREE.MeshStandardMaterial({map:slatTex,roughness:.85,color:0xb0a090});
const bed=new THREE.Mesh(new THREE.BoxGeometry(190,30,170),bedM);bed.position.set(0,BEDY+15,BEDZ-85);bed.castShadow=true;bed.receiveShadow=true;scene.add(bed);
const valance=new THREE.Mesh(new THREE.BoxGeometry(190,6,1.2),MM(0x5a4a6e));valance.position.set(0,BEDY+3,BEDZ+.6);valance.castShadow=true;scene.add(valance);
for(const [x,z] of [[-90,BEDZ-2],[90,BEDZ-2],[-90,BEDZ-168],[90,BEDZ-168]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.2,BEDY,24),MM(0x4a3526));l.position.set(x,BEDY/2,z);l.castShadow=l.receiveShadow=true;scene.add(l);}
// far room: wall + window glow (moon) beyond DOF
{const w=new THREE.Mesh(new THREE.PlaneGeometry(600,300),MM(0x3a4258));w.position.set(0,150,240);w.rotation.y=Math.PI;scene.add(w);
 const win=new THREE.Mesh(new THREE.PlaneGeometry(90,120),new THREE.MeshBasicMaterial({color:0x9fb8f0}));win.position.set(40,120,238);win.rotation.y=Math.PI;scene.add(win);
 const sk=new THREE.Mesh(new THREE.BoxGeometry(70,8,30),MM(0x2b3142));sk.position.set(-70,4,150);scene.add(sk);}
// ---- dust bunnies
const fluffT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(128,124,117,.85)');gr.addColorStop(.6,'rgba(112,108,101,.45)');gr.addColorStop(1,'rgba(100,96,90,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function dust(x,z,r,sd){const g=new THREE.Group();g.position.set(x,r*.42,z);let s=sd;const R=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};
 const core=new THREE.Mesh(new THREE.SphereGeometry(r*.3,24,16),new THREE.MeshStandardMaterial({color:0x5e5b57,roughness:1}));core.scale.y=.7;core.castShadow=true;g.add(core);
 for(let i=0;i<46;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:fluffT,transparent:true,depthWrite:false,opacity:.55}));const d=new THREE.Vector3(R()-.5,(R()-.5)*.6,R()-.5).normalize().multiplyScalar(r*(.15+R()*.35));sp.position.copy(d);const sc=r*(.35+R()*.35);sp.scale.set(sc,sc,1);g.add(sp);}
 const pos=[];for(let i=0;i<260;i++){const d=new THREE.Vector3(R()-.5,(R()-.5)*.6,R()-.5).normalize();const a=d.clone().multiplyScalar(r*(.3+R()*.2));const b=a.clone().add(d.clone().multiplyScalar(r*(.1+R()*.18))).add(new THREE.Vector3(R()-.5,R()-.5,R()-.5).multiplyScalar(r*.12));pos.push(a.x,a.y,a.z,b.x,b.y,b.z);}
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xb0aca4,transparent:true,opacity:.3})));
 scene.add(g);return g;}
const DUST=[dust(-24,-16,6.5,7),dust(25,-40,4.2,9),dust(-6,-30,3.2,13),dust(33,-9,5,17),dust(-34,4,3.4,21),dust(-46,-30,7,23)];
// ---- tissue (thin, crumpled)
const TIS=V(-11,0,-3);
{const g=new THREE.PlaneGeometry(13,12,64,60);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const e=Math.max(Math.abs(x)/6.5,Math.abs(z)/6);let h=.05+.18*Math.abs(Math.sin(x*1.3+z*.7))+.12*Math.abs(Math.sin(z*2.1-x*.4))+Math.pow(Math.max(0,e-.75),2)*1.3;p.setY(i,h);}
 g.computeVertexNormals();const tt=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.fillStyle='#d8d6d0';q.fillRect(0,0,512,512);
 for(let i=0;i<2600;i++){q.strokeStyle=`rgba(${150+rnd()*60},${150+rnd()*60},${150+rnd()*55},.35)`;q.lineWidth=.6;const x=rnd()*512,y=rnd()*512,a=rnd()*6.28,l=4+rnd()*14;q.beginPath();q.moveTo(x,y);q.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);q.stroke();}
 for(let y=0;y<512;y+=16)for(let x=(y/16%2)*8;x<512;x+=16){q.fillStyle='rgba(120,120,115,.18)';q.beginPath();q.arc(x,y,2.2,0,6.3);q.fill();}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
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
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=AN;return t;})();
const knitB=(()=>{const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,512,128);
 for(let y=0;y<128;y+=8)for(let x=0;x<512;x+=10){g.strokeStyle='#c8c8c8';g.lineWidth=2.4;g.beginPath();g.moveTo(x,y+1);g.lineTo(x+5,y+7);g.lineTo(x+10,y+1);g.stroke();}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,2);return t;})();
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
const puffT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const MIST=[];for(let i=0;i<34;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0xb9ccff,transparent:true,depthWrite:false,opacity:0}));const sc=6+rnd()*8;s.scale.set(sc,sc*.35,1);s.userData={x:-40+rnd()*80,z:-30+rnd()*50,y:.4+rnd()*.9,sp:.6+rnd()*.8,ph:rnd()*6};scene.add(s);MIST.push(s);}
const BREATH=[];for(let i=0;i<5;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0xffffff,transparent:true,depthWrite:false,opacity:0}));scene.add(s);BREATH.push(s);}
const TMIST=[];for(let i=0;i<14;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:0xa9c2ff,transparent:true,depthWrite:false,opacity:0}));const sc=2.5+rnd()*2.5;s.scale.set(sc,sc*.7,1);s.userData={x:(rnd()-.5)*10,z:(rnd()-.5)*9,ph:rnd()};scene.add(s);TMIST.push(s);}
