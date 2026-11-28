/* ============================================================
   SPAIN COLLECTION CINEMATIC ENGINE  ·  WEDDINGS EDITION
   Cloned from https://spaincollection.com/weddings/
   GSAP 3.12.5 + ScrollTrigger + Lenis Smooth Scroll + Petals Canvas
   ============================================================ */

(function () {
  'use strict';

  let lenis;
  const WA_NUMBER = '917340073044'; // Atelier WhatsApp Concierge

  /* ─────────────────────────────────────────────────
     1. LENIS SMOOTH SCROLL
  ───────────────────────────────────────────────── */
  function initLenis() {
    // On mobile/tablet: use native scroll — Lenis RAF loop interferes with touch events
    if (window.innerWidth <= 1024) return;

    if (typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.45,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smooth: true,
        smoothTouch: false,
      });

      if (typeof gsap !== 'undefined') {
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    }
  }

  /* ─────────────────────────────────────────────────
     2. FLOATING PETALS CANVAS — REMOVED
  ───────────────────────────────────────────────── */
  // initPetals removed per user request

  /* ─────────────────────────────────────────────────
     3. HEADER SCROLL DETECTION
  ───────────────────────────────────────────────── */
  function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }, { passive: true });
  }

  /* ─────────────────────────────────────────────────
     4. HERO WEDDINGS ANIMATION (SPAIN COLLECTION JL CLASS)
     Expanding Polygon Clip-Path + Outward 4-Line Flyout
  ───────────────────────────────────────────────── */
  function initHeroWeddings() {
    const hero = document.querySelector('.component--hero-weddings');
    if (!hero || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    if (window.innerWidth <= 1024) return; // Desktop signature animation

    const clip = hero.querySelector('.clip');
    const video = hero.querySelector('.clip .video');
    const title1 = hero.querySelector('.title.--1');
    const title2 = hero.querySelector('.title.--2');
    const lines = title1 ? title1.querySelectorAll('.line') : [];

    // Split title2 by characters
    if (title2) {
      const text = title2.textContent.trim();
      title2.innerHTML = text.split('').map(c =>
        c === ' ' ? '<span class="char">&nbsp;</span>' : `<span class="char">${c}</span>`
      ).join('');
    }
    const chars = title2 ? title2.querySelectorAll('.char') : [];

    // Initial setup
    gsap.set(chars, {
      opacity: 0,
      yPercent: -20,
      scaleY: 1,
      scaleX: 0.7,
      transformOrigin: '50% 0%',
      willChange: 'opacity, transform',
    });

    // Initial page load entrance: lines slide into position
    if (lines.length >= 4) {
      gsap.to(lines[0], { top: '0vw', duration: 1.4, delay: 0.8, ease: 'expo.inOut' });
      gsap.to(lines[1], { x: '-6vw', duration: 1.4, delay: 0.8, ease: 'expo.inOut' });
      gsap.to(lines[2], { x: '6vw', duration: 1.4, delay: 0.8, ease: 'expo.inOut' });
      gsap.to(lines[3], { bottom: '0vw', duration: 1.4, delay: 0.8, ease: 'expo.inOut' });
    }

    // Scroll Scrub Timeline
    const scrubTl = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.2,
      },
    });

    // 1. Four lines fly outwards
    if (lines.length >= 4) {
      scrubTl.to(lines[0], { y: '-28vh', scale: 1.8, opacity: 0, duration: 1 }, 0);
      scrubTl.to(lines[1], { x: '-28vw', scale: 1.8, opacity: 0, duration: 1 }, 0);
      scrubTl.to(lines[2], { x: '28vw', scale: 1.8, opacity: 0, duration: 1 }, 0);
      scrubTl.to(lines[3], { y: '28vh', scale: 1.8, opacity: 0, duration: 1 }, 0);
    }

    // 2. Video expands from polygon(42% 41%, 58% 41%...) to full screen polygon(0% 0%, 100% 0%...)
    if (clip) {
      scrubTl.fromTo(clip, {
        clipPath: 'polygon(42% 41%, 58% 41%, 58% 59%, 42% 59%)',
      }, {
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        duration: 2,
        ease: 'none',
      }, 0);
    }

    // 3. Video scales from 0.2 to 1.0
    if (video) {
      scrubTl.fromTo(video, { scale: 0.2 }, { scale: 1.0, duration: 2, ease: 'none' }, 0);
    }

    // 4. Title 2 appears over full-bleed video with character stagger
    if (title2) {
      scrubTl.to(title2, { scale: 1, opacity: 1, duration: 0.9 }, 0.9);
      if (chars.length) {
        scrubTl.to(chars, {
          opacity: 1,
          yPercent: 0,
          scaleY: 1,
          scaleX: 1,
          stagger: 0.02,
          duration: 0.6,
          ease: 'back.inOut(2)',
        }, 1.1);
      }
    }
  }

  /* ─────────────────────────────────────────────────
     5. SUPERTITLE & PARAGRAPH SCRUB ANIMATION (--scrub / --scrub-p)
     Characters/words illuminate smoothly as user scrolls (Desktop & Mobile)
  ───────────────────────────────────────────────── */
  function splitTextPreserveTags(rootEl) {
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null);
    const textNodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.trim().length > 0) {
        textNodes.push(node);
      }
    }
    textNodes.forEach((txtNode) => {
      const frag = document.createDocumentFragment();
      const parts = txtNode.nodeValue.split(/(\s+)/);
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(' '));
        } else {
          const wordSpan = document.createElement('span');
          wordSpan.className = 'scrub-word';
          for (const ch of part) {
            const chSpan = document.createElement('span');
            chSpan.className = 'char';
            chSpan.textContent = ch;
            wordSpan.appendChild(chSpan);
          }
          frag.appendChild(wordSpan);
        }
      });
      txtNode.parentNode.replaceChild(frag, txtNode);
    });
  }

  function initScrubTitle() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const titles = document.querySelectorAll('.title.--scrub');
    titles.forEach((title) => {
      splitTextPreserveTags(title);
      const chars = title.querySelectorAll('.char');
      if (!chars.length) return;

      gsap.set(chars, {
        opacity: 0.14,
        yPercent: -12,
        willChange: 'opacity, transform',
      });

      gsap.to(chars, {
        opacity: 1,
        yPercent: 0,
        stagger: 0.025,
        duration: 1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: title,
          start: 'top 85%',
          end: 'bottom 55%',
          scrub: true,
        },
      });
    });

    // Paragraph word-by-word scrub (matching Spain Collection's "Our secret" mobile & desktop reveal)
    const paras = document.querySelectorAll('.--scrub-p');
    paras.forEach((p) => {
      const text = p.textContent.trim();
      p.innerHTML = text
        .split(/\s+/)
        .map((w) => `<span class="scrub-word-p">${w}</span>`)
        .join(' ');
      const words = p.querySelectorAll('.scrub-word-p');
      gsap.set(words, { opacity: 0.18 });
      gsap.to(words, {
        opacity: 1,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: {
          trigger: p,
          start: 'top 85%',
          end: 'bottom 52%',
          scrub: true,
        },
      });
    });
  }

  /* ─────────────────────────────────────────────────
     6. PHOTO COMPOSITION ASYMMETRIC PARALLAX
  ───────────────────────────────────────────────── */
  function initPhotoParallax() {
    const comp = document.querySelector('.component--block-photo-composition');
    if (!comp || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    // Parallax only on desktop — on mobile it creates jumpy layout
    if (window.innerWidth <= 900) return;

    const item0 = comp.querySelector('.item-0');
    const item1 = comp.querySelector('.item-1');
    const item2 = comp.querySelector('.item-2');

    if (item0) {
      gsap.to(item0, {
        y: '-40px',
        scrollTrigger: { trigger: item0, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
    if (item1) {
      gsap.to(item1, {
        y: '50px',
        scrollTrigger: { trigger: item1, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
    if (item2) {
      gsap.to(item2, {
        y: '-35px',
        scrollTrigger: { trigger: item2, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
  }

  /* ─────────────────────────────────────────────────
     7. PINNED 4-STEP NUMBERS JOURNEY (SPAIN COLLECTION OR CLASS)
     Images Clip-Path Inset + Sliding Red Numbers
  ───────────────────────────────────────────────── */
  function initBlockNumbers() {
    const section = document.querySelector('.component--block-numbers');
    if (!section || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    if (window.innerWidth <= 900) return; // Desktop pinned timeline

    const sticky = section.querySelector('.sticky');
    const images = section.querySelectorAll('.images .image:not(.--0)');
    const stepGroups = section.querySelectorAll('.step-group');
    const numberEl = section.querySelector('.numbers .number');

    if (!images.length || !sticky) return;

    const totalSteps = stepGroups.length || 4;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=250%',
        pin: sticky,
        scrub: 1,
        onUpdate: (self) => {
          // Determine active step index (0 to 3)
          const stepIndex = Math.min(totalSteps - 1, Math.floor(self.progress * totalSteps));

          // Update active step text
          stepGroups.forEach((sg, i) => {
            if (i === stepIndex) sg.classList.add('is-active');
            else sg.classList.remove('is-active');
          });

          // Update active giant number (01, 02, 03, 04)
          if (numberEl) {
            numberEl.textContent = `0${stepIndex + 1}`;
          }
        },
      },
    });

    // Sequentially reveal stacked images with clip-path inset
    images.forEach((img, idx) => {
      tl.fromTo(img, {
        clipPath: 'inset(100% 0% 0% 0%)',
      }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1 / images.length,
        ease: 'none',
      }, idx * (1 / images.length));
    });
  }

  /* ─────────────────────────────────────────────────
     8. OFFCANVAS CONTACT DRAWER
  ───────────────────────────────────────────────── */
  function initOffcanvas() {
    const offcanvas = document.getElementById('offcanvas');
    if (!offcanvas) return;

    const openers = document.querySelectorAll('[data-offcanvas]');
    const closers = offcanvas.querySelectorAll('.closer, .mask');

    function openDrawer(e) {
      if (e) e.preventDefault();
      offcanvas.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (lenis) lenis.stop();
    }

    function closeDrawer(e) {
      if (e) e.preventDefault();
      offcanvas.classList.remove('is-open');
      document.body.style.overflow = '';
      if (lenis) lenis.start();
    }

    openers.forEach(el => el.addEventListener('click', openDrawer));
    closers.forEach(el => el.addEventListener('click', closeDrawer));

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && offcanvas.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  /* ─────────────────────────────────────────────────
     9. MOBILE MENU TOGGLE
  ───────────────────────────────────────────────── */
  function initMobileMenu() {
    const trigger = document.getElementById('trigger');
    const nav = document.getElementById('navigation');
    if (!trigger || !nav) return;

    trigger.addEventListener('click', () => {
      const isOpen = trigger.classList.toggle('is-active');
      nav.classList.toggle('is-open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
      if (lenis) isOpen ? lenis.stop() : lenis.start();
    });

    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        trigger.classList.remove('is-active');
        nav.classList.remove('is-open');
        document.body.style.overflow = '';
        if (lenis) lenis.start();
      });
    });
  }

  /* ─────────────────────────────────────────────────
     10. WHATSAPP CONCIERGE DISPATCH
  ───────────────────────────────────────────────── */
  function initContactForm() {
    const form = document.getElementById('inquiryForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('[name="name"]')?.value.trim() || '';
      const email = form.querySelector('[name="email"]')?.value.trim() || '';
      const phone = form.querySelector('[name="phone"]')?.value.trim() || '';
      const destination = form.querySelector('[name="destination"]')?.value || 'Rajasthan Palaces';
      const guestCount = form.querySelector('[name="guests"]')?.value || '100 - 250 Guests';
      const notes = form.querySelector('[name="notes"]')?.value.trim() || '';

      const text = encodeURIComponent(
        `Namaste Wedding By Lamhe,\n\n` +
        `We would like to plan our luxury destination wedding in Rajasthan:\n` +
        `• Couple/Family: ${name}\n` +
        `• Destination: ${destination}\n` +
        `• Estimated Guests: ${guestCount}\n` +
        `• Email: ${email}\n` +
        `• Phone: ${phone}\n` +
        (notes ? `• Vision: ${notes}\n` : '') +
        `\nLooking forward to speaking with the Founder's Concierge.`
      );

      const toast = form.querySelector('.form-toast');
      if (toast) {
        toast.style.display = 'block';
        toast.textContent = 'Connecting with the Founder’s Concierge...';
      }

      setTimeout(() => {
        window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, '_blank');
      }, 500);
    });
  }

  /* ─────────────────────────────────────────────────
     10. DESTINATIONS MEGA MENU (LUCE+SPÓSA CAROUSEL STRIP)
  ───────────────────────────────────────────────── */
  function initMegaMenu() {
    const trigger = document.querySelector('.nav-destinations-trigger');
    const megaMenu = document.getElementById('destinations-mega-menu');
    const menuItem = document.querySelector('.menu-item-destinations');
    const track = document.getElementById('megaTrack');
    const prevBtn = document.getElementById('megaPrevBtn');
    const nextBtn = document.getElementById('megaNextBtn');

    if (!megaMenu) return;

    let closeTimeout = null;

    function openMegaMenu() {
      if (closeTimeout) clearTimeout(closeTimeout);
      megaMenu.classList.add('is-open');
      if (menuItem) menuItem.classList.add('is-active');
      if (trigger) trigger.setAttribute('aria-expanded', 'true');
      megaMenu.setAttribute('aria-hidden', 'false');
      updateArrows();
    }

    function closeMegaMenu() {
      closeTimeout = setTimeout(() => {
        megaMenu.classList.remove('is-open');
        if (menuItem) menuItem.classList.remove('is-active');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
        megaMenu.setAttribute('aria-hidden', 'true');
      }, 180);
    }

    if (menuItem) {
      menuItem.addEventListener('mouseenter', openMegaMenu);
      menuItem.addEventListener('mouseleave', closeMegaMenu);
    }

    megaMenu.addEventListener('mouseenter', () => {
      if (closeTimeout) clearTimeout(closeTimeout);
    });
    megaMenu.addEventListener('mouseleave', closeMegaMenu);

    if (trigger) {
      trigger.addEventListener('click', (e) => {
        // Toggle on click for touch/trackpads
        if (megaMenu.classList.contains('is-open')) {
          closeMegaMenu();
        } else {
          openMegaMenu();
        }
      });
    }

    // Close on click outside or on Escape
    document.addEventListener('click', (e) => {
      if (!megaMenu.contains(e.target) && (!menuItem || !menuItem.contains(e.target))) {
        megaMenu.classList.remove('is-open');
        if (menuItem) menuItem.classList.remove('is-active');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        megaMenu.classList.remove('is-open');
        if (menuItem) menuItem.classList.remove('is-active');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      }
    });

    // Carousel arrow controls
    function updateArrows() {
      if (!track || !prevBtn || !nextBtn) return;
      prevBtn.disabled = track.scrollLeft <= 10;
      nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 10;
    }

    if (prevBtn && track) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        track.scrollBy({ left: -260, behavior: 'smooth' });
        setTimeout(updateArrows, 350);
      });
    }

    if (nextBtn && track) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        track.scrollBy({ left: 260, behavior: 'smooth' });
        setTimeout(updateArrows, 350);
      });
    }

    if (track) {
      track.addEventListener('scroll', updateArrows, { passive: true });
    }

    // Mobile Menu Destinations Accordion / Expand
    const mobileTrigger = document.querySelector('.mobile-dest-toggle');
    const mobileWrap = document.querySelector('.mobile-destinations-wrap');
    if (mobileTrigger && mobileWrap) {
      mobileTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        const isHidden = window.getComputedStyle(mobileWrap).display === 'none';
        mobileWrap.style.display = isHidden ? 'block' : 'none';
        mobileTrigger.classList.toggle('is-open', isHidden);
      });
    }
  }

  /* ─────────────────────────────────────────────────
     11. MOBILE EDITORIAL LAYOUT & SCROLL EFFECTS
     Replicates Spain Collection's mobile sticky-stacking & reveals
  ───────────────────────────────────────────────── */
  function initMobileEditorial() {
    if (window.innerWidth > 900) return;

    // A. Build mobile-only sticky-stacking cards for Section 3 (Photo Composition)
    const photoComp = document.querySelector('.component--block-photo-composition');
    if (photoComp && !photoComp.querySelector('.mobile-editorial-stack')) {
      const stack = document.createElement('div');
      stack.className = 'mobile-editorial-stack';
      const cards = [
        {
          eyebrow: 'What &amp; Where',
          title: 'Exquisite <em>Sanctuaries</em>',
          img: 'assets/images/Fateh_Garh_wbl-2.jpg',
          alt: 'Exquisite Venues Rajasthan',
          desc: 'Set in carefully chosen Rajasthan palaces and forts, designed to make your wedding a living love story.'
        },
        {
          eyebrow: 'Elevated Experiences',
          title: 'Signature <em>Curation</em>',
          img: 'assets/images/nilesh-surbhi-intimate-moment.jpg',
          alt: 'Nilesh & Surbhi — Destination Wedding in Udaipur',
          desc: 'From hand-strung tuberose mandaps to royal Mewari banquets, our bespoke planning ensures an effortless, deeply felt experience.'
        },
        {
          eyebrow: 'Atelier Craft',
          title: 'Backstage <em>Mastery</em>',
          img: 'assets/images/nilesh-surbhi-udaipur-royal-portrait.jpg',
          alt: 'Nilesh & Surbhi — Royal Mewari Wedding in Udaipur',
          desc: 'Our dedicated atelier handles every intricate detail invisibly, protecting your peace so you can savor every precious moment.'
        }
      ];

      stack.innerHTML = cards.map((c, idx) => `
        <article class="sc-mobile-card" data-card-idx="${idx}">
          <div class="sc-mobile-card__inner">
            <span class="sc-mobile-card__eyebrow">${c.eyebrow}</span>
            <h2 class="sc-mobile-card__title">${c.title}</h2>
            <div class="sc-mobile-card__media">
              <img src="${c.img}" alt="${c.alt}" loading="lazy">
            </div>
            <p class="sc-mobile-card__desc">${c.desc}</p>
          </div>
        </article>
      `).join('');

      photoComp.appendChild(stack);
    }

    // B. Build mobile-only 4-Step Numbers Cards (each step with its own image + 01..04)
    const numbersSec = document.querySelector('.component--block-numbers');
    if (numbersSec && !numbersSec.querySelector('.mobile-numbers-stack')) {
      const imgs = numbersSec.querySelectorAll('.images .image img');
      const steps = numbersSec.querySelectorAll('.step-group');
      if (imgs.length && steps.length) {
        const wrap = document.createElement('div');
        wrap.className = 'mobile-numbers-stack';
        let html = `<div class="mobile-numbers-heading"><span class="label --red">Our Process</span><h2 class="title --large">Your Journey Begins Here</h2></div>`;
        steps.forEach((step, idx) => {
          const imgSrc = imgs[idx] ? imgs[idx].getAttribute('src') : imgs[0].getAttribute('src');
          const imgAlt = imgs[idx] ? imgs[idx].getAttribute('alt') : '';
          const stepTitle = step.querySelector('.wysiwyg.--xlarge')?.innerHTML || '';
          const stepDesc = step.querySelector('.wysiwyg.--medium')?.innerHTML || '';
          const stepBtn = step.querySelector('.button')?.outerHTML || '';
          html += `
            <article class="mobile-number-card">
              <div class="mobile-number-card__media">
                <img src="${imgSrc}" alt="${imgAlt}" loading="lazy">
                <div class="mobile-number-card__num">0${idx + 1}</div>
              </div>
              <div class="mobile-number-card__body">
                <h3>${stepTitle}</h3>
                <div class="mobile-number-card__desc">${stepDesc}</div>
                <div class="mobile-number-card__cta">${stepBtn}</div>
              </div>
            </article>
          `;
        });
        wrap.innerHTML = html;
        numbersSec.appendChild(wrap);

        // Re-bind offcanvas triggers on newly injected buttons
        const offcanvas = document.getElementById('offcanvas');
        if (offcanvas) {
          wrap.querySelectorAll('[data-offcanvas]').forEach(btn => {
            btn.addEventListener('click', (e) => {
              e.preventDefault();
              offcanvas.classList.add('is-open');
              document.body.style.overflow = 'hidden';
            });
          });
        }
      }
    }

    // C. GSAP ScrollTrigger effects on mobile
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    // 1. Edge thumbnails parallax in mobile hero
    const edgeTL = document.querySelector('.hero-mobile-edge--tl');
    const edgeTR = document.querySelector('.hero-mobile-edge--tr');
    const edgeBL = document.querySelector('.hero-mobile-edge--bl');
    const edgeBR = document.querySelector('.hero-mobile-edge--br');
    const intro = document.querySelector('.hero-mobile-intro');
    if (intro) {
      if (edgeTL) gsap.to(edgeTL, { y: -35, scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true } });
      if (edgeTR) gsap.to(edgeTR, { y: -50, scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true } });
      if (edgeBL) gsap.to(edgeBL, { y: -25, scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true } });
      if (edgeBR) gsap.to(edgeBR, { y: -45, scrollTrigger: { trigger: intro, start: 'top top', end: 'bottom top', scrub: true } });
    }

    // 2. Sticky-stacking dim/scale effect on .sc-mobile-card (matching Spain Collection video)
    const scCards = gsap.utils.toArray('.sc-mobile-card');
    scCards.forEach((card, i) => {
      if (i < scCards.length - 1) {
        const inner = card.querySelector('.sc-mobile-card__inner');
        if (inner) {
          gsap.to(inner, {
            scale: 0.94,
            opacity: 0.45,
            ease: 'none',
            scrollTrigger: {
              trigger: scCards[i + 1],
              start: 'top 85%',
              end: 'top 15%',
              scrub: true,
            },
          });
        }
      }
    });

    // 3. Sticky-stacking cards for Our Sanctuaries (homepage) & Curated Sanctuaries (destination pages) on mobile
    const sanctuaryCards = gsap.utils.toArray('.component--block-cards-collection-medium .card.--collection-medium');
    const venueCards = gsap.utils.toArray('.dest-venues .venue-card');
    [sanctuaryCards, venueCards].forEach((deck) => {
      deck.forEach((card, i) => {
        card.style.zIndex = String(i + 1);
        if (i < deck.length - 1) {
          gsap.to(card, {
            scale: 0.94,
            opacity: 0.55,
            ease: 'none',
            scrollTrigger: {
              trigger: deck[i + 1],
              start: 'top 85%',
              end: 'top 18%',
              scrub: true,
            },
          });
        }
      });
    });

    // 4. Scroll reveal for 4-step journey cards and quote
    gsap.utils.toArray('.mobile-number-card, .component--block-quote .item').forEach((el) => {
      gsap.from(el, {
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    });
  }

  /* ─────────────────────────────────────────────────
     BOOT ENGINE
  ───────────────────────────────────────────────── */
  function boot() {
    initLenis();
    initHeader();
    initHeroWeddings();
    initScrubTitle();
    initPhotoParallax();
    initBlockNumbers();
    initMobileEditorial();
    initOffcanvas();
    initMobileMenu();
    initContactForm();
    initMegaMenu();

    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
      window.addEventListener('resize', () => {
        ScrollTrigger.refresh();
      }, { passive: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
