// Jaffin Shaikh — site script. No dependencies (GSAP effects live in motion.js).
// 1) mobile menu  2) header hide-on-scroll  3) filters  4) chart views
// 5) workflow diagram  6) lightbox  7) footer year

(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1) Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    var setOpen = function (open) {
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('.txt').textContent = open ? 'Close' : 'Menu';
      nav.classList.toggle('open', open);
      document.body.classList.toggle('menu-open', open);
    };
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); btn.focus(); } });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    window.matchMedia('(min-width: 921px)').addEventListener('change', function (m) { if (m.matches) setOpen(false); });
  }

  // 2) Header: hide when scrolling down, show when scrolling up (or near the top, or when a link inside gets focus)
  var header = document.querySelector('.site-header');
  if (header) {
    var lastY = window.scrollY, ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY, d = y - lastY;
        if (y < 120 || d < -6) header.classList.remove('is-hidden');
        else if (d > 6) header.classList.add('is-hidden');
        lastY = y; ticking = false;
      });
    }, { passive: true });
    header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });
  }

  // 3) Filters: <div class="filters" data-filter-for="listId"> with buttons [data-filter]; items carry data-cat="a b"
  document.querySelectorAll('[data-filter-for]').forEach(function (group) {
    var list = document.getElementById(group.dataset.filterFor);
    if (!list) return;
    var items = list.querySelectorAll('[data-cat]');
    var count = group.querySelector('.filter-count');
    var noun = list.id === 'gallery' ? 'creatives' : 'projects';
    var apply = function (f) {
      var shown = [];
      items.forEach(function (it) {
        var on = f === 'all' || (' ' + it.dataset.cat + ' ').indexOf(' ' + f + ' ') > -1;
        it.hidden = !on; if (on) shown.push(it);
      });
      if (count) count.textContent = 'Showing ' + shown.length + ' of ' + items.length + ' ' + noun;
      if (window.gsap && !reduce) gsap.fromTo(shown, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35, stagger: .04, ease: 'power2.out', overwrite: true });
      else shown.forEach(function (it) { it.style.opacity = 1; });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    group.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]'); if (!b) return;
      group.querySelectorAll('button[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      apply(b.dataset.filter);
    });
    if (count) count.textContent = 'Showing ' + items.length + ' of ' + items.length + ' ' + noun;
  });

  // 4) Chart views (SEO band chart): Compare / 15 Aug / 15 Nov
  document.querySelectorAll('[data-view-for]').forEach(function (group) {
    var chart = document.getElementById(group.dataset.viewFor);
    group.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-view]'); if (!b || !chart) return;
      group.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      chart.classList.remove('view-aug', 'view-nov');
      if (b.dataset.view !== 'compare') chart.classList.add('view-' + b.dataset.view);
    });
  });

  // 5) Workflow diagram: select a step to highlight its connections and read what it does
  var flow = document.getElementById('flow');
  if (flow) {
    var detail = document.getElementById('flow-detail');
    var nodes = flow.querySelectorAll('.node');
    var edges = flow.querySelectorAll('.edge');
    var select = function (id, scroll) {
      flow.classList.add('has-active');
      nodes.forEach(function (n) { n.classList.remove('is-active', 'is-linked'); });
      edges.forEach(function (ed) {
        var linked = ed.dataset.from === id || ed.dataset.to === id;
        ed.classList.toggle('is-linked', linked);
        if (linked) {
          var other = document.getElementById('step-' + (ed.dataset.from === id ? ed.dataset.to : ed.dataset.from));
          if (other) other.classList.add('is-linked');
        }
      });
      var n = document.getElementById('step-' + id);
      n.classList.add('is-active');
      var i = Array.prototype.indexOf.call(nodes, n) + 1;
      detail.innerHTML = '';
      var l = document.createElement('span'); l.className = 'label'; l.textContent = 'Step ' + i + ' of ' + nodes.length;
      var h = document.createElement('h3'); h.textContent = n.dataset.title;
      var p = document.createElement('p'); p.textContent = n.dataset.desc;
      detail.append(l, h, p);
      if (scroll) {
        var box = flow.parentElement, r = n.getBoundingClientRect(), br = box.getBoundingClientRect();
        if (r.left < br.left || r.right > br.right) box.scrollBy({ left: r.left - br.left - (br.width - r.width) / 2, behavior: reduce ? 'auto' : 'smooth' });
      }
    };
    nodes.forEach(function (n) {
      n.addEventListener('click', function () { stop(); select(n.dataset.step, true); });
      n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stop(); select(n.dataset.step, true); } });
      n.addEventListener('focus', function () { if (!timer) select(n.dataset.step, true); });
    });
    // Play: walk through the steps in order
    var play = document.getElementById('flow-play'), seq = flow.dataset.play.split(' '), timer = null, k = 0;
    var label = function (t) { play.firstChild.nodeValue = t + ' '; play.querySelector('.arr').textContent = t === 'Stop' ? '■' : '▶'; };
    var stop = function () { if (timer) { clearInterval(timer); timer = null; label('Play the flow'); } };
    play.addEventListener('click', function () {
      if (timer) { stop(); return; }
      k = 0; label('Stop'); select(seq[k], true);
      timer = setInterval(function () { k++; if (k >= seq.length) { stop(); return; } select(seq[k], true); }, 1600);
    });
  }

  // 6) Lightbox: <button class="shot" data-full="image.webp" data-caption="...">
  var shots = document.querySelectorAll('button.shot[data-full]');
  if (shots.length && window.HTMLDialogElement) {
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Image viewer');
    dlg.innerHTML = '<button class="close" type="button">Close ✕</button><img alt=""><p></p>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector('img'), cap = dlg.querySelector('p');
    shots.forEach(function (s) {
      s.addEventListener('click', function () {
        var thumb = s.querySelector('img');
        img.src = s.dataset.full; img.alt = thumb ? thumb.alt : '';
        cap.textContent = s.dataset.caption || '';
        dlg.showModal();
      });
    });
    dlg.querySelector('.close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }


  // 8) Creative archive lightbox: media + details, previous/next, arrow keys (only visible items)
  var mItems = function () { return Array.prototype.slice.call(document.querySelectorAll('.m-item:not([hidden]) button')); };
  if (document.querySelector('.m-item button') && window.HTMLDialogElement) {
    var rlb = document.createElement('dialog');
    rlb.className = 'rlb';
    rlb.setAttribute('aria-label', 'Creative viewer');
    rlb.innerHTML = '<div class="stage"></div><div class="info"><span class="counter"></span><h2></h2><dl></dl>' +
      '<div class="nav-btns"><button type="button" data-d="-1">← Previous</button><button type="button" data-d="1">Next →</button></div></div>' +
      '<button class="x" type="button">Close ✕</button>';
    document.body.appendChild(rlb);
    var rStage = rlb.querySelector('.stage'), rCur = 0, rList = [], opener = null;
    var rShow = function (i) {
      rCur = (i + rList.length) % rList.length;
      var b = rList[rCur], d = b.dataset, src = b.querySelector('.m-media > *');
      rStage.innerHTML = '';
      var media;
      if (d.video) { media = document.createElement('video'); media.src = d.video; media.poster = d.full || ''; media.controls = true; media.playsInline = true; media.preload = 'metadata'; media.setAttribute('aria-label', d.title); }
      else if (d.full) { media = document.createElement('img'); media.src = d.full; media.alt = (src.querySelector && src.querySelector('img') ? src.querySelector('img').alt : src.getAttribute('alt')) || d.title; }
      else { media = src.cloneNode(true); media.style.transform = ''; }
      rStage.appendChild(media);
      rlb.querySelector('.counter').textContent = (rCur + 1) + ' / ' + rList.length;
      rlb.querySelector('h2').textContent = d.title;
      var dl = rlb.querySelector('dl'); dl.innerHTML = '';
      [['Platform', d.platform], ['Format', d.format], ['Objective', d.objective], ['My contribution', d.role], ['Review & approval', d.review], ['Made by', d.made]].forEach(function (r) {
        if (!r[1]) return;
        var dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = r[0]; dd.textContent = r[1]; dl.append(dt, dd);
      });
      if (window.gsap && !reduce) gsap.fromTo(media, { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .4, ease: 'power2.out' });
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest('.m-item button'); if (!b) return;
      opener = b; rList = mItems(); rShow(rList.indexOf(b)); rlb.showModal();
    });
    rlb.addEventListener('click', function (e) {
      var n = e.target.closest('[data-d]'); if (n) { rShow(rCur + (+n.dataset.d)); return; }
      if (e.target.closest('.x') || e.target === rlb) rlb.close();
    });
    rlb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') rShow(rCur + 1);
      if (e.key === 'ArrowLeft') rShow(rCur - 1);
    });
    rlb.addEventListener('close', function () { var v = rStage.querySelector('video'); if (v) v.pause(); if (opener) opener.focus(); });
  }

  // 7) Footer year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
