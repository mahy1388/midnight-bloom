/* ---------- layout, input, loop ---------- */
let portrait,dist=12,mx=0,my=0,cx=0,cy=0,crt=.75,down;
function resize(){
 const w=innerWidth,h=innerHeight,a=w/h;portrait=a<1;
 renderer.setPixelRatio(dpr);renderer.setSize(w,h);
 cam.aspect=a;cam.fov=portrait?42:38;cam.updateProjectionMatrix();
 dist=portrait?Math.max(11,2.5/(Math.tan(cam.fov*Math.PI/360)*a)):Math.max(11,13/a);
 const W=w*dpr|0,H=h*dpr|0;if(rt)rt.dispose();
 rt=new THREE.WebGLRenderTarget(W,H);
 if(gl2){rt.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType)}
 post.uniforms.t.value=rt.texture;post.uniforms.z.value=rt.depthTexture||rt.texture;post.uniforms.R.value.set(W,H);
 dust.material.uniforms.S.value=fm.uniforms.S.value=dpr;post.uniforms.innerH.value=h;
 plants.forEach(p=>p.position.set(...p.userData[portrait?'port':'land']));
}
addEventListener('resize',resize);resize();
const el=renderer.domElement;
const move=e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1};
el.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY,t:performance.now()});
el.addEventListener('pointermove',move);
el.addEventListener('pointerup',e=>{if(down&&performance.now()-down.t<300&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<10)crt=crt?0:.75});
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
el.addEventListener('webglcontextlost',e=>e.preventDefault());
el.addEventListener('webglcontextrestored',()=>location.reload());
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches?.25:1;
let last=performance.now(),t=0,slow=0;
const ease=x=>x*x*(3-2*x);
renderer.setAnimationLoop(now=>{
 const dt=Math.min((now-last)/1000,.05);
 if(now-last>30)slow++;else slow=Math.max(0,slow-1);
 if(slow>90&&dpr>1){dpr=Math.max(1,dpr-.3);slow=0;resize()}
 last=now;t+=dt*calm;T.value=t;
 for(const p of plants){const u=p.userData;
  p.rotation.z=(Math.sin(t*u.f+u.ph)+.4*Math.sin(t*u.f*2.3+u.ph*3))*.018;
  p.rotation.x=Math.sin(t*u.f*.7+u.ph*2)*.014;}
 for(const h of heads){
  h.g.rotation.y=Math.sin(t*.13+h.ph)*.14;
  /* buds open and close over a slow cycle; blooms unfurl once */
  const o=h.grow?h.open+.7*ease(.5-.5*Math.cos(Math.max(0,t-6)*.075+0*h.ph)):h.open*(.35+.65*ease(Math.min(1,(t+h.ph*.5)/11)));
  for(const p of h.petals)p.material.uniforms.open.value=o+.02*Math.sin(t*.9+p.userData.ph);
 }
 cx+=(mx-cx)*.025;cy+=(my-cy)*.025;
 cam.position.set(Math.sin(t*.06)*.55+cx*1.1,Math.sin(t*.047)*.3-cy*.7+.3,dist+Math.sin(t*.035)*.6);
 cam.lookAt(0,0,0);
 post.uniforms.focus.value=cam.position.z-1.2;
 post.uniforms.crt.value+=(crt-post.uniforms.crt.value)*.04;
 renderer.setRenderTarget(rt);renderer.setClearColor(0x07030a);renderer.render(scene,cam);
 renderer.setRenderTarget(null);renderer.render(quad,flat);
});

/* ---------- hidden message: appears once the flowers have opened ---------- */
const note=document.getElementById('note');
document.fonts.load('40px Markazi','مهسا').finally(()=>setTimeout(()=>note.classList.add('show'),11000));
