/* ---------- flowers ---------- */
const kinds={
 star:{c:['#8c0844','#ee3f8e','#ffd9ea'],spots:1,W:.4,L:1.6},
 magenta:{c:['#3d0233','#b80c74','#ff77bd'],spots:.5,W:.33,L:1.55},
 violet:{c:['#1d0750','#6a2fc4','#d9a8ff'],spots:.3,W:.3,L:1.25},
 pearl:{c:['#8a2a62','#f3a6cc','#fff4fa'],spots:.4,W:.38,L:1.3},
 lavender:{c:['#38186a','#9168d8','#eadcff'],spots:0,W:.46,L:1.05}};
const heads=[];
function flower(kind,open){
 const k=kinds[kind],g=new THREE.Group(),petals=[],n=kind==='lavender'?5:6,off=rnd(0,6);
 for(let i=0;i<n;i++){
  const inner=i%2,p=blade({c:k.c,spots:k.spots,L:k.L*rnd(.9,1.08),W:k.W*(inner?1.08:.82)*rnd(.92,1.08),open,tilt:rnd(.7,1.05)-inner*.18,curl:rnd(.7,1.35),cup:rnd(.3,.5)});
  p.rotation.y=off+i*6.283/n+rnd(-.12,.12);p.position.y=inner*.025;p.userData={o:open,ph:rnd(0,6)};g.add(p);petals.push(p);
 }
 if(open>.4){
  for(let i=0;i<3;i++){const p=blade({c:k.c,L:k.L*.5,W:k.W*.3,open,tilt:rnd(.3,.55),curl:rnd(.4,.9),cup:.6});p.rotation.y=off+i*2.094+.5;p.position.y=.04;g.add(p)}
  for(let i=0;i<7;i++){
   const a=off+i*1.047+rnd(-.2,.2),pistil=i===6,r=pistil?.1:rnd(.3,.5),h=k.L*(pistil?.75:rnd(.48,.66));
   const end=V3(Math.cos(a)*r,h,Math.sin(a)*r);
   g.add(tube([V3(0,0,0),V3(end.x*.3,h*.55,end.z*.3),end],pistil?.022:.012,filM,16));
   const an=new THREE.Mesh(ball,pistil?filM:anthM);an.position.copy(end);an.scale.set(pistil?.05:.032,pistil?.045:.032,pistil?.05:.1);an.rotation.y=rnd(0,3);g.add(an);
   if(!pistil)for(let j=0;j<9;j++){const d=new THREE.Mesh(ball,pollenM);d.scale.setScalar(.011);d.position.copy(end).add(V3(rnd(-.05,.05),rnd(-.03,.04),rnd(-.08,.08)));g.add(d)}
  }
 }
 const cup=new THREE.Mesh(ball,stemM);cup.scale.set(.085,.17,.085);cup.position.y=-.06;g.add(cup);
 heads.push({g,petals,open,grow:open<.4?1:0,ph:rnd(0,6)});return g;
}
const leafC=['#06170f','#174a2c','#5c9461'];
function leaf(len,w,age){
 const l=blade({c:age<.3?['#12301a','#3f7a3a','#b3d684']:leafC,L:len,W:w,open:1,tilt:rnd(.35,.8),curl:rnd(.6,1.5),cup:.35});
 l.rotation.order='YXZ';l.rotation.y=rnd(0,6.28);l.rotation.x=rnd(.1,.5);return l;
}
const plants=[];
/* land: x,head height,z. port: x,head height,z */
function plant(kind,open,land,port,size=1){
 const g=new THREE.Group(),H=6,lean=rnd(-.5,.5);
 const top=V3(0,0,0),mid=V3(lean,-H*.45,-.25),base=V3(lean*.4,-H,-.5);
 g.add(tube([base,mid,V3(lean*.25,-1.1,-.3),top],.055,stemM,36));
 const f=flower(kind,open);f.scale.setScalar(1.15);f.rotation.set(rnd(1,1.35),0,rnd(-.45,.45));g.add(f);
 for(let i=0;i<5;i++){const l=leaf(rnd(1,2),rnd(.13,.27),rnd());l.position.set(lean*rnd(.2,.9),-rnd(.9,4.6),-.3);g.add(l)}
 for(let i=0;i<(open>.5?1:0);i++){
  const s=rnd()<.5?-1:1,end=V3(s*rnd(.8,1.2),-rnd(.3,1),rnd(-.4,.3));
  g.add(tube([mid,V3(end.x*.6,end.y-1,end.z),end],.028,stemM));
  const b=flower(kind,rnd(.05,.2));b.position.copy(end);b.scale.setScalar(.6);b.rotation.set(rnd(0,.5),0,-s*.4);g.add(b);
 }
 g.scale.setScalar(size);g.userData={land,port,ph:rnd(0,6),f:rnd(.35,.6)};scene.add(g);plants.push(g);
}
plant('star',.96,[0,.3,1],[.15,1.1,1],1.12);
plant('magenta',.9,[-3,1.2,-.6],[-1.15,-1.5,.2],.95);
plant('star',.75,[3.1,-.6,-.2],[1.25,-2.5,-.4],.92);
plant('lavender',.92,[1.9,1.9,-2.2],[1.5,2.8,-2.5],.9);
plant('lavender',.85,[-1.7,-1.3,.6],[-1.5,2.4,-1.8],.8);
plant('magenta',.08,[-1.2,2.2,-1.5],[-.6,3.9,-2],.8);
plant('star',.15,[1.2,-1.5,1.6],[-.5,-3.2,1.2],.7);
for(let i=0;i<(mobile?5:9);i++){const x=rnd(-7,7),y=rnd(-2.5,3),z=rnd(-9,-4);plant(['magenta','lavender','star'][i%3],rnd(.3,.9),[x,y,z],[x*.45,y*1.6,z],rnd(.5,.75))}
for(let i=0;i<(mobile?45:80);i++){const l=leaf(rnd(1.2,3),rnd(.1,.3),1);l.position.set(rnd(-8,8),rnd(-7,-2.5),rnd(-7,-.5));scene.add(l)}

plant('pearl',.93,[-4.6,-.9,-1.6],[-1.7,.5,-2.4],.85);
plant('violet',.9,[4.5,1.5,-2.5],[1.8,.4,-3],.85);
plant('violet',.82,[-2.2,2.6,-3],[.3,3.3,-3.5],.8);
plant('pearl',.8,[.9,-2.3,-.8],[1.1,-.9,-2],.7);
for(let i=0;i<(mobile?7:12);i++){const g=new THREE.Group(),c=kinds[['violet','lavender','pearl'][i%3]].c;
 for(let j=0;j<4;j++){const b=new THREE.Group();b.position.set(rnd(-.5,.5),rnd(-.4,.4),rnd(-.3,.3));b.rotation.set(rnd(.9,1.5),0,rnd(-.5,.5));
  for(let n=0;n<5;n++){const p=blade({c,L:.26,W:.11,open:.95,tilt:1.2,curl:.3,cup:.4});p.rotation.y=n*1.2566;b.add(p)}
  g.add(b,tube([b.position.clone(),V3(0,-1,-.2),V3(.1,-3.5,-.4)],.012,stemM,12))}
 const x=rnd(-5,5),y=rnd(-3.5,2),z=rnd(-4.5,-1);g.userData={land:[x,y,z],port:[x*.42,y*1.5,z],ph:rnd(0,6),f:rnd(.5,.9)};scene.add(g);plants.push(g)}

