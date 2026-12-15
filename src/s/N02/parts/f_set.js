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
