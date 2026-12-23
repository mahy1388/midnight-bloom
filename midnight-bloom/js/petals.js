/* ---------- petals and leaves ---------- */
const vert=`
uniform float T,L,W,open,tilt,curl,cup,seed;varying vec2 q;varying vec3 N,P;varying float D;
vec3 shape(vec2 a){
 float u=a.x,v=a.y,o=clamp(open+.025*sin(T*.7+seed),0.,1.),y=0.,z=0.,th=0.;
 for(int i=1;i<=8;i++){float s=v*(float(i)-.5)/8.;th=mix(.12-.3*s,tilt+curl*s*s,o);y+=cos(th);z+=sin(th);}
 y*=L*v/8.;z*=L*v/8.;th=mix(.12-.3*v,tilt+curl*v*v,o);
 float w=W*pow(max(sin(3.14159*pow(v,.72)),0.),.85)+.015*(1.-v);
 float e=abs(u*u*u);
 float n=cup*u*u*w*(1.+(1.-o))+e*w*.16*sin(v*23.+seed+u*3.)-.035*exp(-u*u*50.)*sin(v*3.14)+.012*sin(v*9.+u*7.+seed);
 n+=.018*v*v*sin(T*1.6+seed+v*4.+u*2.);float tw=.22*sin(seed)*v*v,x=u*w*(1.+.03*sin(v*31.+seed));
 return vec3(x*cos(tw),y+n*sin(th)+x*sin(tw),z-n*cos(th));
}
void main(){
 q=vec2(position.x,position.y);vec3 p=shape(q);
 vec3 du=shape(q+vec2(.02,0))-p,dv=shape(q+vec2(0,.01))-p;
 N=normalize(mat3(modelMatrix)*cross(du,dv+vec3(0,1e-5,0)));
 vec4 w=modelMatrix*vec4(p,1.);P=w.xyz;vec4 m=viewMatrix*w;D=-m.z;gl_Position=projectionMatrix*m;
}`;
const light=`
vec3 lit(vec3 c,vec3 n,vec3 v,float thin){
 vec3 k=normalize(vec3(.4,.7,.7)),r=normalize(vec3(-.8,.3,-.5)),f=normalize(vec3(-.6,-.2,.6));
 float sh=.62+.38*smoothstep(-.5,.7,sin(P.x*1.7+P.y*.9)*sin(P.y*2.1-P.z*1.3+1.));
 float d=max(dot(n,k),0.)*sh,wrap=max(dot(n,k)*.5+.5,0.);
 vec3 o=c*(vec3(.13,.04,.11)+vec3(1.,.72,.78)*(d*.75+wrap*wrap*.25)+vec3(.3,.12,.55)*max(dot(n,f),0.));
 o+=c*vec3(1.,.25,.6)*max(dot(-n,k),0.)*thin*.7;
 o+=vec3(.55,.25,1.)*pow(1.-abs(dot(n,v)),3.)*max(dot(n,r)*.5+.5,0.)*.55;
 o+=vec3(1.,.9,.95)*pow(max(dot(n,normalize(k+v)),0.),34.)*.3;
 return o;
}
vec3 fog(vec3 c,float d){return mix(c,vec3(.022,.006,.032),smoothstep(13.,27.,d));}`;
const frag=`
uniform vec3 c0,c1,c2;uniform float spots,seed;varying vec2 q;varying vec3 N,P;varying float D;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1))+seed)*43758.5);}
${light}
void main(){
 float u=q.x,v=q.y,au=abs(u);
 vec3 v3=normalize(cameraPosition-P),n=normalize(N);if(dot(n,v3)<0.)n=-n;
 vec3 c=mix(c0,c1,smoothstep(.05,.45,v));
 c=mix(c,c2,smoothstep(.45,1.,au+.12*sin(v*17.+seed))*.85+smoothstep(.8,1.,v)*.3);
 float vein=pow(abs(sin((au-v*.22*au)*24.+sin(v*11.+seed)*.6)),14.);
 c*=1.-vein*.22*(1.-v*.6);
 c=mix(c,c2*1.15,exp(-u*u*260.)*(1.-v)*.8);
 vec2 g=vec2(u*17.,v*34.),i=floor(g);
 float sp=step(.78,h(i))*(1.-smoothstep(.1,.38,length(fract(g)-.5)))*spots*(1.-smoothstep(.35,.7,v))*(1.-au);
 c=mix(c,c0*.35,sp);
 c*=.94+.1*h(floor(q*90.));
 c*=1.-.1*pow(abs(sin(v*46.-au*19.+seed)),18.)*smoothstep(.08,.5,au);
 float pap=step(.93,h(floor(q*vec2(30.,60.))))*(1.-smoothstep(.2,.55,v))*(1.-smoothstep(.1,.5,au))*spots;
 c=mix(c,c2,pap*.8);
 float edge=smoothstep(.86,1.,au);
 vec3 o=lit(c,n,v3,.35+au*.65)*(.55+.45*smoothstep(0.,.35,v))+c2*edge*.16;
 o+=vec3(.25,.12,.5)*pow(1.-abs(dot(n,v3)),2.)*smoothstep(.5,1.,v)*.35;
 o+=vec3(1.)*step(.994,h(floor(q*vec2(40.,70.))))*pow(max(dot(n,v3),0.),6.)*.5;
 gl_FragColor=vec4(fog(o,D),1.);
}`;
const grid=new THREE.PlaneBufferGeometry(2,1,mobile?16:24,mobile?28:40);grid.translate(0,.5,0);
function blade(o){
 const u={T,L:{value:o.L},W:{value:o.W},open:{value:o.open},tilt:{value:o.tilt},curl:{value:o.curl},cup:{value:o.cup},seed:{value:rnd(0,30)},spots:{value:o.spots||0},c0:{value:C(o.c[0])},c1:{value:C(o.c[1])},c2:{value:C(o.c[2])}};
 const m=new THREE.Mesh(grid,new THREE.ShaderMaterial({uniforms:u,vertexShader:vert,fragmentShader:frag,side:THREE.DoubleSide}));
 m.frustumCulled=false;return m;
}
const solid=c=>new THREE.ShaderMaterial({uniforms:{c:{value:C(c)}},vertexShader:`varying vec3 N,P;varying float D;void main(){N=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;vec4 m=viewMatrix*w;D=-m.z;gl_Position=projectionMatrix*m;}`,fragmentShader:`uniform vec3 c;varying vec3 N,P;varying float D;${light}void main(){gl_FragColor=vec4(fog(lit(c,normalize(N),normalize(cameraPosition-P),.2),D),1.);}`});
const stemM=solid('#27452c'),filM=solid('#c9d88a'),anthM=solid('#c8561f'),pollenM=solid('#ffc06a');
const tube=(pts,r,mat,seg=24)=>new THREE.Mesh(new THREE.TubeBufferGeometry(new THREE.CatmullRomCurve3(pts),seg,r,7),mat);
const ball=new THREE.SphereBufferGeometry(1,8,6);

