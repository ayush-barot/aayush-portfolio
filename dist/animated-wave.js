let THREE;
const lite=matchMedia('(max-width:720px), (pointer:coarse)').matches || navigator.hardwareConcurrency<=4 || (navigator.deviceMemory||8)<=4;
const vector=(x=0,y=0)=>({x,y,set(x,y){this.x=x;this.y=y},lerp(v,t){this.x+=(v.x-this.x)*t;this.y+=(v.y-this.y)*t},length(){return Math.hypot(this.x,this.y)}});
/** Reusable GPU-driven, organic point-mesh background. Mount on a canvas with a parent that defines its dimensions. */
export class AnimatedWaveBackground {
  constructor(canvas,{colorLow='#9b3d21',colorHigh='#ffd5a0'}={}){
    this.canvas=canvas;this.host=canvas.parentElement;this.colorLow=colorLow;this.colorHigh=colorHigh;this.reduced=matchMedia('(prefers-reduced-motion: reduce)');this.mobile=matchMedia('(max-width:720px)').matches;this.quality=this.mobile||navigator.hardwareConcurrency<=4?0:2;this.pointer=THREE?new THREE.Vector2():vector();this.target=THREE?new THREE.Vector2():vector();this.visible=true;this.elapsed=0;this.last=0;this.frames=[];this.lastQuality=0;this.boundFrame=this.frame.bind(this);this.onMove=this.onMove.bind(this);this.onLeave=()=>this.target.set(0,0);this.onResize=this.resize.bind(this);this.motion=()=>{this.last=0;if(this.reduced.matches){cancelAnimationFrame(this.raf);this.raf=0;this.elapsed=0;this.render(0)}else this.start()};
    try{if(!THREE)throw Error('Lightweight renderer');this.initGL()}catch(e){this.initFallback()}
    this.resizeObserver=new ResizeObserver(this.onResize);this.resizeObserver.observe(this.host);this.observer=new IntersectionObserver(entries=>{this.visible=!!entries[0].isIntersecting;if(this.visible)this.start();else{cancelAnimationFrame(this.raf);this.raf=0;this.last=0}},{threshold:.02});this.observer.observe(this.host);
    this.host.addEventListener('pointermove',this.onMove,{passive:true});this.host.addEventListener('pointerleave',this.onLeave);this.reduced.addEventListener('change',this.motion);this.resize();this.start();
  }
  initGL(){
    this.renderer=new THREE.WebGLRenderer({canvas:this.canvas,alpha:true,antialias:false,powerPreference:'high-performance',premultipliedAlpha:false});this.renderer.setClearColor(0x000000,0);this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(46,1,.1,120);this.camera.position.set(0,8.7,17.5);this.camera.lookAt(0,-.35,-2.4);
    this.uniforms={uTime:{value:0},uPointer:{value:this.pointer},uLow:{value:new THREE.Color(this.colorLow)},uHigh:{value:new THREE.Color(this.colorHigh)},uSize:{value:4.2},uDpr:{value:1}};
    this.material=new THREE.ShaderMaterial({uniforms:this.uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`
      uniform float uTime;uniform vec2 uPointer;uniform float uSize;uniform float uDpr;
      attribute vec2 aUV; varying float vGlow; varying float vAlpha;
      void main(){vec3 p=position; float x=p.x,z=p.z,t=uTime; 
        float h=1.38*sin(x*.38+z*.19+t*.34)+.98*cos(z*.41-x*.18-t*.28)+.54*sin(x*.63+z*.35+t*.22)+.23*cos(z*.80-x*.37+t*.19);
        vec2 cursor=vec2(uPointer.x*11.0,-uPointer.y*8.0); float d=length(vec2(x,z*.65)-cursor);h+=.65*exp(-d*d*.047)*length(uPointer);
        p.y=h+0.22*sin(t*.38);p.x+=uPointer.x*.26;p.z+=uPointer.y*.24;
        vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;
        float fade=smoothstep(0.,.22,aUV.x)*smoothstep(0.,.22,1.-aUV.x)*smoothstep(0.,.18,aUV.y)*smoothstep(0.,.16,1.-aUV.y);
        float peak=smoothstep(-1.4,2.25,h);float atmosphere=1.-smoothstep(18.,49.,-mv.z);
        vGlow=.20+.80*pow(peak,1.7);vAlpha=fade*(.34+.66*atmosphere)*(.20+.80*peak);
        gl_PointSize=clamp(uSize*uDpr*15./(-mv.z),1.0*uDpr,4.5*uDpr);
      }`,fragmentShader:`uniform vec3 uLow;uniform vec3 uHigh;varying float vGlow;varying float vAlpha;
      void main(){float d=length(gl_PointCoord-.5)*2.;float core=1.-smoothstep(.12,.72,d);float halo=exp(-d*d*4.0)*.42;vec3 c=mix(uLow,uHigh,vGlow);float a=(core*.9+halo)*vAlpha*(1.-smoothstep(.85,1.,d));gl_FragColor=vec4(c,a);}`});
    this.build();this.webgl=true;this.canvas.dataset.renderer='webgl';
  }
  build(){const levels=[[94,72],[146,106],[208,152]], [nx,nz]=levels[this.quality];const xyz=new Float32Array(nx*nz*3),uv=new Float32Array(nx*nz*2);let i=0,j=0;for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){let u=x/(nx-1),v=z/(nz-1);xyz[i++]=(u-.5)*48;xyz[i++]=0;xyz[i++]=(v-.5)*41-4.2;uv[j++]=u;uv[j++]=v;}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(xyz,3));geometry.setAttribute('aUV',new THREE.BufferAttribute(uv,2));if(this.points){this.scene.remove(this.points);this.points.geometry.dispose()}this.points=new THREE.Points(geometry,this.material);this.points.frustumCulled=false;this.scene.add(this.points);this.canvas.dataset.particles=String(nx*nz)
  }
  initFallback(){const next=document.createElement('canvas');next.id=this.canvas.id;next.className=this.canvas.className;next.setAttribute('aria-hidden','true');this.canvas.replaceWith(next);this.canvas=next;this.ctx=next.getContext('2d');this.webgl=false;this.canvas.dataset.renderer='canvas-fallback';this.canvas.dataset.particles=lite?'1700':'4500'}
  resize(){const r=this.host.getBoundingClientRect();this.w=Math.max(1,r.width);this.h=Math.max(1,r.height);this.dpr=Math.min(devicePixelRatio||1,this.quality===2?1.65:1.2);if(this.webgl){this.renderer.setPixelRatio(this.dpr);this.renderer.setSize(this.w,this.h,false);this.camera.aspect=this.w/this.h;this.camera.position.set(0,this.mobile?11:8.7,this.mobile?22:17.5);this.camera.lookAt(0,-.35,-2.4);this.camera.updateProjectionMatrix();this.uniforms.uDpr.value=this.dpr}else if(this.ctx){let scale=lite?Math.min(1,540/this.w,650/this.h):Math.min(1.2,1100/this.w,900/this.h);this.canvas.width=Math.floor(this.w*scale);this.canvas.height=Math.floor(this.h*scale);this.ctx.setTransform(scale,0,0,scale,0,0)}this.render(this.reduced.matches?0:this.elapsed)}
  onMove(e){if(this.reduced.matches)return;let r=this.host.getBoundingClientRect();this.target.set((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)}
  start(){if(this.raf||!this.visible||this.reduced.matches){if(this.reduced.matches)this.render(0);return}this.last=0;this.raf=requestAnimationFrame(this.boundFrame)}
  frame(now){this.raf=0;if(!this.visible||this.reduced.matches)return;if(!this.webgl&&this.last&&now-this.last<(lite?40:28)){this.raf=requestAnimationFrame(this.boundFrame);return}let dt=this.last?Math.min(80,now-this.last):16.7;this.last=now;this.elapsed+=dt/1000;this.pointer.lerp(this.target,.045);this.render(this.elapsed);if(this.webgl&&this.quality>0){this.frames.push(dt);if(this.frames.length>90){let avg=this.frames.reduce((a,b)=>a+b,0)/this.frames.length;this.frames=[];if(avg>34&&now-this.lastQuality>4500){this.quality--;this.lastQuality=now;this.build();this.resize()}}}this.raf=requestAnimationFrame(this.boundFrame)}
  render(t){if(this.webgl){this.uniforms.uTime.value=t;this.uniforms.uPointer.value=this.pointer;this.camera.position.x=this.pointer.x*.42;this.camera.position.y=(this.mobile?11:8.7)+this.pointer.y*.25;this.camera.lookAt(0,-.35,-2.4);this.renderer.render(this.scene,this.camera)}else this.renderFallback(t)}
  renderFallback(t){
    const c=this.ctx,W=this.w,H=this.h;if(!c||!W||!H)return;c.clearRect(0,0,W,H);
    const nx=lite?50:75,nz=lite?34:60,groups=Array.from({length:8},()=>new Path2D());
    const palettes=['rgba(132,52,25,.19)','rgba(168,64,31,.28)','rgba(203,79,34,.38)','rgba(239,100,43,.49)','rgba(255,124,55,.58)','rgba(255,165,91,.68)','rgba(255,198,128,.78)','rgba(255,224,166,.86)'];
    for(let j=0;j<nz;j++){const v=j/(nz-1),persp=.64+v*1.12;const z=(v-.5)*37-3;for(let i=0;i<nx;i++){const u=i/(nx-1),x=(u-.5)*45;const dx=x-this.pointer.x*12,dz=z*.65+this.pointer.y*8;const h=1.50*Math.sin(x*.34+z*.23+t*.34)+.98*Math.cos(z*.39-x*.18-t*.28)+.52*Math.sin(x*.58+z*.36+t*.21)+.40*Math.exp(-(dx*dx+dz*dz)*.047)*this.pointer.length();
      const X=W*.52+(u-.5)*W*1.37*persp+this.pointer.x*W*.017, Y=H*(.16+.82*v)-h*H*.055*persp+this.pointer.y*H*.012;
      const edge=Math.min(1,u*5.3,(1-u)*5.3,v*5.9,(1-v)*6.3),peak=Math.max(0,Math.min(1,(h+2.85)/5.7));const level=Math.max(0,Math.min(7,Math.round(7*(edge*(.23+.77*peak))*(.7+.3*v))));if(edge<.035)continue;const r=(.48+.71*v)*(.78+.27*peak);groups[level].moveTo(X+r,Y);groups[level].arc(X,Y,r,0,Math.PI*2);
    }}
    c.save();c.globalCompositeOperation='lighter';for(let i=0;i<groups.length;i++){c.fillStyle=palettes[i];c.shadowBlur=0;c.fill(groups[i])}c.restore();
  }
  destroy(){cancelAnimationFrame(this.raf);this.resizeObserver.disconnect();this.observer.disconnect();this.host.removeEventListener('pointermove',this.onMove);this.host.removeEventListener('pointerleave',this.onLeave);this.reduced.removeEventListener('change',this.motion);if(this.webgl){this.points.geometry.dispose();this.material.dispose();this.renderer.dispose()}}
}
const canvas=document.querySelector('#terrain');if(canvas){if(!lite&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.WebGL2RenderingContext){try{THREE=await import('./vendor/three.module.js')}catch{}}window.portfolioWave=new AnimatedWaveBackground(canvas);document.addEventListener('visibilitychange',()=>{const w=window.portfolioWave;if(document.hidden){cancelAnimationFrame(w.raf);w.raf=0;w.last=0}else if(w.visible)w.start()})}
