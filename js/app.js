const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h),R=(a,b)=>a+Math.random()*(b-a);
const mob=matchMedia('(pointer:coarse)').matches;
const ren=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
document.body.appendChild(ren.domElement);
let dpr=Math.min(devicePixelRatio,mob?1.5:2);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.3,60),T={value:0};
const N=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`;
const LIGHT=`const vec3 M=normalize(vec3(-.45,.7,-.55)),K=normalize(vec3(.5,.55,.75));
vec3 light(vec3 c,vec3 N,vec3 V,float thin,float gloss){
 float k=max(dot(N,K)*.6+.4,0.),m=max(dot(N,M),0.),back=pow(max(dot(-V,M),0.),3.)*.7+max(dot(-N,M),0.)*.5;
 float f=pow(1.-abs(dot(N,V)),3.);
 return c*(vec3(.09,.11,.2)+vec3(.95,.87,.82)*k*k+vec3(.35,.5,.9)*m)
 +c*vec3(1.,.75,.8)*back*thin+vec3(.35,.5,.95)*f*.3
 +vec3(.8,.85,1.)*(pow(max(dot(N,normalize(K+V)),0.),40.)+pow(max(dot(N,normalize(M+V)),0.),24.))*gloss;}`;

/* tepals and leaves: shape and normals are computed on the GPU */
const VS=`uniform float open,len,wid,leaf,ph,T,curl;varying vec2 q;varying vec3 wp,wn;
vec3 P(float u,float v){
 float y=0.,z=.07,d=len/14.;
 for(int i=0;i<14;i++){float s=(float(i)+.5)/14.;if(float(i)/14.>=u)break;
  float a=mix(.16+.3*sin(s*3.14)-.75*s*s*s, .22+1.05*s+curl*s*s*s, open);
  float st=min(d,(u-float(i)/14.)*len);y+=cos(a)*st;z+=sin(a)*st;}
 float w=wid*pow(max(sin(3.14159*pow(u,.78)),0.),.85)*(1.-.25*u)+.035*(1.-u);
 float a=mix(.16+.3*sin(u*3.14)-.75*u*u*u, .22+1.05*u+curl*u*u*u, open);
 float x=v*w;
 float c=v*v*w*(.5-.3*open*u)-.035*exp(-v*v*40.)*(1.-u)
   +pow(abs(v),3.)*sin(u*31.+ph+v*2.)*.028*(1.-leaf*.6)+sin(u*7.+ph)*v*.035
   +sin(T*.9+ph)*.015*u*u;
 return vec3(x,y+c*sin(a),z-c*cos(a));}
