
(function(){
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Phase 4 — Lenis smooth scroll (CDN, guarded; vanilla fallback if absent) */
  var lenis = null;
  if (!reduced && typeof Lenis !== 'undefined') {
    try {
      lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      var lenisRaf = function(t){ lenis.raf(t); requestAnimationFrame(lenisRaf); };
      requestAnimationFrame(lenisRaf);
      /* nav anchor jumps go through Lenis too */
      document.querySelectorAll('a[href^="#"]').forEach(function(a){
        a.addEventListener('click', function(ev){
          var id = a.getAttribute('href');
          if (id.length > 1) {
            var target = document.querySelector(id);
            if (target) { ev.preventDefault(); lenis.scrollTo(target, {offset: -70}); }
          }
        });
      });
    } catch (e) { lenis = null; }
  }

  /* Phase 4 — hero intro with GSAP (guarded; if GSAP is absent everything stays visible).
     Only text elements are animated here — stats and portrait keep their .rv reveal. */
  if (!reduced && typeof gsap !== 'undefined') {
    try {
      var h1 = document.querySelector('.hero h1');
      if (h1) {
        /* split each h1 line into chars inside overflow-hidden masks */
        var lines = [];
        Array.prototype.slice.call(h1.childNodes).forEach(function(node){
          if (node.nodeType === 3) { lines.push(node.textContent); }
          else if (node.nodeType === 1 && node.tagName === 'BR') { lines.push('\n'); }
          else if (node.nodeType === 1) { lines.push(node); }
        });
        h1.innerHTML = '';
        lines.forEach(function(line){
          if (line === '\n') { h1.appendChild(document.createElement('br')); return; }
          var text = (typeof line === 'string') ? line : line.textContent;
          var grad = (typeof line !== 'string');
          for (var i = 0; i < text.length; i++) {
            var mask = document.createElement('span'); mask.className = 'hc';
            var ch = document.createElement('span'); ch.className = 'hci'; ch.textContent = text[i];
            if (grad) ch.style.color = 'var(--accent)';
            mask.appendChild(ch); h1.appendChild(mask);
          }
        });
        var badge = document.querySelector('.hero .badge');
        if (badge) badge.classList.add('gsap-intro');
        gsap.from('.hero h1 .hci', {yPercent: 115, duration: .8, ease: 'power4.out', stagger: .03, delay: .1});
        gsap.from(['.hero .badge', '.hero .role', '.hero .type-line', '.hero .term', '.hero .lead', '.hero .cta-row'],
          {y: 24, opacity: 0, duration: .7, ease: 'power3.out', stagger: .08, delay: .45});
        /* safety: never leave hero text hidden if anything stalls */
        setTimeout(function(){
          gsap.set('.hero h1 .hci, .hero .badge, .hero .role, .hero .type-line, .hero .term, .hero .lead, .hero .cta-row', {clearProps: 'all', opacity: 1});
          if (badge) badge.classList.remove('gsap-intro');
        }, 2500);
      }
    } catch (e) { /* intro is decoration — the hero stays fully visible without it */ }
  }

  /* Phase 4 — cursor dot + ring (desktop only; native cursor stays visible) */
  if (!reduced && window.matchMedia('(pointer: fine)').matches) {
    var cDot = document.getElementById('cursorDot'), cRing = document.getElementById('cursorRing');
    var cx = -100, cy = -100, rx = -100, ry = -100;
    document.addEventListener('mousemove', function(ev){
      cx = ev.clientX; cy = ev.clientY;
      cDot.style.left = cx + 'px'; cDot.style.top = cy + 'px';
    });
    (function ringTick(){
      rx += (cx - rx) * .16; ry += (cy - ry) * .16;
      cRing.style.left = rx + 'px'; cRing.style.top = ry + 'px';
      requestAnimationFrame(ringTick);
    })();
    document.addEventListener('mouseover', function(ev){
      if (ev.target && ev.target.closest) {
        cRing.classList.toggle('big', !!ev.target.closest('a, button, .pcard, .featured, .skill-card'));
      }
    });
  }

  /* scroll progress */
  var prog = document.getElementById('progress');
  window.addEventListener('scroll', function(){
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  }, {passive:true});

  /* Mobile nav — hamburger dropdown (≤760px). Desktop links stay visible. */
  var nav = document.getElementById('topNav');
  var menuBtn = document.getElementById('menuBtn');
  function closeMenu(){
    if (!nav || !menuBtn) return;
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
    menuBtn.textContent = '☰';
  }
  if (nav && menuBtn) {
    menuBtn.addEventListener('click', function(){
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menuBtn.textContent = open ? '✕' : '☰';
    });
    document.querySelectorAll('#navLinks a, .nav-in a.nav-cta').forEach(function(a){
      a.addEventListener('click', closeMenu);
    });
    window.addEventListener('resize', function(){
      if (window.innerWidth > 760) closeMenu();
    });
  }

  /* marquee: duplicate for seamless loop */
  var mq = document.getElementById('mqTrack');
  mq.innerHTML += mq.innerHTML;

  /* Phase 2 — project image scroll drift, inside each image's own wrapper only.
     One rAF-throttled pass; writes only the --py var (CSS owns the transform). */
  var projImgs = Array.prototype.slice.call(document.querySelectorAll('.pcard img, .featured img'));
  var driftQueued = false;
  function applyDrift(){
    driftQueued = false;
    if (reduced) return;
    var vh = window.innerHeight;
    projImgs.forEach(function(img){
      var r = img.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var center = r.top + r.height / 2;
      var p = (vh / 2 - center) / vh; /* -0.5..0.5 */
      img.style.setProperty('--py', (Math.max(-.5, Math.min(.5, p)) * -16) + 'px');
    });
  }
  function queueDrift(){ if (!driftQueued) { driftQueued = true; requestAnimationFrame(applyDrift); } }
  window.addEventListener('scroll', queueDrift, {passive:true});
  window.addEventListener('resize', queueDrift);
  queueDrift();

  /* Phase 2 — marquee speed follows scroll velocity, then eases back to 30s */
  var lastY = window.scrollY, lastT = Date.now(), mqTimer = null;
  window.addEventListener('scroll', function(){
    if (reduced) return;
    var now = Date.now(), dy = Math.abs(window.scrollY - lastY), dt = now - lastT;
    lastY = window.scrollY; lastT = now;
    if (dt > 0) {
      var v = dy / dt * 1000; /* px per second */
      var dur = Math.max(12, Math.min(30, 30 - v / 120));
      mq.style.animationDuration = dur + 's';
    }
    clearTimeout(mqTimer);
    mqTimer = setTimeout(function(){ mq.style.animationDuration = '30s'; }, 400);
  }, {passive:true});

  /* typewriter */
  var phrases = ['BLoC · Clean Architecture · Firebase','Gemini AI chat, shipped end to end','CI/CD with GitHub Actions & Fastlane','10+ apps built with Flutter & Dart'];
  var tEl = document.getElementById('typeText');
  if (reduced) { tEl.textContent = phrases[0]; }
  else {
    var pi = 0, ci = 0, del = false;
    (function tick(){
      var word = phrases[pi];
      tEl.textContent = word.slice(0, ci);
      if (!del) { ci++; if (ci > word.length) { del = true; return setTimeout(tick, 1600); } }
      else { ci--; if (ci === 0) { del = false; pi = (pi + 1) % phrases.length; } }
      setTimeout(tick, del ? 26 : 52);
    })();
  }

  /* Phase 2 — word-split section headings (JS splits, CSS animates) */
  document.querySelectorAll('.sec-head h2').forEach(function(h){
    var words = h.textContent.trim().split(/\s+/);
    h.innerHTML = words.map(function(w, i){
      return '<span class="w"><span class="wi" style="--i:' + i + '">' + w + '</span></span>';
    }).join(' ');
  });

  /* Phase 2 — stagger via --d for grid children that have no .d1/.d2/.d3 */
  document.querySelectorAll('.skill-grid, .proj-grid, .svc-grid, .facts').forEach(function(grid){
    Array.prototype.slice.call(grid.children).forEach(function(el, i){
      if (el.classList.contains('rv') && !el.classList.contains('d1') && !el.classList.contains('d2') && !el.classList.contains('d3')) {
        el.style.setProperty('--d', ((i % 3) * .09) + 's');
      }
    });
  });

  /* Journey — timeline stagger: each item reveals 0.12s after the previous one */
  document.querySelectorAll('.tl .tl-item').forEach(function(el, i){
    el.style.setProperty('--d', (i * .12) + 's');
  });

  /* Journey — scroll-linked line fill + traveling glow dot + active item.
     The accent line grows as you scroll through the timeline (not just on/off),
     the glow dot rides the fill frontier, and the item nearest the viewport
     center pulses. One rAF-throttled pass, same pattern as the image drift. */
  var tl = document.querySelector('.tl');
  var tlItems = tl ? Array.prototype.slice.call(tl.querySelectorAll('.tl-item')) : [];
  var tlQueued = false;
  function updateTl(){
    tlQueued = false;
    if (!tl) return;
    if (reduced) { tl.style.setProperty('--fill', '1'); tlItems.forEach(function(it){ it.classList.add('done'); }); return; }
    var vh = window.innerHeight;
    var r = tl.getBoundingClientRect();
    /* frontier: the point (60% down the viewport) the fill line has reached,
       measured in px from the top of the timeline */
    var frontier = vh * .6 - r.top;
    var p = Math.max(0, Math.min(1, frontier / r.height));
    tl.style.setProperty('--fill', p.toFixed(3));
    /* a dot fills solid the moment the frontier passes its centre;
       scrolling back up un-fills it again */
    tlItems.forEach(function(it){
      var ir = it.getBoundingClientRect();
      var dotCenter = (ir.top - r.top) + 5 + 8; /* ::before top:5px, 16px tall */
      it.classList.toggle('done', frontier >= dotCenter);
    });
    if (p > 0) {
      var best = null, bestDist = 1e9;
      tlItems.forEach(function(it){
        var ir = it.getBoundingClientRect();
        var d = Math.abs((ir.top + ir.height / 2) - vh * .45);
        if (d < bestDist) { bestDist = d; best = it; }
      });
      tlItems.forEach(function(it){ it.classList.toggle('active', it === best); });
    } else {
      tlItems.forEach(function(it){ it.classList.remove('active'); });
    }
  }
  function queueTl(){ if (!tlQueued) { tlQueued = true; requestAnimationFrame(updateTl); } }
  window.addEventListener('scroll', queueTl, {passive:true});
  window.addEventListener('resize', queueTl);
  queueTl();

  /* counters */
  function runCount(el){
    var to = parseInt(el.getAttribute('data-to'), 10);
    if (reduced) { el.textContent = to; return; }
    var start = null;
    function step(ts){
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1300, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* Phase 2 — ONE scroll observer: JS decides *when*, CSS decides *how*.
     One-shot: unobserve after firing, so reveals never replay or flicker. */
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('.count').forEach(runCount);
      if (e.target.classList.contains('count')) runCount(e.target);
      e.target.querySelectorAll('.bar-row .bar i').forEach(function(b){ if (b.getAttribute('data-w')) b.style.width = b.getAttribute('data-w') + '%'; });
      io.unobserve(e.target);
    });
  }, {threshold: .15, rootMargin: '0px 0px -10% 0px'});
  document.querySelectorAll('.rv, .stat').forEach(function(el){ io.observe(el); });
  document.querySelectorAll('.skill-card').forEach(function(el){ io.observe(el); });
  /* Safety net: nothing stays hidden if observation is missed (e.g. full-page capture).
     Bars are NOT filled here — they fill only when their card scrolls into view. */
  setTimeout(function(){
    document.querySelectorAll('.rv:not(.in)').forEach(function(el){
      /* never force the timeline in early — its dots/lines only appear
         when you actually scroll to them (see updateTl) */
      if (el.classList.contains('tl-item') || el.classList.contains('tl')) return;
      el.classList.add('in');
    });
  }, 2600);

  /* Phase 3 — ONE mouse system (desktop only, pointer: fine).
     One document mousemove listener + one lerped rAF loop drives everything:
     card tilt, image parallax + shine, portrait tilt, magnetic buttons.
     Values are smoothed (lerp 0.14) so motion feels weighted, not jumpy.
     Elements are cached once; rects are cached and cleared on scroll/resize. */
  if (!reduced && window.matchMedia('(pointer: fine)').matches) {
    var pointer = {x: -9999, y: -9999};
    var LERP = 0.14;
    function lerp(cur, target){ return cur + (target - cur) * LERP; }
    function nearZero(v){ return Math.abs(v) < 0.05; }
    function clamp(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); }

    var rectCache = new WeakMap();
    function rectOf(el){
      var r = rectCache.get(el);
      if (!r) { r = el.getBoundingClientRect(); rectCache.set(el, r); }
      return r;
    }
    function clearRects(){ rectCache = new WeakMap(); }
    window.addEventListener('scroll', clearRects, {passive:true});
    window.addEventListener('resize', clearRects);

    function inside(r, x, y){ return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }

    /* tilt cards: project 8°, skill 6° (bars stay readable) */
    var tilts = [];
    document.querySelectorAll('.pcard, .featured').forEach(function(el){
      tilts.push({el: el, max: 8, lift: -4, rx: 0, ry: 0, lz: 0});
    });
    document.querySelectorAll('.skill-card').forEach(function(el){
      tilts.push({el: el, max: 6, lift: -6, rx: 0, ry: 0, lz: 0});
    });

    /* image parallax + shine */
    var imgPar = [];
    document.querySelectorAll('.imgwrap').forEach(function(wrap){
      var img = wrap.querySelector('img'); if (!img) return;
      imgPar.push({wrap: wrap, img: img, tx: 0, ty: 0});
    });

    /* magnetic buttons: hero CTAs, View details, floating WhatsApp */
    var magnets = [];
    document.querySelectorAll('.btn, .abtn, .wa-float').forEach(function(el){
      magnets.push({el: el, x: 0, y: 0});
    });

    /* portrait */
    var portrait = document.querySelector('.portrait-card');
    var pFrame = portrait ? portrait.querySelector('.frame') : null;
    var pImg = portrait ? portrait.querySelector('img') : null;
    var pState = {rx: 0, ry: 0, tx: 0, ty: 0};

    var mouseRunning = false;
    document.addEventListener('mousemove', function(ev){
      pointer.x = ev.clientX; pointer.y = ev.clientY;
      if (!mouseRunning) { mouseRunning = true; requestAnimationFrame(mouseTick); }
    });
    document.addEventListener('mouseleave', function(){ pointer.x = -9999; pointer.y = -9999; });

    function mouseTick(){
      var busy = false;

      tilts.forEach(function(t){
        var r = rectOf(t.el);
        var tRx = 0, tRy = 0, tLz = 0;
        if (inside(r, pointer.x, pointer.y)) {
          var x = (pointer.x - r.left) / r.width - .5;
          var y = (pointer.y - r.top) / r.height - .5;
          tRy = x * t.max; tRx = -y * t.max; tLz = t.lift;
        }
        t.rx = lerp(t.rx, tRx); t.ry = lerp(t.ry, tRy); t.lz = lerp(t.lz, tLz);
        if (!nearZero(t.rx) || !nearZero(t.ry) || !nearZero(t.lz)) {
          busy = true;
          t.el.style.transform = 'perspective(900px) rotateY(' + t.ry.toFixed(2) + 'deg) rotateX(' + t.rx.toFixed(2) + 'deg) translateY(' + t.lz.toFixed(1) + 'px)';
        } else if (t.el.style.transform) { t.el.style.transform = ''; }
      });

      imgPar.forEach(function(p){
        var r = rectOf(p.wrap);
        var tTx = 0, tTy = 0;
        if (inside(r, pointer.x, pointer.y)) {
          var px = (pointer.x - r.left) / r.width;
          var py = (pointer.y - r.top) / r.height;
          p.wrap.style.setProperty('--mx', (px * 100) + '%');
          p.wrap.style.setProperty('--my', (py * 100) + '%');
          tTx = (px - .5) * -18; tTy = (py - .5) * -14;
        }
        p.tx = lerp(p.tx, tTx); p.ty = lerp(p.ty, tTy);
        if (!nearZero(p.tx) || !nearZero(p.ty)) {
          busy = true;
          p.img.style.setProperty('--tx', p.tx.toFixed(1) + 'px');
          p.img.style.setProperty('--ty', p.ty.toFixed(1) + 'px');
        } else {
          p.img.style.removeProperty('--tx'); p.img.style.removeProperty('--ty');
        }
      });

      if (portrait && pFrame) {
        var r = rectOf(portrait);
        var tRx = 0, tRy = 0, tTx = 0, tTy = 0;
        if (inside(r, pointer.x, pointer.y)) {
          var x = (pointer.x - r.left) / r.width - .5;
          var y = (pointer.y - r.top) / r.height - .5;
          tRy = x * 8; tRx = -y * 8; tTx = x * -12; tTy = y * -10;
        }
        pState.rx = lerp(pState.rx, tRx); pState.ry = lerp(pState.ry, tRy);
        pState.tx = lerp(pState.tx, tTx); pState.ty = lerp(pState.ty, tTy);
        if (!nearZero(pState.rx) || !nearZero(pState.ry) || !nearZero(pState.tx) || !nearZero(pState.ty)) {
          busy = true;
          pFrame.style.transform = 'rotate(2deg) perspective(800px) rotateY(' + pState.ry.toFixed(2) + 'deg) rotateX(' + pState.rx.toFixed(2) + 'deg)';
          if (pImg) {
            pImg.style.setProperty('--tx', pState.tx.toFixed(1) + 'px');
            pImg.style.setProperty('--ty', pState.ty.toFixed(1) + 'px');
          }
        } else {
          pFrame.style.transform = '';
          if (pImg) { pImg.style.removeProperty('--tx'); pImg.style.removeProperty('--ty'); }
        }
      }

      magnets.forEach(function(m){
        var r = rectOf(m.el);
        var tX = 0, tY = 0;
        /* magnetic only when the pointer is near the button (within 90px) */
        if (pointer.x >= r.left - 90 && pointer.x <= r.right + 90 && pointer.y >= r.top - 90 && pointer.y <= r.bottom + 90) {
          var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          tX = clamp((pointer.x - cx) * .3, -8, 8);
          tY = clamp((pointer.y - cy) * .3, -8, 8);
        }
        m.x = lerp(m.x, tX); m.y = lerp(m.y, tY);
        if (!nearZero(m.x) || !nearZero(m.y)) {
          busy = true;
          m.el.style.transform = 'translate(' + m.x.toFixed(1) + 'px,' + m.y.toFixed(1) + 'px)';
        } else if (m.el.style.transform) { m.el.style.transform = ''; }
      });

      if (busy) { requestAnimationFrame(mouseTick); }
      else { mouseRunning = false; }
    }
  }

  /* filters */
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-tags]'));
  var noRes = document.getElementById('noResults');
  document.querySelectorAll('.fbtn').forEach(function(btn){
    btn.addEventListener('click', function(){
      document.querySelectorAll('.fbtn').forEach(function(b){ b.classList.remove('on'); });
      btn.classList.add('on');
      var f = btn.getAttribute('data-f'), visible = 0;
      cards.forEach(function(c){
        var show = f === 'all' || c.getAttribute('data-tags').split(' ').indexOf(f) !== -1;
        c.classList.toggle('hidden-card', !show);
        if (show) {
          visible++;
          /* Phase 4: re-pop visible cards on every filter change */
          c.classList.remove('card-pop'); void c.offsetWidth; c.classList.add('card-pop');
        }
      });
      noRes.style.display = visible ? 'none' : 'block';
    });
  });

  /* project modal */
  var DATA = {
    fantaxi: {title:'FantaXI — Fantasy Football', when:'OCT 2026 – NOV 2026', img:'FantaXI.png', alt:'FantaXI fantasy football app screens',
      problem:'FPL managers juggle gameweeks, squad value, league rivals and player form across slow, cluttered web pages — especially on mobile.',
      approach:'A dedicated Flutter dashboard on top of the official FPL API: BLoC/Cubit per feature, Dio with typed models, and Clean Architecture so new insights can be added without touching the data layer.',
      list:['Live gameweek status and fixtures','Squad picks with player stats and season history','League standings and rival comparison','Match insights powered by FPL data','CI/CD pipeline for repeatable builds'],
      tags:['Flutter','BLoC / Cubit','Dio','Clean Architecture','FPL API','CI/CD']},
    satori: {title:'Satori — AI Chat App', when:'JUN 2026 – JUL 2026', img:'satori.png', alt:'Satori AI chat app mockup',
      problem:'Chat with an AI assistant should feel instant and personal — and conversations should survive sign-outs and device changes.',
      approach:'Gemini API for generative replies, streamed into a BLoC-driven chat UI, with Firebase Auth for accounts and Cloud Firestore syncing every conversation.',
      list:['Google Gemini generative AI responses','Firebase Auth sign-in flows','Firestore-backed chat history','BLoC state for streaming messages'],
      tags:['Flutter','BLoC','Firebase','Gemini API','Firestore']},
    fruits: {title:'Fruits Hub — E-Commerce', when:'JAN 2026 – MAR 2026', img:'fruits.png', alt:'Fruits Hub e-commerce app mockup',
      problem:'A grocery store needs the full loop — browse, cart, pay, and stock that stays accurate for every shopper in real time.',
      approach:'End-to-end shopping flow in Flutter: Firestore as the live inventory source of truth, BLoC for cart and checkout state, and PayPal for payments.',
      list:['Product catalog with live Firestore inventory','Cart and checkout flow','PayPal payment integration','Firebase backend (Auth + Firestore)'],
      tags:['Flutter','BLoC','Firebase','PayPal','Firestore']},
    movies: {title:'Movies App', when:'MAR 2026 – APR 2026', img:'movie.png', alt:'Movies app mockup',
      problem:'Movie apps are a perfect stress test for architecture: lots of API data, details screens, and state that must stay predictable.',
      approach:'Built deliberately as a Clean Architecture reference: domain / data / presentation layers, BLoC for state, GetIt for dependency injection and Dio for networking.',
      list:['Clean Architecture layering, end to end','BLoC state management','GetIt dependency injection','Dio API layer with error handling'],
      tags:['Flutter','BLoC','Dio','Clean Architecture','GetIt']},
    hungry: {title:'Hungry App — Food Ordering', when:'RECENT', img:'hungry.png', alt:'Hungry food ordering app mockup',
      problem:'Food ordering lives or dies on speed: menus, carts and orders have to feel instant and never lose state.',
      approach:'Clean architecture concepts applied to a real ordering flow, with live API integration through Dio for menus and orders.',
      list:['Menu browsing from a real API','Cart and ordering flow','Dio networking with structured errors','Clean architecture structure'],
      tags:['Flutter','Dio','Clean Architecture','REST APIs']}
  };
  var modal = document.getElementById('projModal');
  document.querySelectorAll('[data-open]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var d = DATA[btn.getAttribute('data-open')]; if (!d) return;
      document.getElementById('mTitle').textContent = d.title;
      document.getElementById('mWhen').textContent = d.when;
      var img = document.getElementById('mImg'); img.src = d.img; img.alt = d.alt;
      document.getElementById('mProblem').textContent = d.problem;
      document.getElementById('mApproach').textContent = d.approach;
      document.getElementById('mList').innerHTML = d.list.map(function(x){ return '<li>' + x + '</li>'; }).join('');
      document.getElementById('mTags').innerHTML = d.tags.map(function(x){ return '<span>' + x + '</span>'; }).join('');
      if (typeof modal.showModal === 'function') modal.showModal();
    });
  });
  document.getElementById('mClose').addEventListener('click', function(){ modal.close(); });
  modal.addEventListener('click', function(ev){ if (ev.target === modal) modal.close(); });
})();
