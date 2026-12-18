// Jaffin Shaikh — motion layer (GSAP + ScrollTrigger, self-hosted).
// Runs only when GSAP loaded and the visitor hasn't asked for reduced motion.
// Every element is fully visible without this file.

(function () {
  var root = document.documentElement;
  if (!window.gsap || !window.ScrollTrigger || !root.classList.contains('motion')) { root.classList.remove('motion'); return; }
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power2.out', duration: .7 });

  // 1) Scroll reveal: a short fade-up, once, in small staggered batches
  var sel = ['.sec-head', '.work-item', '.exp-row', '.skill-col', '.stat', '.steps li', '.card', '.fig',
    '.gallery .tile', '.contact-list li', '.deliverables li', '.chapter > .body > h2', '.compare-card'].join(',');
  gsap.set(sel, { y: 16 });
  ScrollTrigger.batch(sel, {
    start: 'top 92%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, stagger: .06, overwrite: true }); }
  });

  // 2) Count-up numbers: <b data-count="4167" data-prefix="~">
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = +el.dataset.count, pre = el.dataset.prefix || '', o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () {
      gsap.to(o, { v: end, duration: 1.2, ease: 'power3.out', onUpdate: function () { el.textContent = pre + Math.round(o.v).toLocaleString('en-US'); } });
    } });
  });

  // 3) Hero diagram: draw the path from input to outcome
  var path = document.querySelector('.art-path');
  if (path) {
    var len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', delay: .2 });
    gsap.from('.art-end', { scale: 0, transformOrigin: '50% 50%', duration: .5, delay: 1.5, ease: 'back.out(2)' });
  }

  // 4) SEO band chart: bars grow from the baseline
  document.querySelectorAll('.band-chart .bar').forEach(function (bar) {
    var base = +bar.dataset.base, h = +bar.getAttribute('height'), y = +bar.getAttribute('y');
    gsap.fromTo(bar, { attr: { y: base, height: 0 } }, { attr: { y: y, height: h }, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: bar.ownerSVGElement, start: 'top 80%', once: true } });
  });
  gsap.utils.toArray('.band-chart text.val').forEach(function (t) {
    gsap.from(t, { opacity: 0, duration: .4, delay: .7, scrollTrigger: { trigger: t.ownerSVGElement, start: 'top 80%', once: true } });
  });

  // 5) Before/after bars on the SEO comparison cards
  gsap.utils.toArray('.bar-pair .bar').forEach(function (b, i) {
    gsap.from(b, { scaleX: 0, duration: 1, delay: (i % 2) * .15, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 90%', once: true } });
  });

  // 6) Workflow diagram: edges draw in once when it scrolls into view
  var flow = document.getElementById('flow');
  if (flow) {
    var edges = flow.querySelectorAll('.edge');
    edges.forEach(function (e) { var l = e.getTotalLength(); gsap.set(e, { strokeDasharray: l, strokeDashoffset: l }); });
    ScrollTrigger.create({ trigger: flow, start: 'top 80%', once: true, onEnter: function () {
      gsap.to(edges, { strokeDashoffset: 0, duration: .6, stagger: .08, ease: 'none',
        onComplete: function () { edges.forEach(function (e) { e.style.strokeDasharray = e.classList.contains('back') ? '5 5' : ''; e.style.strokeDashoffset = ''; }); } });
      gsap.from(flow.querySelectorAll('.node'), { opacity: 0, duration: .5, stagger: .05, clearProps: 'opacity' });
    } });
  }


  // 7) Editorial depth: hero previews settle in, gentle drift; layered screenshots stack in
  gsap.to('.e-hero .preview', { opacity: 1, y: 0, duration: .9, stagger: .15, delay: .35, ease: 'power3.out', startAt: { y: 30 } });
  gsap.from('.e-hero .portrait', { clipPath: 'inset(100% 0 0 0)', duration: 1.1, ease: 'power3.inOut' });
  gsap.from('.e-hero .disc', { scale: 0, duration: .8, delay: .6, ease: 'back.out(1.6)' });
  gsap.utils.toArray('.e-hero .preview').forEach(function (el, i) {
    gsap.to(el, { yPercent: i ? -12 : -20, ease: 'none', scrollTrigger: { trigger: '.e-hero', start: 'top top', end: 'bottom top', scrub: true } });
  });
  var lift = '.windex li, .m-item, .e-seo .fig-n, .note-feature .media, .tl li';
  gsap.set(lift, { y: 26 });
  ScrollTrigger.batch(lift, { start: 'top 92%', once: true, onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: .7, stagger: .08, ease: 'power3.out' }); } });
  var mega = document.querySelector('.e-seo .mega');
  if (mega) {
    var mo = { v: +mega.dataset.from };
    ScrollTrigger.create({ trigger: mega, start: 'top 85%', once: true, onEnter: function () {
      gsap.to(mo, { v: +mega.dataset.to, duration: 1.6, ease: 'power3.out', onUpdate: function () { mega.textContent = Math.round(mo.v); } });
    } });
  }
  if (document.querySelector('.mini')) gsap.from('.mini .bars i', { scaleX: 0, duration: .9, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: '.mini', start: 'top 90%', once: true } });
  if (document.querySelector('.e-seo')) gsap.to('.e-seo .shot .frame', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.e-seo', start: 'top bottom', end: 'bottom top', scrub: true } });
  if (document.querySelector('.layers')) {
    var tl = gsap.timeline({ scrollTrigger: { trigger: '.layers', start: 'top 80%', once: true } });
    tl.fromTo('.layer', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: .8, stagger: .2, ease: 'power3.out' })
      .fromTo('.pinnote', { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .5, stagger: .15, ease: 'back.out(1.6)' }, '-=.3');
  }

  // Safety: if anything is still hidden after load (e.g. printed or jumped to via #anchor), reveal it
  window.addEventListener('beforeprint', function () { gsap.set(sel + ',' + lift + ',.layer,.pinnote,.e-hero .preview', { opacity: 1, y: 0 }); });
})();