void main(){q=vec2(uv.x*2.-1.,uv.y);float u=clamp(q.y,.002,.998),v=q.x;
 vec3 p=P(u,v),nr=normalize(cross(P(u,v+.01)-p,P(u+.004,v)-p));
 vec4 w=modelMatrix*vec4(p,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*nr);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform vec3 base,mid,edge,spot;uniform float speck,leaf,ph;varying vec2 q;varying vec3 wp,wn;${N}${LIGHT}
void main(){float u=q.y,v=q.x,a=abs(v);
 float g=n(vec2(v*9.+ph,u*4.)),fine=n(q*vec2(70.,110.));
 float vein=pow(abs(sin((v/(.25+sin(3.14*u)*.75))*17.+n(vec2(u*5.,v*3.+ph))*1.6)),10.);
 float rib=exp(-v*v*120.);
 vec3 c=mix(mid,edge,smoothstep(.42,.9,a+(g-.5)*.35+u*u*.2));
 c=mix(c,base,smoothstep(.42,.02,u+(g-.5)*.12));
 c*=.9+.2*g+.08*(fine-.5);
 c=mix(c,c*(leaf>.5?1.5:.76),vein*(.35+.25*g));
 c=mix(c,mix(base,vec3(.55,.68,.25),leaf),rib*(1.-u)*.8);
 if(leaf>.5)c*=.85+.3*pow(abs(sin(u*50.-a*25.)),8.);
 vec2 cell=q*vec2(13.,26.),id=floor(cell),f=fract(cell)-.5-(vec2(h(id),h(id+7.))-.5)*.6;
 float dot_=smoothstep(.2+.12*h(id+3.),.08,length(f))*step(1.-speck,h(id+11.))*smoothstep(.68,.3,u)*smoothstep(.85,.4,a)*step(.1,u);
 c=mix(c,spot,dot_);
 vec3 V=normalize(cameraPosition-wp),Nn=normalize(wn);if(dot(Nn,V)<0.)Nn=-Nn;
 Nn=normalize(Nn+(vec3(fine,n(q*90.),g)-.5)*.16+vein*.07);
 vec3 col=light(c,Nn,V,(1.-leaf*.6)*(.35+.65*a),leaf>.5?.12:.07+fine*.05);
 col*=mix(.55,1.,smoothstep(0.,.35,u));
 gl_FragColor=vec4(col,1.);}`;
const grid=new THREE.PlaneGeometry(1,1,mob?20:36,mob?44:72);
function blade(o){const u={T,open:{value:1},ph:{value:R(0,6)},len:{value:1.5},wid:{value:.33},leaf:{value:0},curl:{value:1},speck:{value:0},base:{value:C('#a8b84a')},mid:{value:C('#fff')},edge:{value:C('#fff')},spot:{value:C('#000')}};
 for(const k in o)u[k].value=o[k];
 const m=new THREE.Mesh(grid,new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:2}));m.frustumCulled=false;return m;}

/* solid parts */
function mat(col,thin=0,gloss=.12,grain=18){return new THREE.ShaderMaterial({uniforms:{c:{value:C(col)}},
 vertexShader:`varying vec3 wp,wn,lp;void main(){lp=position;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 c;varying vec3 wp,wn,lp;${N}${LIGHT}void main(){float g=n(lp.xy*${grain}.+lp.z*31.);vec3 N=normalize(wn+(g-.5)*.5);gl_FragColor=vec4(light(c*(.75+.5*g),N,normalize(cameraPosition-wp),${thin.toFixed(2)},${gloss}),1.);}`,side:2});}
const tube=(pts,r,m,s=24)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),s,r,8),m);
const ball=(r,sx,sy,sz,m)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);b.scale.set(sx,sy,sz);return b;};

const KINDS={star:['#b9c45a','#d0175f','#fff0f3','#5c0526',.55,'#7a2d0c'],white:['#c3cf6a','#f4f0df','#fffdf4','#b9a84a',.04,'#c98a12'],
 pink:['#c5cc70','#ee7fab','#ffe3ec','#9c2458',.22,'#96480f'],deep:['#a9a840','#b00a62','#ee5aa0','#48001f',.4,'#6e2408'],hybrid:['#c2cf66','#fbf3ea','#df3c80','#a51a50',.2,'#a85a10']};
const flowers=[],plants=[],filM=mat('#cfe0a0',.5),stemM=mat('#3f6b2c',.15,.15,9);
function flower(kind,size,delay){const k=KINDS[kind],g=new THREE.Group(),tip=new THREE.Group(),petals=[];g.scale.setScalar(size);
 for(let i=0;i<6;i++){const inner=i%2,p=blade({base:C(k[0]),mid:C(k[1]),edge:C(k[2]),spot:C(k[3]),speck:k[4],wid:(inner?.4:.29)*R(.92,1.08),len:R(1.42,1.62),curl:R(.6,1.5)});
  p.rotation.order='ZXY';p.rotation.z=i*Math.PI/3+R(-.09,.09);p.rotation.x=Math.PI/2+R(-.05,.05);p.position.z=inner*.075;g.add(p);petals.push(p);}
 const pollen=mat(k[5],0,.02,110),organs=new THREE.Group();
 for(let i=0;i<7;i++){const pistil=i==6,a=i*Math.PI/3+.5+R(-.2,.2),r=pistil?.1:R(.38,.55),L=pistil?1.28:R(.95,1.12);
  const end=V(Math.cos(a)*r,Math.sin(a)*r+(pistil?.12:0),L);
  organs.add(tube([V(0,0,0),V(end.x*.2,end.y*.2,L*.45),V(end.x*.6,end.y*.6-.04,L*.8),end],pistil?.022:.011,filM));
  if(pistil){for(let j=0;j<3;j++){const s=ball(.042,1,1,.8,mat('#8d5a3c',.2,.3,60));s.position.set(end.x+Math.cos(j*2.1)*.032,end.y+Math.sin(j*2.1)*.032,end.z);organs.add(s);}}
  else{const an=new THREE.Group();an.add(ball(.036,.8,3.1,.7,pollen));
   for(let j=0;j<60;j++){const d=ball(R(.006,.011),1,1,1,pollen);const th=R(0,6.28),y=R(-1,1),w=Math.sqrt(1-y*y);d.position.set(Math.cos(th)*w*.031,y*.108,Math.sin(th)*w*.027);an.add(d);}
   an.position.copy(end);an.rotation.z=a+R(-.6,.6);organs.add(an);}}
 g.add(organs);flowers.push({g,petals,organs,delay,size});return g;}
function bud(pos,dir,s){const g=new THREE.Group();
 for(let i=0;i<6;i++){const p=blade({base:C('#587a2c'),mid:C(i%2?'#7f9c45':'#6c8c38'),edge:C('#c9678c'),spot:C('#3c5a20'),open:0,len:1.15,wid:.21,curl:1});p.rotation.order='ZXY';p.rotation.z=i*1.047;p.rotation.x=Math.PI/2;g.add(p);}
 g.position.copy(pos);g.quaternion.setFromUnitVectors(V(0,0,1),dir.normalize());g.scale.setScalar(s);return g;}
function plant(x,y,z,blooms){const p=new THREE.Group();p.position.set(x,y,z);const top=V(R(-.2,.2),0,0);
 const foot=V(R(-.5,.5),-5,-.4);p.add(tube([foot,V(foot.x*.4,-2.6,-.25),top.clone().add(V(0,-.9,-.3))],.06,stemM,40));
 const fork=top.clone().add(V(0,-.9,-.3));
 for(const [kind,dx,dy,dz,s,delay] of blooms){const c=V(dx,dy,dz),f=flower(kind,s,delay),dir=V(dx*.45+R(-.15,.15),.2+R(-.1,.15),1).normalize();
  f.position.copy(c);f.quaternion.setFromUnitVectors(V(0,0,1),dir);p.add(f);p.add(tube([fork,fork.clone().lerp(c,.5).add(V(0,.1,-.3)),c.clone().addScaledVector(dir,-.25),c.clone().addScaledVector(dir,.08)],.042,stemM));}
 for(let i=0;i<(mob?9:14);i++){const l=blade({leaf:1,base:C('#24461c'),mid:C(i%3?'#1f4a24':'#316030'),edge:C('#4a7a38'),spot:C('#000'),len:R(1.3,2.3),wid:R(.13,.21),open:R(.55,.9),curl:R(.2,1)});
  l.position.set(foot.x*.3,R(-3.8,-1),-.3);l.rotation.order='YXZ';l.rotation.y=i*2.4;l.rotation.x=R(-.9,-.15);p.add(l);}
 const b=fork.clone().add(V(x<0?-1:1,R(1.3,1.8),-.5));p.add(tube([fork,fork.clone().add(V((b.x-fork.x)*.8,.5,-.2)),b],.035,stemM));p.add(bud(b,V((b.x-fork.x)*.2,1,.1),R(.7,.95)));
 p.userData={ph:R(0,6),f:R(.35,.6)};scene.add(p);plants.push(p);return p;}
const hero=plant(0,0,0,[['star',0,.25,.55,1.12,3]]);
const side=[plant(-2.3,.7,-1.4,[['white',0,0,0,.95,1.5]]),plant(2.3,.9,-1.7,[['pink',0,0,0,.95,2]]),plant(-1.7,-1.6,-.3,[['deep',0,0,0,.78,2.5]]),plant(1.8,-1.45,-.5,[['hybrid',0,0,0,.82,1]])];

/* sky, moon, dark foliage */
const sky=new THREE.Mesh(new THREE.SphereGeometry(40,32,24),new THREE.ShaderMaterial({side:1,uniforms:{T},
 vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float T;varying vec3 d;${N}void main(){vec3 v=normalize(d);vec3 c=mix(vec3(.012,.03,.045),vec3(.008,.012,.04),smoothstep(-.2,.5,v.y));
 float m=distance(v,normalize(vec3(-.22,.32,-1.)));c+=vec3(.9,.95,1.)*smoothstep(.05,.045,m)*(.75+.25*n(v.xy*90.))+vec3(.12,.18,.34)*exp(-m*5.);
 c+=vec3(.025,.045,.07)*n(v.xy*5.+T*.02)*n(v.xy*13.-T*.03)*smoothstep(.5,-.3,v.y)*3.;
 c+=step(.997,h(floor(v.xy*260.)))*.35*step(0.,v.y);gl_FragColor=vec4(c,1.);}`}));scene.add(sky);
