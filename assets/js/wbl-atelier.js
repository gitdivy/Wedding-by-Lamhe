/* ============================================================
   WEDDING BY LAMHE CINEMATIC ENGINE  ·  WEDDINGS EDITION
   Crafted for https://weddingbylamhe.com/
   GSAP 3.12.5 + ScrollTrigger + Lenis Smooth Scroll + Petals Canvas
   ============================================================ */

(function () {
  'use strict';

  let lenis;
  const WA_NUMBER = '917340079044'; // Atelier WhatsApp Concierge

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
     4. HERO WEDDINGS ANIMATION (WEDDING BY LAMHE JL CLASS)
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

    // 4. Title 2 appears over full-bleed video without mutating DOM
    if (title2) {
      scrubTl.to(title2, { scale: 1, opacity: 1, duration: 0.9 }, 0.9);
    }
  }

  /* ─────────────────────────────────────────────────
     5. SUPERTITLE & PARAGRAPH SCRUB ANIMATION (--scrub / --scrub-p)
     Animates opacity/y smoothly on scroll without rewriting DOM HTML
  ───────────────────────────────────────────────── */
  function initScrubTitle() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    document.querySelectorAll('.title.--scrub, .--scrub-p').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0.22, y: 18 },
        {
          opacity: 1,
          y: 0,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            end: 'bottom 58%',
            scrub: true,
          },
        }
      );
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
     7. PINNED 4-STEP NUMBERS JOURNEY (WEDDING BY LAMHE OR CLASS)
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
     10. WHATSAPP CONCIERGE DISPATCH (Sanitized + Rate-Limited)
  ───────────────────────────────────────────────── */
  function sanitizeInput(val, maxLen) {
    return String(val || '')
      .replace(/[<>]/g, '')
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .trim()
      .slice(0, maxLen);
  }

  function initContactForm() {
    const form = document.getElementById('inquiryForm');
    if (!form) return;

    let lastSubmitAt = 0;
    const COOLDOWN_MS = 10000;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const now = Date.now();
      const toast = form.querySelector('.form-toast');

      if (now - lastSubmitAt < COOLDOWN_MS) {
        if (toast) {
          toast.style.display = 'block';
          toast.textContent = 'Please wait a few seconds before submitting again.';
        }
        return;
      }

      const name = sanitizeInput(form.querySelector('[name="name"]')?.value, 80);
      const email = sanitizeInput(form.querySelector('[name="email"]')?.value, 120);
      const phone = sanitizeInput(form.querySelector('[name="phone"]')?.value, 24);
      const destination = sanitizeInput(form.querySelector('[name="destination"]')?.value, 80) || 'Rajasthan Palaces';
      const guestCount = sanitizeInput(form.querySelector('[name="guests"]')?.value, 50) || '100 - 250 Guests';
      const notes = sanitizeInput(form.querySelector('[name="notes"]')?.value, 500);

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const phoneValid = /^[+\d\s\-()]{7,24}$/.test(phone);
      if (name.length < 2 || !emailValid || !phoneValid) {
        if (toast) {
          toast.style.display = 'block';
          toast.textContent = 'Please enter a valid name, email address, and phone number.';
        }
        return;
      }

      lastSubmitAt = now;

      // Dispatch sanitized inquiry via email to bookings address (FormSubmit)
      fetch('https://formsubmit.co/ajax/weddingsbylamhe@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          _subject: `New WBL Wedding Inquiry — ${name} (${destination})`,
          name,
          email,
          phone,
          destination,
          guests: guestCount,
          notes: notes || 'N/A',
        }),
      }).catch(() => {});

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

      if (toast) {
        toast.style.display = 'block';
        toast.textContent = 'Connecting with the Founder’s Concierge...';
      }

      setTimeout(() => {
        window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, '_blank', 'noopener,noreferrer');
      }, 500);
    });
  }

  /* ─────────────────────────────────────────────────
     10. DESTINATIONS MEGA MENU (WBL Editorial CAROUSEL STRIP)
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
     Uses static HTML blocks (zero DOM injection) for LLM readability
  ───────────────────────────────────────────────── */
  function initMobileEditorial() {
    if (window.innerWidth > 900) return;

    // GSAP ScrollTrigger effects on mobile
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

    // 2. Sticky-stacking dim/scale effect on .sc-mobile-card (matching Wedding By Lamhe video)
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
     12. DESTINATION BOOKING FORMS -> EMAIL + RATE LIMIT
  ───────────────────────────────────────────────── */
  function initDestinationBookingForms() {
    document.querySelectorAll('form[id$="InquiryForm"]').forEach((dForm) => {
      let lastDestSubmit = 0;
      dForm.addEventListener('submit', () => {
        const now = Date.now();
        if (now - lastDestSubmit < 10000) return;
        lastDestSubmit = now;

        const name = sanitizeInput(dForm.querySelector('[name="name"]')?.value, 80);
        const email = sanitizeInput(dForm.querySelector('[name="email"]')?.value, 120);
        const phone = sanitizeInput(dForm.querySelector('[name="phone"]')?.value, 24);
        const dates = sanitizeInput(dForm.querySelector('[name="dates"]')?.value, 60) || 'Flexible';
        const guests = sanitizeInput(dForm.querySelector('[name="guests"]')?.value, 50);
        const property = sanitizeInput(dForm.querySelector('[name="vibe"], [name="venue"], [name="destination"]')?.value, 80);
        const notes = sanitizeInput(dForm.querySelector('[name="notes"]')?.value, 500);

        if (!name || !email) return;

        fetch('https://formsubmit.co/ajax/weddingsbylamhe@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            _subject: `New Destination Inquiry (${dForm.id}) — ${name}`,
            name,
            email,
            phone,
            dates,
            guests,
            property: property || 'Not specified',
            notes: notes || 'N/A',
          }),
        }).catch(() => {});
      });
    });
  }

  /* ─────────────────────────────────────────────────
     13. EMAIL CONCIERGE PROTECTION (No plain-text email scraping)
  ───────────────────────────────────────────────── */
  function initEmailConcierge() {
    document.querySelectorAll('.email-concierge-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const u = btn.getAttribute('data-u') || 'weddingsbylamhe';
        const d = btn.getAttribute('data-d') || 'gmail.com';
        window.location.href = `mailto:${u}@${d}`;
      });
    });
  }

  /* ─────────────────────────────────────────────────
     14. WEBMCP TOOLS REGISTRATION (In-Browser Agents)
  ───────────────────────────────────────────────── */
  function initWebMCP() {
    if (typeof navigator === 'undefined' || !navigator.modelContext || typeof navigator.modelContext.registerTool !== 'function') {
      return;
    }
    const destinations = [
      { name: 'Udaipur', url: 'https://weddingbylamhe.com/udaipur.html', season: 'Oct - March', airport: 'UDR', venues: ['Taj Lake Palace', 'The Oberoi Udaivilas', 'The Leela Palace Udaipur', 'RAAS Devigarh'] },
      { name: 'Jaipur', url: 'https://weddingbylamhe.com/jaipur.html', season: 'Oct - March', airport: 'JAI', venues: ['Rambagh Palace', 'Fairmont Jaipur', 'The Oberoi Rajvilas', 'Samode Palace'] },
      { name: 'Jodhpur', url: 'https://weddingbylamhe.com/jodhpur.html', season: 'Oct - March', airport: 'JDH', venues: ['Umaid Bhawan Palace', 'RAAS Jodhpur', 'Taj Hari Mahal', 'Mihir Garh'] },
      { name: 'Goa', url: 'https://weddingbylamhe.com/goa.html', season: 'Nov - Feb', airport: 'GOI / GOX', venues: ['Taj Exotica Resort & Spa', 'ITC Grand Goa', 'W Goa', 'Alila Diwa'] },
      { name: 'Kerala', url: 'https://weddingbylamhe.com/kerala.html', season: 'Oct - March', airport: 'COK / TRV', venues: ['Kumarakom Lake Resort', 'Taj Bekal Resort & Spa', 'The Leela Kovalam', 'Zuri Kumarakom'] },
      { name: 'Rishikesh', url: 'https://weddingbylamhe.com/rishikesh.html', season: 'Oct - April', airport: 'DED', venues: ['Taj Rishikesh Resort & Spa', 'Ananda in the Himalayas', 'The Roseate Ganges', 'Aloha On The Ganges'] },
      { name: 'Andaman Islands', url: 'https://weddingbylamhe.com/andaman.html', season: 'Oct - May', airport: 'IXZ', venues: ['Taj Exotica Resort & Spa Havelock', 'Barefoot at Havelock', 'SeaShell Havelock', 'Symphony Palms'] },
      { name: 'Alibaug', url: 'https://weddingbylamhe.com/alibaug.html', season: 'Oct - May', airport: 'BOM + Mandwa Jetty', venues: ['The Mansion House', 'Radisson Blu Resort & Spa Alibaug', 'Bohemyan Blue Stay', 'Private Beachfront Estates'] },
    ];

    try {
      navigator.modelContext.registerTool({
        name: 'get_wedding_destinations',
        description: 'List Wedding By Lamhe curated luxury wedding destinations across India with seasons, airports, and venues.',
        inputSchema: {
          type: 'object',
          properties: {
            destination: { type: 'string', description: 'Optional destination filter (e.g. Udaipur, Jaipur, Goa)' },
          },
        },
        execute: async (args = {}) => {
          const q = String(args.destination || '').toLowerCase();
          const result = q ? destinations.filter((d) => d.name.toLowerCase().includes(q)) : destinations;
          return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
        },
      });

      navigator.modelContext.registerTool({
        name: 'submit_wedding_inquiry',
        description: 'Submit a private wedding planning consultation request to Wedding By Lamhe.',
        inputSchema: {
          type: 'object',
          required: ['name', 'email', 'phone'],
          properties: {
            name: { type: 'string', description: 'Couple or family name' },
            email: { type: 'string', description: 'Contact email address' },
            phone: { type: 'string', description: 'Phone or WhatsApp number with country code' },
            destination: { type: 'string', description: 'Preferred destination' },
            guests: { type: 'string', description: 'Estimated guest count' },
            notes: { type: 'string', description: 'Celebration vision or dates' },
          },
        },
        execute: async (args = {}) => {
          const name = sanitizeInput(args.name, 80);
          const email = sanitizeInput(args.email, 120);
          const phone = sanitizeInput(args.phone, 24);
          const destination = sanitizeInput(args.destination, 80) || 'Rajasthan Palaces';
          const guests = sanitizeInput(args.guests, 50) || '100 - 250 Guests';
          const notes = sanitizeInput(args.notes, 500);
          if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[+\d\s\-()]{7,24}$/.test(phone)) {
            return { content: [{ type: 'text', text: 'Invalid inquiry fields: provide valid name, email, and phone.' }] };
          }
          await fetch('https://formsubmit.co/ajax/weddingsbylamhe@gmail.com', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ _subject: `WebMCP Inquiry — ${name} (${destination})`, name, email, phone, destination, guests, notes }),
          }).catch(() => {});
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({ status: 'submitted', conciergePhone: '+91 734 007 9044', whatsapp: `https://wa.me/${WA_NUMBER}` }),
            }],
          };
        },
      });
    } catch (_) {
      // Ignore duplicate registration errors
    }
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
    initDestinationBookingForms();
    initMegaMenu();
    initEmailConcierge();
    initWebMCP();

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
