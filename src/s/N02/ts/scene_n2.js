(function(){
const W=1080,H=1920,RW=900,RH=1600;
const B=window.BEATS;const T=i=>B.T[Math.max(0,Math.min(B.T.length-1,i))];const END=B.END;
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(RW,RH,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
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
// ================= N02 set: room floor + robot vacuum / tube / space =================
const KB=B.K;const HAS=k=>KB[k]!=null;const K=k=>HAS(k)?KB[k]:null;
const R0=(()=>{let s=4242;return ()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};})();
const SM=(c,r,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r==null?.8:r},o||{}));
function glowTex(stops){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);stops.forEach(([o,col])=>gr.addColorStop(o,col));g.fillStyle=gr;g.fillRect(0,0,128,128);return CT(c);}
const SOFT=glowTex([[0,'rgba(255,255,255,1)'],[.35,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]);
const STREAK=(()=>{const c=document.createElement('canvas');c.width=128;c.height=16;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.7,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,5,128,6);return CT(c);})();

// ---------------- lights
const hemi=new THREE.HemisphereLight(0xcfe0ff,0x6a5440,.55);scene.add(hemi);
const amb=new THREE.AmbientLight(0xffffff,.14);scene.add(amb);
const sun=new THREE.DirectionalLight(0xffe6c4,2.4);sun.position.set(150,170,-40);sun.target.position.set(0,0,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=6;sun.shadow.blurSamples=12;
{const c=sun.shadow.camera;c.left=-75;c.right=75;c.top=75;c.bottom=-75;c.near=40;c.far=520;}sun.shadow.bias=-.0004;scene.add(sun);scene.add(sun.target);
const rimR=new THREE.DirectionalLight(0xfff2e0,1.3);rimR.position.set(-30,60,260);scene.add(rimR);
const fill=new THREE.DirectionalLight(0xbcd0ff,.45);fill.position.set(-120,60,-160);scene.add(fill);

// ---------------- ROOM (origin). hero stands at (0,0,0), vacuum comes from +z
const ROOM=new THREE.Group();scene.add(ROOM);
{const wm=SM(0xdfe3e6,.9);const bw=new THREE.Mesh(new THREE.PlaneGeometry(520,260),wm);bw.position.set(0,130,232);bw.rotation.y=Math.PI;bw.receiveShadow=true;ROOM.add(bw);
 const sw=new THREE.Mesh(new THREE.PlaneGeometry(520,260),wm);sw.position.set(-170,130,0);sw.rotation.y=Math.PI/2;sw.receiveShadow=true;ROOM.add(sw);
 const bb=new THREE.Mesh(new THREE.BoxGeometry(520,9,1.6),SM(0xf4f4f2,.6));bb.position.set(0,4.5,231);bb.castShadow=bb.receiveShadow=true;ROOM.add(bb);
 const bb2=new THREE.Mesh(new THREE.BoxGeometry(1.6,9,520),SM(0xf4f4f2,.6));bb2.position.set(-169,4.5,0);bb2.receiveShadow=true;ROOM.add(bb2);
 // sofa base far right (dark shape for depth)
 const so=new THREE.Mesh(new THREE.BoxGeometry(120,42,70),SM(0x56606e,.95));so.position.set(120,21,190);so.castShadow=so.receiveShadow=true;ROOM.add(so);
 for(const x of [70,170]){const l=new THREE.Mesh(new THREE.CylinderGeometry(2.2,1.6,8,10),SM(0x3a2a20,.6));l.position.set(x,4,160);ROOM.add(l);}
 // crumbs & grit off the vacuum path (|x|>30 or z<-4)
 const crM=[SM(0xc79352,.85),SM(0xb07a3e,.85),SM(0xe2c48e,.9)],grM=SM(0x6e675e,.9);
 for(let n=0;n<70;n++){let x=(R0()-.5)*120,z=-30+R0()*170;if(Math.abs(x)<32&&z>-4)x=Math.sign(x||1)*(32+R0()*25);const big=R0()<.35;const sz=big?.35+R0()*.45:.1+R0()*.15;
  const m=new THREE.Mesh(new THREE.DodecahedronGeometry(sz,0),big?crM[n%3]:grM);m.position.set(x,sz*.4,z);m.rotation.set(R0()*3,R0()*3,R0()*3);m.scale.set(1,.6+R0()*.5,.8+R0()*.5);m.castShadow=big;ROOM.add(m);}
 // a hair
 {const hp=[];let hx=-6,hz=-8;for(let k=0;k<16;k++){hp.push(V(hx,.06,hz));hx+=1.3+Math.sin(k)*.5;hz+=Math.sin(k*.8)*1.1-.3;}
  const h=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp),80,.05,5,false),SM(0x241a14,.5));h.position.x=-14;ROOM.add(h);}}
