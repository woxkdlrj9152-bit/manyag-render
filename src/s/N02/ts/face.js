// CH.4+ face rig: glossy eyes + catchlights + eyelids (blink) + expression mouth, round mitten hands
// human-like blink: ~0.15s, every 2.5-5s (deterministic)
export function blinkAmt(t,seed=1){const per=[3.1,4.4,2.6,3.8,5.0,2.9];let x=.7*seed,k=0;while(x+per[k%6]<=t){x+=per[k%6];k++;}const d=t-x;if(d<0)return 0;if(d<.06)return d/.06;if(d<.08)return 1;if(d<.16)return 1-(d-.08)/.08;return 0;}
export function makeFace(THREE,o){
 const H=o.getObjectByName('mixamorigHead');const skin=0xd99a7a;
 const sk=new THREE.MeshPhongMaterial({color:0xde9c7c,shininess:8});
 const irisM=new THREE.MeshPhysicalMaterial({color:0x140d08,roughness:.12,clearcoat:1,clearcoatRoughness:.05});
 const wM=new THREE.MeshBasicMaterial({color:0xffffff});
 const mouthM=new THREE.MeshStandardMaterial({color:0x4a1f1a,roughness:.6});
 const eyes=[];
 for(const sx of [-1,1]){const g=new THREE.Group();g.position.set(sx*.0815,.1315,.163);g.rotation.y=sx*.08;H.add(g);
  const iris=new THREE.Mesh(new THREE.SphereGeometry(.026,24,16),irisM);iris.scale.set(1,1.08,.42);g.add(iris);
  const c1=new THREE.Mesh(new THREE.SphereGeometry(.0072,12,8),wM);c1.position.set(.008,.010,.011);g.add(c1);
  const c2=new THREE.Mesh(new THREE.SphereGeometry(.0034,10,6),wM);c2.position.set(-.008,-.009,.0105);g.add(c2);
  const lid=new THREE.Mesh(new THREE.SphereGeometry(.03,24,12),sk);lid.scale.set(1.05,1,.36);const lash=new THREE.Mesh(new THREE.TorusGeometry(.024,.0028,6,24,Math.PI),new THREE.MeshBasicMaterial({color:0x2a1a12}));lash.rotation.z=Math.PI;lash.position.set(0,.004,.012);g.add(lash);
  const lidP=new THREE.Group();lidP.add(lid);g.add(lidP);
  eyes.push({g,iris,c1,c2,lid,lidP,lash});}
 const mouth=new THREE.Mesh(new THREE.SphereGeometry(.018,20,12),mouthM);mouth.position.set(0,.062,.166);mouth.scale.set(1,1,.3);H.add(mouth);
 const hands=[];for(const s of ['Left','Right']){const hb=o.getObjectByName('mixamorig'+s+'Hand');const f1=o.getObjectByName('mixamorig'+s+'HandIndex1');
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.05,24,16),new THREE.MeshPhongMaterial({color:0xde9c7c,shininess:8}));
  ball.castShadow=true;const off=f1?f1.position.clone().multiplyScalar(.75):new THREE.Vector3();ball.position.copy(off);ball.scale.set(1,.92,.85);hb.add(ball);hands.push({hb,f1,ball});window._HANDOFF=off.toArray();}
 function set({blink=0,eye=1,mouth:mo=0}={}){
  const b=Math.min(1,Math.max(0,blink));
  for(const e of eyes){e.g.scale.setScalar(eye);e.lid.visible=b>.02;e.lidP.position.y=.034*(1-b);e.lidP.scale.set(1,Math.max(.05,b),1);e.c1.visible=e.c2.visible=b<.6;e.lash.visible=b>.85;e.iris.visible=b<.95;}
  mouth.visible=mo>.02;mouth.scale.set(.75+.25*mo,.4+.9*mo,.3);}
 const HS=.62;for(const h of hands){h.ball.scale.multiplyScalar(1/HS);h.ball.position.multiplyScalar(1/HS);}
 function fixHands(){for(const h of hands){if(h.f1)h.f1.scale.setScalar(.02);h.hb.scale.setScalar(HS);}}
 const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_q=new THREE.Quaternion(),_pq=new THREE.Quaternion();
 function solveHands(R=.23){o.updateMatrixWorld(true);H.getWorldPosition(_c);const up=new THREE.Vector3(0,.12,0).applyQuaternion(H.getWorldQuaternion(_q));
  const hc=_c.clone().add(up);const ws=o.getWorldScale(new THREE.Vector3()).x;const r=R*ws;
  for(const s of ['Left','Right']){const arm=o.getObjectByName('mixamorig'+s+'Arm'),hand=o.getObjectByName('mixamorig'+s+'Hand');
   for(let it=0;it<3;it++){o.updateMatrixWorld(true);hand.getWorldPosition(_a);const d=_a.clone().sub(hc);const dl=d.length();if(dl>=r)break;
    const tgt=hc.clone().add(d.normalize().multiplyScalar(r*1.02));arm.getWorldPosition(_b);
    const v1=_a.clone().sub(_b).normalize(),v2=tgt.sub(_b).normalize();const qw=new THREE.Quaternion().setFromUnitVectors(v1,v2);
    arm.parent.getWorldQuaternion(_pq);const aw=arm.getWorldQuaternion(new THREE.Quaternion());const nw=qw.multiply(aw);arm.quaternion.copy(_pq.clone().invert().multiply(nw));}}
  o.updateMatrixWorld(true);}
 return {set,fixHands,solveHands,eyes,mouth,hands};}