for(let i=0;i<(mob?70:140);i++){const l=blade({leaf:1,base:C('#0a1a12'),mid:C('#0d2418'),edge:C('#163524'),spot:C('#000'),len:R(1.5,3.5),wid:R(.15,.45),open:R(.4,1)});
 l.position.set(R(-9,9),R(-5.5,-1.8),R(-9,-3));l.rotation.set(R(-1,.3),R(-3,3),R(-.9,.9));scene.add(l);}

/* particles: pollen, dust, mist, falling petals */
function points(count,size,col,alpha,fall,shape){const g=new THREE.BufferGeometry(),a=[],s=[];for(let i=0;i<count;i++){a.push(R(-7,7),R(-4,4),R(-6,3));s.push(Math.random());}
 g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('s',new THREE.Float32BufferAttribute(s,1));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:shape?1:2,uniforms:{T,S:{value:1},c:{value:C(col)}},
 vertexShader:`attribute float s;uniform float T,S;varying float a,r;void main(){vec3 p=position;float t=T*(.3+s);p.x+=sin(t*.37+s*40.)*.6;p.z+=cos(t*.29+s*17.)*.4;
 p.y=mod(p.y+4.+T*${fall.toFixed(3)}*(.4+s),8.)-4.;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=${size.toFixed(1)}*S*(.4+s*s)*8./-m.z;a=.5+.5*sin(t*1.3+s*60.);r=s*6.+T*(s-.5);}`,
 fragmentShader:`uniform vec3 c;varying float a,r;void main(){vec2 p=gl_PointCoord-.5;${shape?'p=mat2(cos(r),-sin(r),sin(r),cos(r))*p;float o=smoothstep(.5,.35,length(p*vec2(2.4,1.)))*.8;':'float o=smoothstep(.5,0.,length(p))*a*'+alpha.toFixed(2)+';'}gl_FragColor=vec4(c,o);}`});
 const P=new THREE.Points(g,m);P.frustumCulled=false;scene.add(P);return m;}