// ---- robot vacuum (CH.5 design, 1.5x so a tumbling 3cm hero slips under the bumper)
const VS=1.5,VR=17.3*VS;
const VAC=new THREE.Group();ROOM.add(VAC);{const dm=SM(0xe8e8ea,.4,{metalness:.05}),tm=SM(0xd2d4d8,.3,{metalness:.1});const S=new THREE.Group();S.scale.setScalar(VS);VAC.add(S);
 const body=new THREE.Mesh(new THREE.CylinderGeometry(17,17,7.5,56),dm);body.position.y=4.6;S.add(body);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(16.2,16.6,.6,56),tm);top.position.y=8.6;S.add(top);
 const tur=new THREE.Mesh(new THREE.CylinderGeometry(4,4.2,2.2,32),SM(0x2a2c31,.4));tur.position.set(0,10,-6);S.add(tur);
 const bump=new THREE.Mesh(new THREE.CylinderGeometry(17.3,17.3,4.5,64,1,true),SM(0x15161a,.6,{side:THREE.DoubleSide}));bump.position.y=4.2;S.add(bump);
 const under=new THREE.Mesh(new THREE.CylinderGeometry(16.8,16.8,.4,48),SM(0x0b0b0d,.9));under.position.y=1.2;S.add(under);
 const slot=new THREE.Mesh(new THREE.BoxGeometry(14,.3,3),new THREE.MeshBasicMaterial({color:0x000000}));slot.position.set(0,1.0,6);S.add(slot);
 const led=new THREE.Mesh(new THREE.SphereGeometry(.7,12,8),new THREE.MeshBasicMaterial({color:0x6dffb0}));led.position.set(0,9,14.5);S.add(led);
 const ll=new THREE.PointLight(0x6dffb0,1.2,50,1.5);ll.position.set(0,10,16);S.add(ll);
 for(const x of [-15.2,15.2]){const w=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.1,1.6,20),SM(0x111214,.8));w.rotation.z=Math.PI/2;w.position.set(x,2.1,0);S.add(w);}
 const brush=new THREE.Group();for(let k=0;k<3;k++){const a=new THREE.Mesh(new THREE.CylinderGeometry(.24,.06,5.8,5),SM(0x1a1a1a));a.rotation.z=Math.PI/2;a.position.x=2.9;const r=new THREE.Group();r.rotation.y=k*2.094;r.add(a);brush.add(r);}
 brush.position.set(-10.2,.8,11.6);S.add(brush);VAC.userData.brush=brush;
 VAC.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});}
// air streaks + lifted grit flowing into the vacuum mouth
const AIR=[];for(let i=0;i<50;i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:STREAK,transparent:true,depthWrite:false,opacity:0,color:0xeaf4ff}));s.userData={a:(R0()-.5)*1.9,r0:10+R0()*48,h:.15+R0()*2.6,ph:R0(),sp:.6+R0()*.6};ROOM.add(s);AIR.push(s);}
const GRIT=[];for(let i=0;i<46;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.07+R0()*.16,0),i%3?SM(0x8a8378,.9):SM(0xc79352,.85));m.userData={a:(R0()-.5)*1.7,r0:4+R0()*26,ph:R0(),sp:.5+R0()*.7,h:R0()};ROOM.add(m);GRIT.push(m);}

