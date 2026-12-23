let renderer;
try{renderer=new THREE.WebGLRenderer({powerPreference:'high-performance'})}catch(e){document.body.innerHTML='<p>This garden needs WebGL.</p>';throw e}
const mobile=matchMedia('(pointer:coarse)').matches, gl2=renderer.capabilities.isWebGL2;
let dpr=Math.min(devicePixelRatio,mobile?1.6:2);
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(38,1,.5,60);
let seed=7;const rnd=(a=0,b=1)=>a+(b-a)*((seed=seed*16807%2147483647)/2147483647);
const C=h=>new THREE.Color(h), T={value:0}, V3=(x,y,z)=>new THREE.Vector3(x,y,z);

