// 만약연구소 hero v2 — rounded, jointed, chibi proportions
function makePerson2(o){o=o||{};const shirtC=o.shirt||0xe0402f,pantsC=o.pants||0x24345a,skinC=o.skin||0xf3cba5,hairC=o.hair||0x2b1d15;
 const g=new THREE.Group();
 const MS=(c,r=.6,extra={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:r,metalness:0},extra));
 const skin=MS(skinC,.55,{sheen:.4,sheenColor:new THREE.Color(0xffd9c2)}),shirt=MS(shirtC,.8,{sheen:.6,sheenColor:new THREE.Color(0xff9a8a)}),pants=MS(pantsC,.85,{sheen:.5,sheenColor:new THREE.Color(0x6a7fb0)});
 const hair=MS(hairC,.45,{clearcoat:.3}),white=MS(0xf4f1ea,.7),shoe=MS(0x3a2a22,.5),sole=MS(0xefe8dc,.8),ink=MS(0x161214,.2,{clearcoat:1});
 const mk=(geo,m,x,y,z,par)=>{const me=new THREE.Mesh(geo,m);me.position.set(x,y,z);me.castShadow=true;me.receiveShadow=true;(par||g).add(me);return me;};
 const cap=(r,l)=>new THREE.CapsuleGeometry(r,l,8,16),sph=(r)=>new THREE.SphereGeometry(r,24,18);
 const pts=[];for(let i=0;i<=20;i++){const t=i/20;const y=t*.78;const r=.255*Math.pow(Math.max(0,Math.sin(Math.PI*t)),.32)*(1-.18*t);pts.push(new THREE.Vector2(Math.max(.02,r),y));}
 const torso=new THREE.Group();torso.position.y=.9;g.add(torso);
 const tb=mk(new THREE.LatheGeometry(pts,32),shirt,0,0,0,torso);tb.scale.z=.82;
 {const c=mk(new THREE.TorusGeometry(.12,.035,10,28),white,0,.74,.0,torso);c.rotation.x=Math.PI/2;c.scale.y=.85;}
 for(const y of [.58,.44,.3]){const tt=y/.78;const rr=.255*Math.pow(Math.sin(Math.PI*tt),.32)*(1-.18*tt);mk(sph(.02),white,0,y,rr*.82+.006,torso);}
 const hipsM=mk(sph(.25),pants,0,.95,0);hipsM.scale.set(1.05,.55,.85);
 const legs=[],knees=[];
 for(const sx of [-.13,.13]){const hip=new THREE.Group();hip.position.set(sx,.9,0);g.add(hip);
  mk(sph(.125),pants,0,0,0,hip);mk(cap(.12,.26),pants,0,-.2,0,hip);
  const kn=new THREE.Group();kn.position.y=-.42;hip.add(kn);mk(sph(.115),pants,0,0,0,kn);mk(cap(.105,.24),pants,0,-.2,0,kn);
  const sh=mk(cap(.11,.16),shoe,0,-.4,.07,kn);sh.rotation.x=Math.PI/2;sh.scale.set(1.05,1,.9);
  const so=mk(cap(.112,.18),sole,0,-.455,.07,kn);so.rotation.x=Math.PI/2;so.scale.set(1.08,1,.35);
  legs.push(hip);knees.push(kn);}
 const arms=[],elbows=[];
 for(const sx of [-.27,.27]){const s=Math.sign(sx);const sh=new THREE.Group();sh.position.set(sx,1.52,0);g.add(sh);
  mk(sph(.088),shirt,0,-.02,0,sh);mk(cap(.085,.17),shirt,0,-.15,0,sh);
  const el=new THREE.Group();el.position.y=-.3;sh.add(el);mk(sph(.085),shirt,0,0,0,el);mk(cap(.08,.12),shirt,0,-.11,0,el);
  mk(new THREE.TorusGeometry(.075,.022,8,20),white,0,-.21,0,el).rotation.x=Math.PI/2;
  const hd=mk(sph(.085),skin,0,-.29,0,el);hd.scale.set(.9,1.05,.8);
  const th=mk(sph(.04),skin,-s*.06,-.26,.05,el);th.scale.set(1,1.3,1);
  arms.push(sh);elbows.push(el);}
 mk(cap(.08,.06),skin,0,1.68,0);
 const head=new THREE.Group();head.position.y=2.02;g.add(head);
 const hm=mk(sph(.42),skin,0,0,0,head);hm.scale.set(1,.94,.95);
 for(const s of [-1,1]){const e=mk(sph(.085),skin,s*.41,-.02,0,head);e.scale.set(.5,1,.8);}
 for(const s of [-1,1]){const ey=mk(sph(.075),ink,s*.15,.0,.35,head);ey.scale.set(.9,1.15,.55);
  mk(sph(.024),MS(0xffffff,.1),s*.15+.025,.04,.39,head);mk(sph(.011),MS(0xffffff,.1),s*.15-.02,-.03,.392,head);
  const br=mk(cap(.014,.08),MS(hairC,.6),s*.15,.15,.37,head);br.rotation.z=Math.PI/2+s*.18;
  const bl=mk(sph(.07),MS(0xff9b9b,.9,{transparent:true,opacity:.55}),s*.26,-.12,.31,head);bl.scale.set(1,.55,.3);}
 mk(sph(.03),MS(0xeab08c,.6),0,-.06,.405,head);
 const mo=mk(new THREE.TorusGeometry(.055,.013,8,20,Math.PI),MS(0x7a2a2a,.6),0,-.15,.385,head);mo.rotation.z=Math.PI;
 const hc=mk(new THREE.SphereGeometry(.44,32,20,0,Math.PI*2,0,Math.PI*.52),hair,0,.04,-.03,head);hc.rotation.x=-.28;
 for(const [x,y,z,rz,sx] of [[-.17,.23,.29,.5,1.1],[.03,.26,.31,-.15,1.25],[.21,.22,.27,-.6,1]]){const f=mk(sph(.15),hair,x,y,z,head);f.scale.set(sx,.55,.5);f.rotation.z=rz;}
 for(const s of [-1,1]){const sb=mk(sph(.12),hair,s*.37,.08,.05,head);sb.scale.set(.5,1,.8);}
 const ah=new THREE.Group();ah.position.set(.02,.43,-.02);head.add(ah);
 const c1=mk(cap(.03,.12),hair,0,.07,0,ah);c1.rotation.z=-.4;const c2=mk(cap(.025,.1),hair,.07,.15,0,ah);c2.rotation.z=-1.2;
 g.userData={legs,knees,arms,elbows,torso,head,ahoge:ah,base:{torso:.9,head:2.02}};return g;}
