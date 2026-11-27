/* ============================================================
   WEDDING BY LAMHE  ·  CINEMATIC ENGINE  v3.0
   Spain Collection + Austo Entertainment Level Interactivity
   GSAP 3.12.5 + ScrollTrigger + Lenis Smooth Scroll
   ============================================================ */
'use strict';
(function () {

  /* ─────────────────────────────────────────────────
     GLOBALS
  ───────────────────────────────────────────────── */
  let lenis;
  const WA_NUMBER = '919829000000'; // ← Replace with actual number

  /* ─────────────────────────────────────────────────
     1. LENIS SMOOTH SCROLL
  ───────────────────────────────────────────────── */
  function initLenis() {
    lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      smoothTouch: false,
      direction: 'vertical',
      gestureDirection: 'vertical',
      infinite: false,
    });

    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);

    // Scroll progress ribbon
    lenis.on('scroll', ({ progress }) => {
      const bar = document.getElementById('readProgress');
      if (bar) bar.style.width = (progress * 100) + '%';
    });
  }

  /* ─────────────────────────────────────────────────
     2. CINEMA PRELOADER — Title Card with Progress Bar
  ───────────────────────────────────────────────── */
  function initPreloader() {
    const preloader  = document.getElementById('preloader');
    if (!preloader) return;

    const wordSpan   = preloader.querySelector('.preloader-word span');
    const subEl      = preloader.querySelector('.preloader-sub');
    const line       = preloader.querySelector('.preloader-line');
    const countEl    = preloader.querySelector('.preloader-count');
    const barEl      = preloader.querySelector('.preloader-bar');
    let prog = 0;

    // Realistic progress simulation
    const counter = setInterval(() => {
      const inc = prog < 60
        ? Math.floor(Math.random() * 10) + 3
        : Math.floor(Math.random() * 4) + 1;
      prog = Math.min(99, prog + inc);
      if (countEl) countEl.textContent = prog + '%';
      if (barEl)   barEl.style.width   = prog + '%';
    }, 50);

    const tl = gsap.timeline({
      onComplete: () => {
        clearInterval(counter);
        if (countEl) countEl.textContent = '100%';
        if (barEl)   barEl.style.width   = '100%';

        gsap.to(preloader, {
          yPercent: -100, duration: 1.1, ease: 'expo.inOut', delay: .3,
          onComplete: () => { preloader.style.display = 'none'; },
        });
      },
    });

    tl.to(wordSpan, { y: 0, duration: 1.1, ease: 'expo.out', delay: .3 })
      .to(subEl,   { y: 0, opacity: 1, duration: .8, ease: 'expo.out' }, '-=.5')
      .to(line,    { width: '100px', duration: .9, ease: 'power2.out' }, '-=.5')
      .to({},      { duration: 1 }); // hold visible
  }

  /* ─────────────────────────────────────────────────
     3. CUSTOM CURSOR
  ───────────────────────────────────────────────── */
  function initCursor() {
    if (window.matchMedia('(pointer:coarse)').matches) return;

    const dot  = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    if (!dot || !ring) return;

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      gsap.set(dot, { x: mx, y: my });
    }, { passive: true });

    function tickRing() {
      rx += (mx - rx) * .10;
      ry += (my - ry) * .10;
      gsap.set(ring, { x: rx, y: ry });
      requestAnimationFrame(tickRing);
    }
    requestAnimationFrame(tickRing);

    // Hover states
    document.querySelectorAll(
      'a, button, .palace-card, .j-card, .t-card, .sg-card, .atm-tab, .f-tab, .svc-card, input, select, textarea'
    ).forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });

    // Large ring on nav links
    document.querySelectorAll('.ov-nav-link').forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-link'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-link'));
    });

    // Hide on leave
    document.addEventListener('mouseleave', () => gsap.to([dot, ring], { opacity: 0, duration: .3 }));
    document.addEventListener('mouseenter', () => gsap.to([dot, ring], { opacity: 1, duration: .3 }));
  }

  /* ─────────────────────────────────────────────────
     4. HEADER SCROLL STATE
  ───────────────────────────────────────────────── */
  function initHeader() {
    const hdr = document.getElementById('siteHeader');
    if (!hdr) return;
    ScrollTrigger.create({
      start: 'top -50px',
      onUpdate: (self) => hdr.classList.toggle('scrolled', self.scroll() > 50),
    });
  }

  /* ─────────────────────────────────────────────────
     5. FLOATING NAV PILL + FULLSCREEN OVERLAY
  ───────────────────────────────────────────────── */
  function initNavOverlay() {
    const pill    = document.getElementById('navPill');
    const overlay = document.getElementById('navOverlay');
    const pillTxt = document.getElementById('pillTxt');
    const links   = overlay ? overlay.querySelectorAll('.ov-nav-link') : [];
    if (!pill || !overlay) return;

    let open = false;

    const openTl = gsap.timeline({ paused: true })
      .to(overlay, {
        clipPath: 'ellipse(140% 140% at 50% 100%)',
        duration: .9, ease: 'expo.inOut',
      })
      .to(links, {
        opacity: 1, y: 0, stagger: .07, duration: .6, ease: 'power3.out',
      }, '-=.4')
      .from('.ov-feature__img', {
        scale: 1.1, opacity: 0, duration: .7, ease: 'expo.out',
      }, '-=.4')
      .from('.ov-concierge > *', {
        y: 24, opacity: 0, stagger: .08, duration: .5, ease: 'power2.out',
      }, '-=.4');

    function toggleMenu() {
      open = !open;
      pill.classList.toggle('open', open);
      overlay.classList.toggle('open', open);
      if (pillTxt) pillTxt.textContent = open ? 'Close' : 'Menu';
      document.body.style.overflow = open ? 'hidden' : '';
      if (lenis) open ? lenis.stop() : lenis.start();

      if (open) { openTl.restart(); }
      else {
        gsap.to(links, { opacity: 0, y: 28, stagger: .04, duration: .3, ease: 'power2.in' });
        gsap.to(overlay, {
          clipPath: 'ellipse(0% 0% at 50% 100%)',
          duration: .7, ease: 'expo.inOut', delay: .18,
          onComplete: () => { overlay.classList.remove('open'); openTl.pause(0); },
        });
      }
    }

    pill.addEventListener('click', toggleMenu);
    overlay.querySelectorAll('.ov-nav-link, .btn-wa').forEach((el) => {
      el.addEventListener('click', () => { if (open) toggleMenu(); });
    });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) toggleMenu(); });
  }

  /* ─────────────────────────────────────────────────
     6. CINEMATIC HERO — Multi-layer entrance + parallax
  ───────────────────────────────────────────────── */
  function initHero() {
    const eyebrow = document.querySelector('.hero-eyebrow');
    const lines   = document.querySelectorAll('.hero-line');
    const sub     = document.querySelector('.hero-sub');
    const acts    = document.querySelector('.hero-actions');
    const scroll  = document.querySelector('.hero-scroll');
    const stamp   = document.querySelector('.hero-stamp');
    const bgImg   = document.querySelector('.hero-bg img');

    // Cinematic entrance after preloader
    const tl = gsap.timeline({ delay: 2.6 });

    if (eyebrow) tl.to(eyebrow, { y: 0, opacity: 1, duration: 1, ease: 'expo.out' });
    tl.to(lines, { y: 0, opacity: 1, stagger: 0.12, duration: 1.3, ease: 'expo.out' }, '-=.6')
      .to(sub,    { y: 0, opacity: 1, duration: .9, ease: 'expo.out' }, '-=.7')
      .to(acts,   { y: 0, opacity: 1, duration: .8, ease: 'expo.out' }, '-=.6')
      .to([scroll, stamp].filter(Boolean), { opacity: 1, duration: 1, ease: 'power2.out' }, '-=.4');

    // Parallax bg on scroll
    if (bgImg) {
      gsap.to(bgImg, {
        yPercent: 28, ease: 'none',
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    }
    // Fade out hero content on scroll
    gsap.to('.hero-content', {
      y: -60, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '#hero', start: 'top top', end: '40% top', scrub: 1 },
    });
  }

  /* ─────────────────────────────────────────────────
     7. SECTION TITLE — Clip-Path Wipe Reveals
  ───────────────────────────────────────────────── */
  function initSectionTitles() {
    document.querySelectorAll(
      '.section-heading, .sg-intro h2, .consult-info h2, .process-intro h2, .atm-inner > h2, .services-inner > .section-heading, #journal .section-heading, #testimonials .section-heading'
    ).forEach((el) => {
      gsap.from(el, {
        clipPath: 'inset(0 100% 0 0)', opacity: 0, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%' },
      });
    });

    // Eyebrow labels
    document.querySelectorAll('.label-eye').forEach((el) => {
      gsap.from(el, {
        x: -24, opacity: 0, duration: .8, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 92%' },
      });
    });
  }

  /* ─────────────────────────────────────────────────
     8. MANIFESTO — Word-by-word split text reveal
  ───────────────────────────────────────────────── */
  function initManifesto() {
    const bigQ = document.querySelector('.manifesto-big-q');
    if (!bigQ) return;

    // Manual word splitting (preserving HTML tags like <em>)
    const rawHTML = bigQ.innerHTML;
    const parser  = new DOMParser();
    const doc     = parser.parseFromString(`<div>${rawHTML}</div>`, 'text/html');
    const nodes   = doc.querySelector('div').childNodes;
    let rebuilt   = '';

    nodes.forEach((node) => {
      if (node.nodeType === 3) { // text node
        rebuilt += node.textContent.split(' ').map((w) =>
          w ? `<span class="word"><span class="word-inner">${w}</span></span>` : ''
        ).join(' ');
      } else {
        rebuilt += node.outerHTML;
      }
    });
    bigQ.innerHTML = rebuilt;

    const wordInners = bigQ.querySelectorAll('.word-inner');
    gsap.from(wordInners, {
      y: '110%', opacity: 0, stagger: 0.022, duration: .9, ease: 'expo.out',
      scrollTrigger: { trigger: '#manifesto', start: 'top 70%' },
    });

    // Pillar cards
    gsap.from('.pillar-card', {
      y: 60, opacity: 0, stagger: .12, duration: .9, ease: 'expo.out',
      scrollTrigger: { trigger: '.manifesto-pillars', start: 'top 82%' },
    });
  }

  /* ─────────────────────────────────────────────────
     9. HORIZONTAL SCROLL STORY GALLERY
     Spain Collection–inspired pinned track
  ───────────────────────────────────────────────── */
  function initHorizontalGallery() {
    const pinWrap = document.getElementById('sgPinWrap');
    const track   = document.getElementById('sgTrack');
    const fill    = document.getElementById('sgProgressFill');
    const label   = document.getElementById('sgProgressLabel');
    const hint    = document.getElementById('sgDragHint');
    const cards   = track ? track.querySelectorAll('.sg-card') : [];
    if (!pinWrap || !track || !cards.length) return;

    const totalWidth = track.scrollWidth;
    const viewWidth  = window.innerWidth;
    const scrollAmt  = totalWidth - viewWidth;
    if (scrollAmt <= 0) return;

    // GSAP horizontal pin
    const hsTl = gsap.to(track, {
      x: -scrollAmt, ease: 'none',
      scrollTrigger: {
        trigger: pinWrap,
        pin: true, scrub: 1.4,
        start: 'top top',
        end: () => `+=${scrollAmt}`,
        onUpdate: (self) => {
          if (fill)  fill.style.width = (self.progress * 100) + '%';
          if (label) {
            const idx = Math.min(cards.length, Math.ceil(self.progress * cards.length) + 1);
            label.textContent = `0${idx} / 0${cards.length}`;
          }
          if (hint && self.progress > 0.025) hint.classList.add('hidden');
        },
      },
    });

    // Individual card parallax + body reveal
    cards.forEach((card, i) => {
      const img  = card.querySelector('.sg-card__img');
      const body = card.querySelector('.sg-card__body');

      if (img) {
        gsap.fromTo(img, { scale: 1.14 }, {
          scale: 1, ease: 'none',
          scrollTrigger: {
            trigger: card, containerAnimation: hsTl,
            start: 'left right', end: 'right left', scrub: true,
          },
        });
      }
      if (body) {
        gsap.from(body, {
          y: 50, opacity: 0, duration: .9, ease: 'expo.out',
          scrollTrigger: {
            trigger: card, containerAnimation: hsTl,
            start: 'left 65%',
          },
        });
      }
    });
  }

  /* ─────────────────────────────────────────────────
     10. HERITAGE ATLAS — Filter + Stagger Appear
  ───────────────────────────────────────────────── */
  function initPalaces() {
    const fBtns = document.querySelectorAll('.f-tab');
    const cards = document.querySelectorAll('.palace-card');

    fBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        fBtns.forEach((b) => b.classList.remove('on'));
        btn.classList.add('on');
        const f = btn.dataset.filter;

        const visible = [], hidden = [];
        cards.forEach((c) => {
          if (f === 'all' || c.dataset.city === f) visible.push(c);
          else hidden.push(c);
        });

        gsap.to(hidden,   { opacity: 0, scale: .95, duration: .35, ease: 'power2.in',
          onComplete: () => hidden.forEach((c) => { c.style.display = 'none'; }) });
        hidden.forEach((c) => { c.style.pointerEvents = 'none'; });

        visible.forEach((c) => { c.style.display = ''; c.style.pointerEvents = 'auto'; });
        gsap.fromTo(visible, { opacity: 0, y: 24 }, {
          opacity: 1, y: 0, scale: 1, stagger: .07, duration: .55, ease: 'expo.out', delay: .15,
        });

        // Refresh ScrollTrigger for new layout
        setTimeout(() => ScrollTrigger.refresh(), 500);
      });
    });

    // Appear on scroll
    gsap.from('.palace-card', {
      y: 60, opacity: 0, stagger: .1, duration: .9, ease: 'expo.out',
      scrollTrigger: { trigger: '.palaces-grid', start: 'top 85%' },
    });
  }

  /* ─────────────────────────────────────────────────
     11. SERVICES — Stagger reveal
  ───────────────────────────────────────────────── */
  function initServices() {
    gsap.from('.svc-card', {
      y: 55, opacity: 0, stagger: .1, duration: .9, ease: 'expo.out',
      scrollTrigger: { trigger: '.services-grid', start: 'top 85%' },
    });
  }

  /* ─────────────────────────────────────────────────
     12. PROCESS — Active step activation on scroll
  ───────────────────────────────────────────────── */
  function initProcess() {
    const steps = document.querySelectorAll('.process-step');
    if (!steps.length) return;

    steps.forEach((step) => {
      ScrollTrigger.create({
        trigger: step, start: 'top 56%', end: 'bottom 44%',
        onEnter:     () => { steps.forEach((s) => s.classList.remove('active')); step.classList.add('active'); },
        onEnterBack: () => { steps.forEach((s) => s.classList.remove('active')); step.classList.add('active'); },
        onLeave:     () => step.classList.remove('active'),
      });
    });

    gsap.from(steps, {
      x: -50, opacity: 0, stagger: .1, duration: .9, ease: 'expo.out',
      scrollTrigger: { trigger: '#process', start: 'top 85%' },
    });
  }

  /* ─────────────────────────────────────────────────
     13. ATMOSPHERES — Tab Switcher (Austo style)
  ───────────────────────────────────────────────── */
  function initAtmospheres() {
    const tabs  = document.querySelectorAll('.atm-tab');
    const img   = document.getElementById('atmImg');
    const badg  = document.getElementById('atmBadge');
    const titl  = document.getElementById('atmTitle');
    const desc  = document.getElementById('atmDesc');
    const acs   = document.getElementById('atmAcs');
    const lit   = document.getElementById('atmLit');
    const gas   = document.getElementById('atmGas');
    const mood  = document.getElementById('atmMood');
    if (!tabs.length || !img) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        if (tab.classList.contains('on')) return;
        tabs.forEach((t) => t.classList.remove('on'));
        tab.classList.add('on');

        const data = {
          img: tab.dataset.img, badge: tab.dataset.badge, title: tab.dataset.title,
          desc: tab.dataset.desc, acs: tab.dataset.acs, lit: tab.dataset.lit,
          gas: tab.dataset.gas, mood: tab.dataset.mood,
        };

        const tl = gsap.timeline();
        tl.to('.atm-content', { opacity: 0, y: -16, duration: .3, ease: 'power2.in' })
          .to(img, { opacity: 0, scale: .97, duration: .3, ease: 'power2.in' }, '<')
          .call(() => {
            img.src = data.img;
            if (badg) badg.textContent = data.badge;
            if (titl) titl.textContent = data.title;
            if (desc) desc.textContent = data.desc;
            if (acs)  acs.textContent  = data.acs;
            if (lit)  lit.textContent  = data.lit;
            if (gas)  gas.textContent  = data.gas;
            if (mood) mood.textContent = data.mood;
          })
          .to(img, { opacity: 1, scale: 1, duration: .6, ease: 'power2.out' })
          .to('.atm-content', { opacity: 1, y: 0, duration: .5, ease: 'expo.out' }, '<.2');
      });
    });

    // Entrance
    gsap.from('.atm-display', {
      y: 60, opacity: 0, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: '#atmospheres', start: 'top 80%' },
    });
    gsap.from('.atm-tabs', {
      y: 30, opacity: 0, duration: .8, ease: 'expo.out',
      scrollTrigger: { trigger: '#atmospheres', start: 'top 85%' },
    });
  }

  /* ─────────────────────────────────────────────────
     14. JOURNAL & TESTIMONIALS — Stagger appear
  ───────────────────────────────────────────────── */
  function initAppearSections() {
    ['.j-card', '.t-card'].forEach((sel) => {
      gsap.from(sel, {
        y: 55, opacity: 0, stagger: .12, duration: .9, ease: 'expo.out',
        scrollTrigger: { trigger: sel, start: 'top 88%' },
      });
    });
  }

  /* ─────────────────────────────────────────────────
     15. MARQUEE — GSAP-driven for performance
  ───────────────────────────────────────────────── */
  function initMarquee() {
    const track = document.querySelector('.marquee-track');
    if (!track) return;
    // CSS animation handles it; optionally override with GSAP for velocity control
    // leaving CSS animation as-is (reliable, no layout thrash)
  }

  /* ─────────────────────────────────────────────────
     16. CONSULTATION FORM — WhatsApp Dispatch
  ───────────────────────────────────────────────── */
  function initConsultForm() {
    const form   = document.getElementById('consultForm');
    const toast  = document.getElementById('formToast');
    const waBtns = document.querySelectorAll('[data-wa-direct]');

    waBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.open(
          `https://wa.me/${WA_NUMBER}?text=` +
          encodeURIComponent('Namaste Wedding By Lamhe, we would like to inquire about planning our destination wedding in Rajasthan.'),
          '_blank'
        );
      });
    });

    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const coupleNames = form.querySelector('[name=coupleNames]').value.trim();
      const email       = form.querySelector('[name=email]').value.trim();
      const phone       = form.querySelector('[name=phone]').value.trim();
      const dest        = form.querySelector('[name=dest]').value;
      const guests      = form.querySelector('[name=guests]').value;
      const season      = form.querySelector('[name=season]').value;
      const notes       = form.querySelector('[name=notes]').value.trim();

      if (!coupleNames || !email) return;

      const msg = encodeURIComponent(
        `Namaste Wedding By Lamhe Atelier,\n\n` +
        `We would like to inquire about planning our wedding:\n` +
        `• Couple: ${coupleNames}\n• Destination: ${dest}\n• Season: ${season}\n` +
        `• Guests: ${guests}\n• Email: ${email}\n• Phone: ${phone}\n` +
        (notes ? `• Our Vision: ${notes}\n` : '') +
        `\nLooking forward to hearing from you.`
      );

      if (toast) {
        toast.style.display = 'block';
        gsap.from(toast, { y: 12, opacity: 0, duration: .5, ease: 'expo.out' });
      }

      setTimeout(() => {
        if (confirm("Would you like to connect immediately with the Founding Concierge on WhatsApp?")) {
          window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, '_blank');
        }
      }, 600);

      form.reset();
    });
  }

  /* ─────────────────────────────────────────────────
     17. AMBIENT WEB AUDIO SOUNDSCAPE
  ───────────────────────────────────────────────── */
  function initAudio() {
    const btn   = document.getElementById('audioBtn');
    const label = document.getElementById('audioLabel');
    const bars  = document.querySelectorAll('.a-bar');
    if (!btn) return;

    let ctx = null, gain = null, playing = false;

    btn.addEventListener('click', () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx  = new AC();
        gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        const filt = ctx.createBiquadFilter();
        filt.type = 'lowpass'; filt.frequency.value = 480;
        gain.connect(filt); filt.connect(ctx.destination);

        // Tanpura-like drone: Sa (E3), Pa (B3), Sa (E4)
        [164.81, 246.94, 329.63, 164.81 * 2].forEach((f, i) => {
          const o  = ctx.createOscillator();
          const og = ctx.createGain();
          o.type = i < 2 ? 'sine' : 'triangle';
          o.frequency.value = f;
          og.gain.value = 0.1 / (i + 1);
          o.connect(og); og.connect(gain); o.start();
        });
      }
      if (ctx.state === 'suspended') ctx.resume();
      if (!playing) {
        gain.gain.linearRampToValueAtTime(.16, ctx.currentTime + 2.5);
        playing = true; btn.classList.add('on');
        if (label) label.textContent = 'Atmosphere ·';
        bars.forEach((b, i) => { b.style.animation = `waveBar 0.${7+i}s ease-in-out infinite alternate`; });
      } else {
        gain.gain.linearRampToValueAtTime(.0001, ctx.currentTime + 1.2);
        playing = false; btn.classList.remove('on');
        if (label) label.textContent = 'Atmosphere';
        bars.forEach((b) => { b.style.animation = 'none'; });
      }
    });
  }

  /* ─────────────────────────────────────────────────
     18. PARALLAX SECTIONS
  ───────────────────────────────────────────────── */
  function initParallaxSections() {
    // Consultation section radial glow move on scroll
    gsap.to('#consultation::after', { opacity: .2, ease: 'none',
      scrollTrigger: { trigger: '#consultation', start: 'top 80%', end: 'bottom bottom', scrub: 1 },
    });

    // Smooth reveal for intro text blocks
    document.querySelectorAll('.process-intro, .journal-inner > div:first-child, .test-inner > div:first-child').forEach((el) => {
      gsap.from(el, {
        y: 40, opacity: 0, duration: .9, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      });
    });

    // Stagger services cards
    gsap.from('.atm-specs > div', {
      y: 20, opacity: 0, stagger: .08, duration: .7, ease: 'expo.out',
      scrollTrigger: { trigger: '.atm-specs', start: 'top 90%' },
    });
  }

  /* ─────────────────────────────────────────────────
     19. SCROLL-REVEAL OBSERVER (non-GSAP fallback)
  ───────────────────────────────────────────────── */
  function initRevealObserver() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    els.forEach((el) => observer.observe(el));
  }

  /* ─────────────────────────────────────────────────
     20. FOOTER ENTRANCE
  ───────────────────────────────────────────────── */
  function initFooter() {
    gsap.from('#footer .footer-top > *', {
      y: 40, opacity: 0, stagger: .12, duration: .9, ease: 'expo.out',
      scrollTrigger: { trigger: '#footer', start: 'top 90%' },
    });
  }

  /* ─────────────────────────────────────────────────
     21. RESIZE HANDLER
  ───────────────────────────────────────────────── */
  function initResizeHandler() {
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
    }, { passive: true });
  }

  /* ─────────────────────────────────────────────────
     BOOT — Initialize all systems
  ───────────────────────────────────────────────── */
  function boot() {
    gsap.registerPlugin(ScrollTrigger);

    initLenis();
    initPreloader();
    initCursor();
    initHeader();
    initNavOverlay();
    initHero();
    initSectionTitles();
    initManifesto();
    initHorizontalGallery();
    initPalaces();
    initServices();
    initProcess();
    initAtmospheres();
    initAppearSections();
    initMarquee();
    initConsultForm();
    initAudio();
    initParallaxSections();
    initRevealObserver();
    initFooter();
    initResizeHandler();
  }

  /* ─────────────────────────────────────────────────
     DEFER UNTIL DOM READY
  ───────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