// ---------------- TUBE (far away, +z travel)
const TB=V(3000,0,0),TR=6.2,TLEN=900;
const TUBE=new THREE.Group();TUBE.position.copy(TB);scene.add(TUBE);
{const c=document.createElement('canvas');c.width=64;c.height=512;const g=c.getContext('2d');g.fillStyle='#9aa1a8';g.fillRect(0,0,64,512);
 for(let y=0;y<512;y+=32){const gr=g.createLinearGradient(0,y,0,y+32);gr.addColorStop(0,'#6d747c');gr.addColorStop(.35,'#b9c0c7');gr.addColorStop(.7,'#8f969e');gr.addColorStop(1,'#6d747c');g.fillStyle=gr;g.fillRect(0,y,64,32);}
 for(let k=0;k<160;k++){g.fillStyle=`rgba(70,60,50,${.08+R0()*.18})`;g.fillRect(R0()*64,R0()*512,1+R0()*3,1+R0()*2);}
 const t=CT(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,TLEN/24);t.anisotropy=AN;t.colorSpace=THREE.SRGBColorSpace;
 const tube=new THREE.Mesh(new THREE.CylinderGeometry(TR,TR,TLEN,48,1,true),new THREE.MeshStandardMaterial({map:t,roughness:.45,metalness:.05,side:THREE.BackSide,emissive:0x1a1d22,emissiveIntensity:.6}));
 tube.rotation.x=Math.PI/2;tube.position.z=TLEN/2-40;tube.receiveShadow=true;TUBE.add(tube);}
const TL=[];for(let i=0;i<3;i++){const l=new THREE.PointLight(0xd9e6ff,40,28,1.6);TUBE.add(l);TL.push(l);}
const TDEB=[];for(let i=0;i<70;i++){const big=R0()<.25;const m=new THREE.Mesh(big?new THREE.DodecahedronGeometry(.25+R0()*.5,0):new THREE.BoxGeometry(.06,.06,.9+R0()*2.2),big?SM([0xc79352,0x8a8378,0x5a524a][i%3],.85):new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35}));
 m.userData={a:R0()*6.283,r:(big?3.4:3.5)+R0()*(big?2.2:2.4),z:R0()*120,sp:big?(.2+R0()*.5):(1.6+R0()*1.2),big};TUBE.add(m);TDEB.push(m);}

