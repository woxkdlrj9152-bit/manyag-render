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
 // a hair strand
 const hp=[];let hx=100,hz=-86;for(let k=0;k<14;k++){hp.push(V(hx,.05,hz));hx+=1.6+Math.sin(k)*.6;hz+=Math.sin(k*.9)*1.3-.4;}
 add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp),80,.035,4),SM(0x1d1814,.5)),false);
}