const parts=[points(mob?220:600,3,'#ffd89a',.7,.04),points(mob?150:400,2,'#9db8ff',.5,-.03),points(30,140,'#53709c',.05,0),points(10,13,'#d9608f',1,-.3,true)];

/* post: depth of field, bloom, moon rays, grade */
const half=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType});half.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
const post=new THREE.ShaderMaterial({uniforms:{t:{value:half.texture},z:{value:half.depthTexture},R:{value:new THREE.Vector2()},f:{value:9},T,I:{value:0},m:{value:new THREE.Vector2()}},
 vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D t,z;uniform vec2 R,m;uniform float f,T,I;varying vec2 q;${N}
 float D(vec2 p){return .3*60./(60.-texture2D(z,p).x*59.7);}
 void main(){float d=D(q),coc=clamp(abs(d-f)/d*2.2-.12,0.,1.)*R.y*.011;vec3 c=vec3(0),b=vec3(0),ray=vec3(0);
 for(int i=0;i<${mob?20:40};i++){float k=float(i)+.5,r=sqrt(k/${mob?20:40}.),a=k*2.39996;vec2 o=vec2(cos(a),sin(a))*r/R;
  c+=texture2D(t,q+o*coc).rgb;b+=max(texture2D(t,q+o*R.y*.035).rgb-.7,0.)*(1.-r*.7);}
 c/=${mob?20:40}.;b/=${mob?20:40}.;
 for(int i=0;i<24;i++){vec2 p=mix(q,m,float(i)/30.);ray+=max(texture2D(t,p).rgb-.35,0.)*(1.-float(i)/24.);}
 vec2 e=(q-.5);c.r=mix(c.r,texture2D(t,q+e*.003).r,dot(e,e)*2.);
 c+=b*1.3+ray*.022*vec3(.6,.75,1.);
 c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(.93));
 c*=1.-dot(e,e)*.75;c+=(h(q*R+fract(T))-.5)*.028;gl_FragColor=vec4(c*I,1.);}`,depthTest:false});
const quad=new THREE.Scene();quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));const flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1);

/* camera and input */
let portrait,far=9,yaw=0,pit=0,tyaw=0,tpit=0,zoom=1,focus=null,down=null;
const look=V(0,.1,0);
function resize(){const w=innerWidth,h=innerHeight;portrait=w<h;cam.aspect=w/h;cam.updateProjectionMatrix();ren.setPixelRatio(dpr);ren.setSize(w,h);
 half.setSize(w*dpr|0,h*dpr|0);post.uniforms.R.value.set(w*dpr,h*dpr);for(const p of parts)p.uniforms.S.value=dpr;far=portrait?13.5:11;
 const L=portrait?[[-1.25,2.2,-1.8],[1.35,2.7,-2.4],[-1.15,-1.9,-.4],[1.2,-2.3,-.6]]:[[-2.7,.5,-1.4],[2.7,.8,-1.7],[-1.8,-1.3,-.3],[1.9,-1.2,-.5]];
 side.forEach((p,i)=>p.position.set(...L[i]));}
addEventListener('resize',resize);resize();
const el=ren.domElement;
el.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY};el.setPointerCapture(e.pointerId);};
el.onpointermove=e=>{if(!down)return;tyaw=Math.max(-.7,Math.min(.7,tyaw-(e.clientX-down.px)*.004));tpit=Math.max(-.3,Math.min(.45,tpit+(e.clientY-down.py)*.003));down.px=e.clientX;down.py=e.clientY;};
el.onpointerup=e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<9){let best=null,bd=.22;
  for(const f of flowers){const p=f.g.localToWorld(V(0,0,.5)).project(cam),d=Math.hypot(p.x-(e.clientX/innerWidth*2-1),p.y-(1-e.clientY/innerHeight*2));if(d<bd){bd=d;best=f;}}
  focus=best;if(best)best.kick=1;}down=null;};
el.onpointercancel=()=>down=null;
el.onwheel=e=>zoom=Math.max(.6,Math.min(1.35,zoom+e.deltaY*.0008));
reset.onclick=()=>{focus=null;tyaw=tpit=0;zoom=1;};

/* synthesized night ambience */
let ac,gain;snd.onclick=()=>{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();gain=ac.createGain();gain.gain.value=0;gain.connect(ac.destination);
  const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++)d[i]=l=l*.98+R(-.02,.02);
  const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=b;s.loop=true;f.frequency.value=500;s.connect(f);f.connect(gain);s.start();
  setInterval(()=>{if(snd.getAttribute('aria-pressed')!='true')return;const n=ac.currentTime;for(let i=0;i<4;i++){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=4300;g.gain.setValueAtTime(0,n+i*.07);g.gain.linearRampToValueAtTime(.05,n+i*.07+.01);g.gain.linearRampToValueAtTime(0,n+i*.07+.05);o.connect(g);g.connect(gain);o.start(n+i*.07);o.stop(n+i*.07+.06);}},1400);}
 const on=snd.getAttribute('aria-pressed')!='true';ac.resume();snd.setAttribute('aria-pressed',on);gain.gain.setTargetAtTime(on?.6:0,ac.currentTime,.8);};

const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let t=calm?20:0,last=performance.now(),slow=0;
ren.setAnimationLoop(now=>{const ms=now-last,dt=Math.min(ms/1000,.05);last=now;t+=dt;T.value=t;
 slow=ms>34?slow+1:Math.max(0,slow-1);if(slow>60&&dpr>.8){dpr-=.25;slow=0;resize();}
 post.uniforms.I.value=ease(t/5);
 for(const p of plants){const u=p.userData,a=calm?.2:1;p.rotation.z=(Math.sin(t*u.f+u.ph)+.4*Math.sin(t*u.f*2.3+u.ph))*.014*a;p.rotation.x=Math.sin(t*u.f*.7+u.ph)*.011*a;}
 for(const f of flowers){const o=ease((t-f.delay)/10);f.kick=(f.kick||0)*.97;
  f.petals.forEach((p,i)=>p.material.uniforms.open.value=ease(o*1.18-(i%2)*.14)+.012*Math.sin(t*.8+i)+.04*f.kick*Math.sin(t*4));
  f.organs.scale.set(.25+.75*o,.25+.75*o,.7+.3*o);}
 yaw+=(tyaw-yaw)*.05;pit+=(tpit-pit)*.05;
 const goal=focus?focus.g.localToWorld(V(0,0,.55)):V(0,portrait?.1:0,0);look.lerp(goal,.035);
 const dist=(focus?(portrait?6:4.3):far+4*(1-ease(t/13)))*zoom,y=yaw+Math.sin(t*.07)*.06,q=pit+Math.sin(t*.05)*.025;
 cam.position.lerp(V(look.x+Math.sin(y)*Math.cos(q)*dist,look.y+Math.sin(q)*dist,look.z+Math.cos(y)*Math.cos(q)*dist),.06);cam.lookAt(look);
 post.uniforms.f.value=cam.position.distanceTo(focus?goal:hero.localToWorld(V(0,.25,1.1)));
 const mp=V(-.22,.32,-1).normalize().multiplyScalar(40).project(cam);post.uniforms.m.value.set(mp.x*.5+.5,mp.y*.5+.5);
 ren.setRenderTarget(half);ren.render(scene,cam);ren.setRenderTarget(null);ren.render(quad,flat);});
document.fonts.load('40px Markazi','مهسا').finally(()=>setTimeout(()=>note.classList.add('show'),calm?500:13000));
