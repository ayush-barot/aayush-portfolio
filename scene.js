// Genuine 3D geometry; no raster illustration used when WebGL succeeds.
const stage=document.querySelector('.scene-stage');
const host=stage?.querySelector('.scene-canvas');
const art=stage?.closest('.hero-art');
if(host&&art) init().catch(error=>{console.warn('3D fallback:',error);stage.hidden=true;art.classList.remove('scene-ready')});
async function init(){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,80);
 camera.position.set(0,2.35,8.5);camera.lookAt(0,1.55,0);
 const group=new T.Group();scene.add(group);

 const material=(color,roughness=.65)=>new T.MeshStandardMaterial({color,roughness});
 const navy=material(0x243e55), trousers=material(0x26313c), skin=material(0xd7a17d), hair=material(0x25282a), shoe=material(0x172c40), ivory=material(0xf8f5ed);
 const box=(parent,w,h,d,mat,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const human=new T.Group();group.add(human);
 function ell(parent,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(new T.SphereGeometry(1,32,24),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function limb(parent,mat,a,b,r1,r2){const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);const m=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),24),mat);m.position.copy(v.add(w).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 ell(human,navy,0,1.65,0,.52,.75,.29);
 ell(human,trousers,0,1.02,0,.39,.30,.25);
 for(const sign of [-1,1]){
 const x=sign*.22;limb(human,trousers,[x,1.03,0],[x,.47,.015],.19,.145);ell(human,trousers,x,.47,.015,.145,.16,.14);limb(human,trousers,[x,.47,.015],[x,-.06,0],.145,.10);ell(human,shoe,x,-.10,.12,.15,.115,.29);
 const shoulder=[sign*.43,2.12,0],elbow=[sign*.68,1.65,.03],hand=[sign*.65,1.22,.16];
 ell(human,navy,...shoulder,.21,.23,.21);limb(human,navy,shoulder,elbow,.20,.14);ell(human,navy,...elbow,.14,.14,.14);limb(human,skin,elbow,hand,.105,.079);ell(human,skin,...hand,.10,.16,.09);
 }
 limb(human,skin,[0,2.16,0],[0,2.47,0],.15,.145);
 ell(human,skin,0,2.72,.025,.34,.43,.30);
 ell(human,skin,-.335,2.73,.015,.075,.12,.075);ell(human,skin,.335,2.73,.015,.075,.12,.075);
 ell(human,hair,0,2.98,-.035,.36,.26,.32);
 ell(human,hair,-.21,3.02,.085,.18,.14,.25);
 for(const sign of [-1,1]){ell(human,hair,sign*.125,2.76,.294,.034,.022,.018);ell(human,hair,sign*.125,2.83,.285,.075,.018,.02);}
 ell(human,skin,0,2.68,.31,.055,.08,.057);
 ell(human,material(0x9c624e),0,2.56,.282,.075,.014,.016);
 // Collar and shirt placket add readable clothing detail.
 for(const sign of [-1,1]){const collar=box(human,.20,.28,.035,ivory,sign*.12,2.21,.237);collar.rotation.z=sign*.38;}
 box(human,.027,.95,.018,material(0x172c40),0,1.72,.29);
 for(let i=0;i<4;i++)ell(human,ivory,0,2.02-i*.19,.309,.018,.018,.009);
 const specs=[['PYTHON',0x196c67,-1.55,2.45,.40],['FASTAPI',0x243e55,1.48,2.65,.10],['DATABASES',0x926729,-1.48,1.05,.5],['ALGORITHMS',0x675c83,1.48,1.13,.48]];
 const books=specs.map(([label,color,x,y,z],i)=>{
 const b=new T.Group();group.add(b);const cover=material(color,.5);
 box(b,.70,.91,.18,ivory,0,0,0);
 box(b,.75,.96,.045,cover,0,0,.105);box(b,.75,.96,.045,cover,0,0,-.105);
 box(b,.065,.96,.23,cover,-.365,0,0);
 for(let k=0;k<6;k++)box(b,.65,.008,.009,material(0xc6c2b6),.015,-.35+k*.14,.092);
 const cv=document.createElement('canvas');cv.width=512;cv.height=640;const ctx=cv.getContext('2d');ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.fillRect(0,0,512,640);ctx.strokeStyle='#f8f5ed';ctx.lineWidth=5;ctx.strokeRect(28,28,456,584);ctx.fillStyle='#f8f5ed';ctx.font='bold 49px system-ui';ctx.textAlign='center';ctx.fillText(label,256,260);ctx.font='24px monospace';ctx.fillText('DEVELOPER NOTES',256,330);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(.70,.91),new T.MeshBasicMaterial({map:tex,toneMapped:false}));face.position.z=.129;b.add(face);b.visible=false;
 return {b,x,y,z,i,p:0};
 });
 scene.add(new T.HemisphereLight(0xffffff,0x7c948b,2.1));
 const key=new T.DirectionalLight(0xfff4df,3.3);key.position.set(-3,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:20});key.shadow.bias=-.0003;scene.add(key);
 const fill=new T.DirectionalLight(0x8bdad0,1.8);fill.position.set(5,3,-5);scene.add(fill);
 const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.17}));floor.rotation.x=-Math.PI/2;floor.position.y=-.27;floor.receiveShadow=true;scene.add(floor);
 let yaw=-.12,pitch=0,drag=null,visible=true,raf=0,dirty=true,scroll=0,hover=false,tapped=false,last=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 stage.hidden=false;host.append(renderer.domElement);art.classList.add('scene-ready');
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.9?53:42;camera.updateProjectionMatrix();dirty=true;}
 new ResizeObserver(resize).observe(host);resize();
 function frame(ms){raf=requestAnimationFrame(frame);if(!visible||document.hidden)return;if(reduced.matches&&!dirty)return;const t=ms*.001;const motion=!reduced.matches;const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;
 human.rotation.y=yaw+(motion&&!drag?Math.sin(t*.55)*.08:0);human.rotation.x=pitch;
 group.position.y=motion?Math.sin(t*1.2)*.12:0;
 books.forEach(({b,x,y,z,i},index)=>{const item=books[index];const goal=hover||tapped?1:0;item.p=motion?T.MathUtils.damp(item.p,goal,7-i*.85,dt):goal;const p=item.p;b.visible=p>.015;b.position.set(x*p,1.75+(y-1.75)*p,z*p-.20*(1-p));b.scale.setScalar(Math.max(.001,p));b.rotation.set(.06*Math.sin(t+i)*p,(i%2?-.25:.25)*p,(i%2?-.18:.18)*p);if(motion)b.position.y+=Math.sin(t*1.7+i)*.065*p;});
 camera.position.y=2.35+(motion?scroll*.35:0);camera.lookAt(0,1.55,0);renderer.render(scene,camera);dirty=false;}
 raf=requestAnimationFrame(frame);
 host.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;dirty=true;}});
 host.addEventListener('pointerleave',()=>{hover=false;dirty=true;});
 stage.querySelector('[data-books]').addEventListener('click',e=>{tapped=!tapped;e.currentTarget.setAttribute('aria-pressed',String(tapped));dirty=true;});
 host.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){tapped=!tapped;stage.querySelector('[data-books]').setAttribute('aria-pressed',String(tapped));dirty=true;return;}drag={x:e.clientX,y:e.clientY};host.setPointerCapture(e.pointerId);});
 host.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.009;pitch=Math.max(-.55,Math.min(.55,pitch+(e.clientY-drag.y)*.006));drag={x:e.clientX,y:e.clientY};dirty=true;});
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>host.addEventListener(n,()=>{drag=null;}));
 stage.querySelectorAll('[data-orbit]').forEach(b=>b.addEventListener('click',()=>{yaw+=Number(b.dataset.orbit)*Math.PI/4;dirty=true;}));
 stage.querySelector('[data-reset]').addEventListener('click',()=>{yaw=-.12;pitch=0;tapped=false;stage.querySelector('[data-books]').setAttribute('aria-pressed','false');dirty=true;});
 window.addEventListener('scroll',()=>{scroll=Math.min(1,window.scrollY/innerHeight);dirty=true;},{passive:true});
 reduced.addEventListener('change',()=>{dirty=true;});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true;}).observe(host);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);stage.hidden=true;art.classList.remove('scene-ready');});
}