// ---------------- SPACE (far away)
const SP=V(-6000,0,0),PC=SP.clone().add(V(14,3,46));
const SPACE=new THREE.Group();scene.add(SPACE);
// stars: three size classes, warm/cool tints
for(const [n,sz,op] of [[5200,3.0,.9],[1100,4.4,1],[180,6.8,1]]){const p=new Float32Array(n*3),col=new Float32Array(n*3);
 for(let i=0;i<n;i++){const u=R0()*2-1,a=R0()*6.283,s=Math.sqrt(1-u*u);const band=R0()<.45?.25:1;const y=u*band;const rr=1900;p[i*3]=SP.x+rr*s*Math.cos(a);p[i*3+1]=SP.y+rr*y;p[i*3+2]=SP.z+rr*s*Math.sin(a);
  const k=R0();const c=k<.15?[1,.82,.68]:k<.3?[.75,.85,1]:[1,1,1];const b=.55+R0()*.45;col[i*3]=c[0]*b;col[i*3+1]=c[1]*b;col[i*3+2]=c[2]*b;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
 SPACE.add(new THREE.Points(g,new THREE.PointsMaterial({size:sz,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:op,depthWrite:false,map:SOFT,alphaTest:.02})));}
// nebula haze + milky band
const NEB=[];for(const [x,y,z,s,col,o] of [[-900,300,1200,2600,0x6a4cff,.45],[1200,-200,900,2200,0x2aa6c8,.36],[300,700,-1400,2800,0xb04a9a,.3],[-1300,-500,-600,2400,0x3050c0,.3],[200,-90,1700,3200,0xd8c8ff,.2],[-400,-150,-1700,3000,0x6a4cff,.28],[1600,200,-300,2400,0x2a7ac8,.26],[500,250,1500,1800,0xff7aa8,.18]]){
 const s1=new THREE.Sprite(new THREE.SpriteMaterial({map:SOFT,color:col,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending}));s1.position.copy(SP).add(V(x,y,z));s1.scale.set(s,s*.55,1);SPACE.add(s1);NEB.push(s1);}
// sun (far, warm) + light
const SUND=V(.75,.32,.58).normalize();
const sunS=new THREE.DirectionalLight(0xfff1dc,5.2);sunS.position.copy(SP).addScaledVector(SUND,400);sunS.target.position.copy(SP);scene.add(sunS);scene.add(sunS.target);
{const sd=new THREE.Sprite(new THREE.SpriteMaterial({map:SOFT,color:0xfff2d8,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sd.position.copy(SP).addScaledVector(SUND,1600);sd.scale.set(260,260,1);SPACE.add(sd);
 const sh=new THREE.Sprite(new THREE.SpriteMaterial({map:SOFT,color:0xffc890,transparent:true,opacity:.35,depthWrite:false,blending:THREE.AdditiveBlending}));sh.position.copy(sd.position);sh.scale.set(900,900,1);SPACE.add(sh);}
const spaceFill=new THREE.DirectionalLight(0x8ea0e0,1.5);spaceFill.position.copy(SP).add(V(-200,-80,-300));spaceFill.target.position.copy(SP);scene.add(spaceFill);scene.add(spaceFill.target);
// dust bin around the hero's landing spot (dissolves into space)
const BIN=new THREE.Group();BIN.position.copy(SP).add(V(0,-6,0));SPACE.add(BIN);const BINM=[];
{const bm=new THREE.MeshStandardMaterial({color:0x5c636b,roughness:.35,metalness:.05,transparent:true,opacity:.92,side:THREE.DoubleSide});BINM.push(bm);
 const W=22;for(const [x,z,ry] of [[0,-W/2,0],[0,W/2,0],[-W/2,0,Math.PI/2],[W/2,0,Math.PI/2]]){const w=new THREE.Mesh(new THREE.PlaneGeometry(W,26),bm);w.position.set(x,13,z);w.rotation.y=ry;w.userData.out=V(x,0,z).normalize();BIN.add(w);}
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,W),bm);fl.rotation.x=-Math.PI/2;BIN.add(fl);BIN.userData.walls=BIN.children.slice();
 const inl=new THREE.PointLight(0xe6eeff,30,40,1.5);inl.position.set(4,22,-3);BIN.add(inl);BIN.userData.light=inl;}
// dust cloud (instanced), clump rocks, forming planet
const ND=900;const DUST=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),SM(0x9b8e7e,.9),ND);DUST.castShadow=false;SPACE.add(DUST);
const DD=[];const NCL=14;const CLC=[];
for(let k=0;k<NCL;k++){const a=k/NCL*6.283+R0()*.4,r=7+R0()*12;CLC.push(V(Math.cos(a)*r,(R0()-.5)*4,Math.sin(a)*r));}
for(let i=0;i<ND;i++){let p;const nearHero=i>=620;
 if(!nearHero){const a=R0()*6.283,r=5+Math.pow(R0(),.7)*34;p=V(Math.cos(a)*r,(R0()-.5)*(2+r*.18),Math.sin(a)*r).add(PC.clone().sub(SP));}
 else{const u=R0()*2-1,a=R0()*6.283,s=Math.sqrt(1-u*u),r=1.6+R0()*8;p=V(s*Math.cos(a)*r,u*r*.7,s*Math.sin(a)*r);}
 DD.push({p,s:(nearHero?.05:.08)+Math.pow(R0(),2.2)*(nearHero?.16:.34),k:i%NCL,off:V(R0()-.5,R0()-.5,R0()-.5).multiplyScalar(2.2),ph:R0()*6.283,w:.02+R0()*.05,near:nearHero,rot:V(R0()*3,R0()*3,R0()*3)});}
{const c=new THREE.Color();for(let i=0;i<ND;i++){const k=R0();c.setHex(k<.4?0x9b8e7e:k<.7?0x7d756c:k<.85?0xb39a78:0x5e5852);DUST.setColorAt(i,c);}}
function rockGeo(r,seed){const g=new THREE.IcosahedronGeometry(r,2);const p=g.attributes.position;let s=seed;const rr=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};const d=[];for(let k=0;k<6;k++)d.push([V(rr()-.5,rr()-.5,rr()-.5).normalize(),.12+rr()*.18]);
 for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));const n=v.clone().normalize();let f=1;for(const [dir,a] of d)f-=a*Math.max(0,n.dot(dir)-.55);f+=(Math.sin(n.x*9+seed)+Math.sin(n.y*11)+Math.sin(n.z*7))*.025;v.multiplyScalar(f);p.setXYZ(i,v.x,v.y,v.z);}
 g.computeVertexNormals();return g;}
