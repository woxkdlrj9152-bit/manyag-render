window._coll=function(){const out=[];const st=[];const skip=new Set();
 const mark=o=>o&&o.traverse(m=>skip.add(m));mark(MOM);mark(VAC);mark(glbHero);
 scene.traverse(o=>{if(!o.isMesh||skip.has(o)||!o.visible)return;const g=o.geometry;if(g.type==='PlaneGeometry'||g.type==='ShapeGeometry')return;
  o.updateWorldMatrix(true,false);const b=new THREE.Box3().setFromObject(o);const s=b.getSize(new THREE.Vector3());if(s.x>300||s.z>300)return;if(b.max.y<1.5)return;st.push([o,b]);});
 const chk=(name,obj,t)=>{obj.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(obj);for(const [o,sb] of st){if(sb.intersectsBox(b)){const c=sb.getCenter(new THREE.Vector3()),z=sb.getSize(new THREE.Vector3());out.push([name,+t.toFixed(2),o.geometry.type,c.toArray().map(v=>+v.toFixed(0)),z.toArray().map(v=>+v.toFixed(0))].join(' '));}}};
 for(let t=2;t<68;t+=.25){renderFrame(t);if(MOM.visible){MOM.children.forEach((c,i)=>{if(c.isGroup)chk('foot'+i,c,t);});}if(VAC.visible)chk('vac',VAC,t);}
 return [...new Set(out.map(s=>s.replace(/ [\d.]+ /,' T ')))].slice(0,60).concat(out.slice(0,0));};
