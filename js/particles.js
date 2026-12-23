/* ---------- pollen and dust ---------- */
const N=mobile?450:900,pos=new Float32Array(N*3),ph=new Float32Array(N);
for(let i=0;i<N;i++){pos.set([rnd(-9,9),rnd(-6,6),rnd(-9,4)],i*3);ph[i]=rnd()}
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('ph',new THREE.BufferAttribute(ph,1));
const dust=new THREE.Points(pg,new THREE.ShaderMaterial({uniforms:{T,S:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
 vertexShader:`attribute float ph;uniform float T,S;varying float a,k;void main(){vec3 p=position;p.y=mod(p.y+6.+T*(.05+ph*.14),12.)-6.;p.x+=sin(T*.2+ph*40.)*.5;p.z+=cos(T*.17+ph*23.)*.3;vec4 m=modelViewMatrix*vec4(p,1.);k=ph;a=.2+.3*ph+step(.94,ph)*pow(max(sin(T*1.3+ph*90.),0.),12.)*2.;gl_PointSize=S*(1.5+ph*ph*5.)*9./-m.z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`varying float a,k;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.35,.7),vec3(1.,.85,.7),fract(k*7.)),smoothstep(.5,0.,d)*a);}`}));
scene.add(dust);
const fm=dust.material.clone();fm.uniforms={T,S:{value:1}};
fm.vertexShader=`attribute float ph;uniform float T,S;varying float a,k;void main(){float s=T*(.12+ph*.15)+ph*40.;vec3 p=vec3(sin(s)*(1.+ph*3.),sin(s*1.7+ph*9.)*3.,cos(s*.8)*2.-.5);vec4 m=modelViewMatrix*vec4(p,1.);k=ph;a=.35+.65*pow(.5+.5*sin(T*(1.+ph)+ph*60.),3.);gl_PointSize=S*90./-m.z;gl_Position=projectionMatrix*m;}`;
const fp=new THREE.BufferGeometry(),q0=new Float32Array(84),q1=new Float32Array(28).map(()=>rnd());
fp.setAttribute('position',new THREE.BufferAttribute(q0,3));fp.setAttribute('ph',new THREE.BufferAttribute(q1,1));
const flies=new THREE.Points(fp,fm);flies.frustumCulled=false;scene.add(flies);

