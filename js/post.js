/* ---------- post: depth of field, bloom, haze, CRT ---------- */
let rt;
const post=new THREE.ShaderMaterial({uniforms:{t:{value:null},z:{value:null},R:{value:new THREE.Vector2()},T,crt:{value:.75},focus:{value:11},useZ:{value:gl2?1:0},innerH:{value:800}},
 vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0,1);}`,
 fragmentShader:`uniform sampler2D t,z;uniform vec2 R;uniform float T,crt,focus,useZ,innerH;varying vec2 q;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
 void main(){
  vec2 c=q-.5,p=q+c*dot(c,c)*.018*crt,px=1./R;
  float d=texture2D(z,p).x,dist=30./(60.-d*59.5);
  float blur=useZ*clamp(abs(dist-focus)/focus-.08,0.,1.)*R.y*.009;
  vec3 col=vec3(0),bl=vec3(0);
  for(int i=0;i<24;i++){float f=float(i),a=f*2.39996,r=sqrt((f+.5)/24.);vec2 o=vec2(cos(a),sin(a))*r*px;
   col+=texture2D(t,p+o*blur).rgb;
   bl+=max(texture2D(t,p+o*R.y*.022).rgb-.62,0.)*(1.2-r);}
  col/=24.;
  vec2 ab=c*px*5.*crt;
  col.r=mix(col.r,texture2D(t,p+ab).r,.45*crt*step(blur,1.));
  col.b=mix(col.b,texture2D(t,p-ab).b,.45*crt*step(blur,1.));
  col+=bl/24.*1.7;
  col+=(texture2D(t,p+vec2(px.x*2.5,0)).rgb+texture2D(t,p-vec2(px.x*2.5,0)).rgb)*.06*crt;col*=1.-.08*crt;
  float an=atan(q.x-.7,1.15-q.y);
  col+=vec3(.028,.009,.045)*pow(.5+.5*sin(an*17.+sin(an*7.+T*.12)*2.),4.)*smoothstep(0.,1.,q.y);
  float haze=exp(-3.*length((q-vec2(.62,.66))*vec2(1.3,1.)))+.6*exp(-4.*length(q-vec2(.18,.25)));
  col+=vec3(.05,.008,.055)*haze*(.8+.2*sin(T*.21+q.x*5.));
  col=1.-exp(-col*1.9);
  col*=1.-dot(c,c)*.85;
  vec2 f=gl_FragCoord.xy;
  float line=.86+.14*sin(f.y*6.2832/max(3.,floor(R.y/innerH*2.+.5))),mx=mod(floor(f.x),3.);
  vec3 mask=mx<1.?vec3(1.08,.92,.92):mx<2.?vec3(.92,1.08,.92):vec3(.92,.92,1.08);
  col*=mix(vec3(1),line*mask*1.09,crt);
  col+=(h(f+fract(T)*100.)-.5)*(.015+.03*crt);
  gl_FragColor=vec4(col,1);
 }`});
const quad=new THREE.Scene(),flat=new THREE.Camera();quad.add(new THREE.Mesh(new THREE.PlaneBufferGeometry(2,2),post));

