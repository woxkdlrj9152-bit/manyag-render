// ---------------- soft room environment for reflections (water, clay sheen)
{const es=new THREE.Scene();const sg=new THREE.SphereGeometry(100,32,16);const cols=[];const pp=sg.attributes.position;
 for(let i=0;i<pp.count;i++){const y=pp.getY(i)/100;const c=new THREE.Color().setRGB(.55+.35*Math.max(0,y),.52+.33*Math.max(0,y),.5+.38*Math.max(0,y));if(y<0)c.setRGB(.35,.25,.18);cols.push(c.r,c.g,c.b);}
 sg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));es.add(new THREE.Mesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 const wq=new THREE.Mesh(new THREE.PlaneGeometry(60,50),new THREE.MeshBasicMaterial({color:0xfff4e0}));wq.position.set(95,30,-20);wq.lookAt(0,0,0);es.add(wq);
 const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,.02).texture;}
