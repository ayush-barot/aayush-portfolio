"use strict";const menu=document.querySelector("#menu"),links=document.querySelector("#links"),mq=window.matchMedia("(max-width:600px)");function sync(){menu.hidden=!mq.matches;links.hidden=mq.matches;menu.setAttribute("aria-expanded",String(!mq.matches))}if(menu&&links){sync();mq.addEventListener("change",sync);menu.addEventListener("click",()=>{links.hidden=!links.hidden;menu.setAttribute("aria-expanded",String(!links.hidden))});links.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{if(mq.matches){links.hidden=true;menu.setAttribute("aria-expanded","false")}}))}document.querySelectorAll(".gallery").forEach(gallery=>{const photo=gallery.querySelector("img");if(!photo)return;const buttons=gallery.querySelectorAll("[data-image]");buttons.forEach(b=>b.addEventListener("click",()=>{photo.src=b.dataset.image;photo.alt=b.dataset.alt;buttons.forEach(x=>x.setAttribute("aria-pressed",String(x===b)))}))});

/* Progressive motion: no dependencies, no changes to navigation or content. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const targets = [...document.querySelectorAll('.hero-art,.project,.skill,.cert,.contact')];
  const buttons = [...document.querySelectorAll('.btn,.nav-cta')];
  const reset = el => ['--rx','--ry','--px','--py','--mx','--my'].forEach(key => el.style.removeProperty(key));
  const bindPointer = (el, magnetic = false) => {
    let frame = 0;
    el.addEventListener('pointermove', e => {
      if (reduced.matches || !fine.matches || e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const x = Math.max(-1,Math.min(1,(e.clientX-rect.left)/rect.width*2-1));
      const y = Math.max(-1,Math.min(1,(e.clientY-rect.top)/rect.height*2-1));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (reduced.matches || !fine.matches) return;
        if (magnetic) {
          el.style.setProperty('--mx', x*4+'px');
          el.style.setProperty('--my', y*4+'px');
        } else {
          const hero = el.classList.contains('hero-art');
          el.style.setProperty('--rx', -y*(hero?7:2.5)+'deg');
          el.style.setProperty('--ry', x*(hero?9:3.5)+'deg');
          if(hero){el.style.setProperty('--px',x*9+'px');el.style.setProperty('--py',y*7+'px');}
        }
      });
    }, {passive:true});
    const clear = () => {cancelAnimationFrame(frame);reset(el);};
    el.addEventListener('pointerleave',clear);
    el.addEventListener('pointercancel',clear);
    el.addEventListener('focusin',clear);
    reduced.addEventListener('change',clear);
    fine.addEventListener('change',clear);
  };
  targets.forEach(el => bindPointer(el));
  buttons.forEach(el => bindPointer(el,true));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (!reduced.matches) entry.target.classList.add('motion-reveal');
      observer.unobserve(entry.target);
    }), {threshold:0.12});
    document.querySelectorAll('.section > h2,.section > .eyebrow,.project,.skill,.cert,.metrics,.contact').forEach(el => observer.observe(el));
    const hero = document.querySelector('.hero-art');
    if(hero) new IntersectionObserver(([entry]) => {
      hero.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
    }).observe(hero);
  }
  document.querySelectorAll('.gallery').forEach(gallery => {
    const photo=gallery.querySelector('img');
    if(!photo) return;
    gallery.addEventListener('click',event=>{
      if(reduced.matches || !event.target.closest('[data-image]')) return;
      photo.classList.remove('gallery-motion');
      requestAnimationFrame(()=>requestAnimationFrame(()=>photo.classList.add('gallery-motion')));
    });
  });
})();