const CLR=[];for(let k=0;k<NCL;k++){const m=new THREE.Mesh(rockGeo(1,31+k*7),SM([0x8d8172,0x76695c,0x9a8a74][k%3],.92));m.userData.s=.9+R0()*1.1;m.rotation.set(R0()*3,R0()*3,R0()*3);SPACE.add(m);CLR.push(m);}
const [planetMap,planetEm]=(()=>{const S=512,c=document.createElement('canvas'),e=document.createElement('canvas');c.width=e.width=S;c.height=e.height=S/2;const g=c.getContext('2d'),ge=e.getContext('2d');
 g.fillStyle='#7c6f62';g.fillRect(0,0,S,S/2);ge.fillStyle='#000';ge.fillRect(0,0,S,S/2);
 for(let k=0;k<900;k++){const x=R0()*S,y=R0()*S/2,r=2+R0()*14;{const v=55+R0()*55;g.fillStyle=`rgba(${v+12},${v+4},${v-4},${.2+R0()*.3})`;};g.beginPath();g.arc(x,y,r,0,7);g.fill();}
 for(let k=0;k<40;k++){const x=R0()*S,y=R0()*S/2;const r=4+R0()*12;g.strokeStyle='rgba(40,32,26,.18)';g.lineWidth=1;g.beginPath();g.arc(x,y,r,0,7);g.stroke();}
 ge.lineCap='round';ge.lineJoin='round';for(let k=0;k<22;k++){let x=R0()*S,y=S*.1+R0()*S*.3,a=R0()*6.283;ge.beginPath();ge.moveTo(x,y);for(let j=0;j<40;j++){a+=(R0()-.5)*.35;x+=Math.cos(a)*3;y+=Math.sin(a)*1.6;ge.lineTo(x,y);}ge.strokeStyle=`rgba(255,${110+R0()*60},40,${.5+R0()*.5})`;ge.lineWidth=.6+R0()*1.4;ge.stroke();}
 {const b=document.createElement('canvas');b.width=S;b.height=S/2;const gb=b.getContext('2d');gb.filter='blur(2px)';gb.drawImage(e,0,0);gb.filter='none';gb.globalCompositeOperation='lighter';gb.drawImage(e,0,0);ge.clearRect(0,0,S,S/2);ge.drawImage(b,0,0);}
 const t=CT(c),te=CT(e);t.colorSpace=te.colorSpace=THREE.SRGBColorSpace;return [t,te];})();
