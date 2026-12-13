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
