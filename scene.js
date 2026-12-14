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
 camera.position.set(0,2.35,7.0);camera.lookAt(0,1.55,0);
 const group=new T.Group();scene.add(group);

 const material=(color,roughness=.65)=>new T.MeshStandardMaterial({color,roughness});
 const navy=material(0x777b78), trousers=material(0x303435), skin=material(0xc79573), hair=material(0x40382d), shoe=material(0x172c40), ivory=material(0xf8f5ed);
 const box=(parent,w,h,d,mat,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const human=new T.Group();group.add(human);
 function ell(parent,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(new T.SphereGeometry(1,32,24),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function limb(parent,mat,a,b,r1,r2){const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);const m=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),24),mat);m.position.copy(v.add(w).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 ell(human,navy,0,1.65,0,.52,.75,.29);
 ell(human,trousers,0,1.02,0,.39,.30,.25);
 for(const sign of [-1,1]){
 const x=sign*.22;limb(human,trousers,[x,1.03,0],[x,.47,.015],.19,.145);ell(human,trousers,x,.47,.015,.145,.16,.14);limb(human,trousers,[x,.47,.015],[x,-.06,0],.145,.10);ell(human,shoe,x,-.10,.12,.15,.115,.29);
 const shoulder=[sign*.43,2.12,0],elbow=[sign*.68,1.65,.03],hand=[sign*.65,1.22,.16];
 ell(human,navy,...shoulder,.21,.23,.21);if(sign<0){limb(human,navy,shoulder,elbow,.20,.14);ell(human,navy,...elbow,.14,.14,.14);limb(human,skin,elbow,hand,.105,.079);ell(human,skin,...hand,.10,.16,.09);}
 }
 limb(human,skin,[0,2.16,0],[0,2.47,0],.15,.145);
 // Sculpted head with a tapered jaw, cheekbones and short cropped hair.
 const headGeo=new T.SphereGeometry(1,64,48);
 const hp=headGeo.attributes.position;
 for(let i=0;i<hp.count;i++){
 const y=hp.getY(i),x=hp.getX(i),z=hp.getZ(i);
 const jaw=y<-.18?1-.24*Math.min(1,(-y-.18)/.75):1;
 const brow=Math.exp(-Math.pow((y-.21)/.14,2))*Math.max(0,z)*.035;
 hp.setXYZ(i,x*jaw,y,z+brow);
 }
 headGeo.computeVertexNormals();
 const head=new T.Mesh(headGeo,skin);head.scale.set(.315,.405,.30);head.position.set(0,2.72,.025);head.castShadow=true;human.add(head);
 ell(human,skin,0,2.48,.105,.205,.15,.205);
 for(const sign of [-1,1])ell(human,skin,sign*.17,2.68,.195,.115,.12,.10);
 ell(human,skin,-.335,2.73,.015,.075,.12,.075);ell(human,skin,.335,2.73,.015,.075,.12,.075);
 const scalp=new T.Mesh(new T.SphereGeometry(1,64,32,0,Math.PI*2,0,Math.PI*.46),hair);scalp.position.set(0,2.75,.01);scalp.scale.set(.321,.402,.308);scalp.castShadow=true;human.add(scalp);
 const stubble=material(0x90735b);
 for(let i=0;i<90;i++){const a=i*2.39996;const yy=-.65+(i%9)*.045;const rr=Math.sqrt(1-yy*yy);const xx=Math.sin(a)*rr;if(Math.cos(a)<.36)continue;ell(human,stubble,xx*.272,2.72+yy*.39,.025+Math.cos(a)*rr*.298,.006,.009,.004);}
 for(const sign of [-1,1]){ell(human,material(0xe0d6c4),sign*.115,2.765,.292,.059,.024,.022);ell(human,hair,sign*.115,2.765,.312,.023,.022,.009);const brow=ell(human,hair,sign*.116,2.815,.29,.070,.014,.018);brow.rotation.z=sign*.11;}
 ell(human,skin,0,2.72,.305,.043,.11,.052);ell(human,skin,0,2.65,.348,.058,.037,.043);
 ell(human,material(0x9c624e),0,2.56,.282,.075,.014,.016);
 // Collar and shirt placket add readable clothing detail.
 for(const sign of [-1,1]){const collar=box(human,.20,.28,.035,material(0x525653),sign*.12,2.21,.237);collar.rotation.z=sign*.38;}
 box(human,.027,.95,.018,material(0x172c40),0,1.72,.29);
 for(let i=0;i<4;i++)ell(human,ivory,0,2.02-i*.19,.309,.018,.018,.009);
 // Original battle-royale-inspired outfit, without weapons or game assets.
 const cloth=material(0x34463f), strap=material(0x222d2b), metal=material(0x8b938c,.35);
 // Layered tactical vest, stitched pockets, belt, and shoulder webbing.
 const vest=material(0x303936), seam=material(0x58605a), buckle=material(0x858a81,.4);
 ell(human,vest,0,1.76,.13,.465,.53,.24);
 for(const side of [-1,1]){
 const panel=box(human,.29,.46,.10,vest,side*.245,1.69,.29);panel.rotation.y=side*.18;
 for(let row=0;row<4;row++)box(human,.25,.034,.025,seam,side*.245,1.53+row*.085,.35);
 box(human,.25,.20,.12,vest,side*.25,1.35,.31);
 box(human,.24,.035,.035,seam,side*.25,1.43,.38);
 }
 ell(human,strap,0,1.05,0,.405,.085,.27);
 box(human,.15,.11,.06,buckle,0,1.05,.28);
 const backpack=new T.Group();human.add(backpack);
 ell(backpack,cloth,.23,1.76,-.37,.44,.59,.30);
 ell(backpack,strap,.23,1.67,-.59,.36,.38,.17);
 box(backpack,.53,.045,.03,metal,.23,1.83,-.751);
 for(const side of [-1,1]){
 const x=side*.30;
 limb(human,strap,[x,2.23,-.25],[x,2.20,.29],.068,.068);
 limb(human,strap,[x,2.20,.29],[x*.88,1.43,.26],.068,.055);
 box(human,.14,.12,.05,metal,x,1.91,.34);
 box(human,.24,.29,.13,cloth,side*.36,.74,.04);
 }
 const flap=new T.Group();flap.position.set(.23,2.18,-.39);human.add(flap);
 const flapMesh=box(flap,.65,.08,.43,cloth,0,0,-.05);
 // Articulated right arm reaches toward the shoulder bag opening.
 const arm=new T.Group();human.add(arm);arm.position.set(.43,2.12,0);
 limb(arm,navy,[0,0,0],[.25,-.47,.03],.20,.14);
 ell(arm,navy,.25,-.47,.03,.14,.14,.14);
 const forearm=new T.Group();forearm.position.set(.25,-.47,.03);arm.add(forearm);
 limb(forearm,skin,[0,0,0],[-.03,-.43,.13],.105,.079);
 ell(forearm,skin,-.03,-.43,.13,.10,.16,.09);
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
 let yaw=-.32,pitch=0,drag=null,visible=true,raf=0,dirty=true,scroll=0,hover=false,tapped=false,last=0,reveal=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 stage.hidden=false;host.append(renderer.domElement);art.classList.add('scene-ready');
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.9?56:45;camera.updateProjectionMatrix();dirty=true;}
 new ResizeObserver(resize).observe(host);resize();
 function frame(ms){raf=requestAnimationFrame(frame);if(!visible||document.hidden)return;if(reduced.matches&&!dirty)return;const t=ms*.001;const motion=!reduced.matches;const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;
 human.rotation.y=yaw+(motion&&!drag?Math.sin(t*.55)*.08:0);human.rotation.x=pitch;
 group.position.y=motion?Math.sin(t*1.2)*.12:0;
 const goal=hover||tapped?1:0;reveal=motion?T.MathUtils.damp(reveal,goal,4,dt):goal;
 arm.rotation.z=-.55*reveal;arm.rotation.x=-.35*reveal;forearm.rotation.z=-2.05*reveal;forearm.rotation.x=-.65*reveal;flap.rotation.x=-1.1*reveal;
 human.updateMatrixWorld(true);
 const origin=group.worldToLocal(human.localToWorld(new T.Vector3(.23,2.20,-.43)));
 const hand=group.worldToLocal(forearm.localToWorld(new T.Vector3(-.03,-.43,.13)));
 books.forEach(({b,x,y,z,i},index)=>{const item=books[index];const p=motion?T.MathUtils.smoothstep(reveal,.12+i*.12,.54+i*.12):goal;item.p=p;b.visible=p>.015;const path=new T.CubicBezierCurve3(origin,origin.clone().add(new T.Vector3(.35,.65,0)),hand.clone().add(new T.Vector3(.2,.35,.35)),new T.Vector3(x,y,z));b.position.copy(path.getPoint(p));b.scale.setScalar(Math.max(.001,Math.min(1,p*3)));b.rotation.set(.06*Math.sin(t+i)*p,(i%2?-.25:.25)*p,(i%2?-.18:.18)*p);if(motion)b.position.y+=Math.sin(t*1.7+i)*.065*p;});
 camera.position.y=2.35+(motion?scroll*.35:0);camera.lookAt(0,1.55,0);renderer.render(scene,camera);dirty=false;}
 raf=requestAnimationFrame(frame);
 host.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;dirty=true;}});
 host.addEventListener('pointerleave',()=>{hover=false;dirty=true;});
 stage.querySelector('[data-books]').addEventListener('click',e=>{tapped=!tapped;e.currentTarget.setAttribute('aria-pressed',String(tapped));dirty=true;});
 host.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){tapped=!tapped;stage.querySelector('[data-books]').setAttribute('aria-pressed',String(tapped));dirty=true;return;}drag={x:e.clientX,y:e.clientY};host.setPointerCapture(e.pointerId);});
 host.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag.x)*.009;pitch=Math.max(-.55,Math.min(.55,pitch+(e.clientY-drag.y)*.006));drag={x:e.clientX,y:e.clientY};dirty=true;});
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>host.addEventListener(n,()=>{drag=null;}));
 stage.querySelectorAll('[data-orbit]').forEach(b=>b.addEventListener('click',()=>{yaw+=Number(b.dataset.orbit)*Math.PI/4;dirty=true;}));
 stage.querySelector('[data-reset]').addEventListener('click',()=>{yaw=-.32;pitch=0;tapped=false;stage.querySelector('[data-books]').setAttribute('aria-pressed','false');dirty=true;});
 window.addEventListener('scroll',()=>{scroll=Math.min(1,window.scrollY/innerHeight);dirty=true;},{passive:true});
 reduced.addEventListener('change',()=>{dirty=true;});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true;}).observe(host);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);stage.hidden=true;art.classList.remove('scene-ready');});
}