const PLANET=new THREE.Mesh((()=>{const g=new THREE.IcosahedronGeometry(1,40);const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i));v.multiplyScalar(1+.03*Math.sin(v.x*7)*Math.sin(v.y*6+1)*Math.sin(v.z*5+2));p.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;})(),new THREE.MeshStandardMaterial({map:planetMap,emissiveMap:planetEm,emissive:0xffffff,emissiveIntensity:1.4,roughness:.95}));PLANET.position.copy(PC);SPACE.add(PLANET);
const PGLOW=new THREE.Sprite(new THREE.SpriteMaterial({map:SOFT,color:0xff8a3a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));PGLOW.position.copy(PC);SPACE.add(PGLOW);
// breath puff + saliva bubbles (attached each frame to the head)
const PUFF=[];for(let i=0;i<6;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:SOFT,color:0xf2f6ff,transparent:true,opacity:0,depthWrite:false}));scene.add(s);PUFF.push(s);}
const BUB=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshPhysicalMaterial({color:0xf4f8ff,roughness:.05,metalness:0,transmission:.6,transparent:true,opacity:.6,thickness:.05,clearcoat:1,emissive:0x303844}));m.userData={ph:R0(),sp:.7+R0()*.8,ox:(R0()-.5)*.16,oy:(R0()-.5)*.04,sz:.012+R0()*.022};scene.add(m);BUB.push(m);}

// distant giant planet with rings (backdrop for the reveal)
{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');const cols=['#c98a5a','#e0b080','#b06a48','#f0d0a0','#a85a3a','#d8a070'];
 for(let y=0;y<128;y+=4){g.fillStyle=cols[(y/4+Math.floor(R0()*2))%6];g.fillRect(0,y,256,4+R0()*3);}
 const t=CT(c);t.colorSpace=THREE.SRGBColorSpace;const gp=new THREE.Mesh(new THREE.SphereGeometry(230,64,32),new THREE.MeshStandardMaterial({map:t,roughness:.9,emissive:0x2a1408,emissiveIntensity:.4}));
 gp.position.copy(SP).add(V(-260,170,1400));gp.rotation.z=.35;SPACE.add(gp);
 const rc=document.createElement('canvas');rc.width=256;rc.height=4;const rg=rc.getContext('2d');for(let x=0;x<256;x++){const a=x<20?0:(.25+.5*Math.abs(Math.sin(x*.21))*Math.abs(Math.sin(x*.05)));rg.fillStyle=`rgba(230,200,160,${a})`;rg.fillRect(x,0,1,4);}
 const rt=CT(rc);const ring=new THREE.Mesh(new THREE.RingGeometry(290,470,96,1),new THREE.MeshBasicMaterial({map:rt,transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:.85}));
 {const uv=ring.geometry.attributes.uv,pp=ring.geometry.attributes.position;for(let i=0;i<pp.count;i++){const r=Math.hypot(pp.getX(i),pp.getY(i));uv.setXY(i,(r-290)/180,.5);}}
 ring.position.copy(gp.position);ring.rotation.set(-1.25,0,.35);SPACE.add(ring);}

// air-flow arrows (outside air pushing toward the vacuum mouth)
const ARROW=(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='rgba(255,255,255,1)';g.beginPath();g.moveTo(8,22);g.lineTo(78,22);g.lineTo(78,6);g.lineTo(122,32);g.lineTo(78,58);g.lineTo(78,42);g.lineTo(8,42);g.closePath();g.fill();return CT(c);})();
const ARR=[];for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(6,3),new THREE.MeshBasicMaterial({map:ARROW,transparent:true,opacity:0,depthWrite:false,color:0x9fe0ff}));m.userData={a:(i/16-.5)*1.6,r0:12+R0()*22,ph:i/16};ROOM.add(m);ARR.push(m);}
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
