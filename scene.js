// Genuine 3D geometry; no raster illustration used when WebGL succeeds.
const stage=document.querySelector('.scene-stage');
const host=stage?.querySelector('.scene-canvas');
const art=stage?.closest('.hero-art');
if(host&&art) init().catch(error=>{console.warn('3D fallback:',error);stage.hidden=true;art.classList.remove('scene-ready')});
async function init(){
 const T=await import('three');
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,80);
 camera.position.set(0,2.35,7.6);camera.lookAt(0,1.55,0);
 const group=new T.Group();scene.add(group);

 const material=(color,roughness=.65)=>new T.MeshStandardMaterial({color,roughness});
 const navy=material(0x777b78), trousers=material(0x303435), skin=material(0xc79573), hair=material(0x40382d), shoe=material(0x172c40), ivory=material(0xf8f5ed);
 const box=(parent,w,h,d,mat,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const human=new T.Group();group.add(human);
 function ell(parent,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(new T.SphereGeometry(1,32,24),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function limb(parent,mat,a,b,r1,r2){const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);const m=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),24),mat);m.position.copy(v.add(w).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}

 // Professionally textured, skinned Microsoft Rocketbox avatar (MIT).
 // Pinned upstream revision; see THIRD_PARTY_NOTICES.md.
 const source='https://raw.githubusercontent.com/memoriesrohit/avatar-studio/2fd9ec82fbe1613d40ae38aadcca3f410725f740/models/daniel_formal.glb';
 const gltf=await new GLTFLoader().loadAsync(source);
 const avatar=gltf.scene;human.add(avatar);
 const outfitNames=new Set(['Outfit_formal','Skin_formal','Outfit_shirt','Skin_shirt','Outfit_tee','Skin_tee','Trousers','Shoes_formal','Outfit_original','Skin_original']);
 const hasFormal=!!avatar.getObjectByName('Outfit_formal');
 avatar.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}if(outfitNames.has(o.name))o.visible=hasFormal?['Outfit_formal','Skin_formal'].includes(o.name):['Outfit_original','Skin_original'].includes(o.name);});
 avatar.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(avatar),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 const scale=3.24/Math.max(.01,size.y);
 avatar.scale.setScalar(scale);avatar.position.set(-center.x*scale,-bounds.min.y*scale-.18,-center.z*scale);
 avatar.updateMatrixWorld(true);
 const mixer=new T.AnimationMixer(avatar);
 const idle=gltf.animations.find(a=>/^idle$/i.test(a.name))||gltf.animations.find(a=>/idle/i.test(a.name));
 if(idle)mixer.clipAction(idle).play();
 const bone=name=>{let found;avatar.traverse(o=>{if(o.isBone&&o.name.replace(/[^a-z]/gi,'').toLowerCase().endsWith(name.toLowerCase()))found=o;});return found;};
 const upper=bone('RightArm'),lower=bone('RightForeArm'),wrist=bone('RightHand');
 const bagMat=material(0x303b39),strap=material(0x222d2b);
 const backpack=new T.Group();human.add(backpack);
 ell(backpack,bagMat,.17,1.94,-.29,.38,.49,.23);
 ell(backpack,strap,.17,1.79,-.48,.30,.28,.12);
 for(const sign of [-1,1]){
 const x=sign*.25;limb(human,strap,[x,2.30,-.18],[x,2.26,.23],.048,.048);
 limb(human,strap,[x,2.26,.23],[x,1.65,.20],.048,.041);
 }
 const flap=new T.Group();flap.position.set(.17,2.36,-.32);backpack.add(flap);
 box(flap,.56,.065,.33,bagMat,0,0,-.04);
 const baseUpper=upper?.quaternion.clone(),baseLower=lower?.quaternion.clone();
 const aim=(joint,child,target,weight)=>{
 if(!joint||!child)return;
 joint.updateWorldMatrix(true,true);
 const p=joint.getWorldPosition(new T.Vector3()),v=child.getWorldPosition(new T.Vector3()).sub(p).normalize();
 const d=target.clone().sub(p).normalize();
 const delta=new T.Quaternion().setFromUnitVectors(v,d);
 const world=joint.getWorldQuaternion(new T.Quaternion());
 const desired=delta.multiply(world);
 const parentQ=joint.parent.getWorldQuaternion(new T.Quaternion()).invert();
 joint.quaternion.slerp(parentQ.multiply(desired),weight);
 joint.updateWorldMatrix(true,true);
 };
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
 if(upper&&baseUpper&&!idle)upper.quaternion.copy(baseUpper);
 if(lower&&baseLower&&!idle)lower.quaternion.copy(baseLower);
 mixer.update(motion?dt:0);
 flap.rotation.x=-1.1*reveal;
 human.updateWorldMatrix(true,true);
 const target=human.localToWorld(new T.Vector3(.39,2.38,-.27));
 aim(upper,lower,target,reveal*.8);aim(lower,wrist,target,reveal*.9);
 human.updateMatrixWorld(true);
 const origin=group.worldToLocal(human.localToWorld(new T.Vector3(.17,2.36,-.32)));
 const hand=group.worldToLocal(wrist?wrist.getWorldPosition(new T.Vector3()):human.localToWorld(new T.Vector3(.48,2.1,.22)));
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
