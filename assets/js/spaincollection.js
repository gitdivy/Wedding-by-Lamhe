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
     2. FLOATING ROSE / MARIGOLD PETALS CANVAS
     Matching Spain Collection's #petals_canvas (Section 1 Hero Only)
  ───────────────────────────────────────────────── */
  function initPetals() {
    const canvas = document.getElementById('petals_canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }, { passive: true });

    // Petal particle class
    class Petal {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height : -30;
        this.size = Math.random() * 12 + 10;
        this.speedY = Math.random() * 1.2 + 0.6;
        this.speedX = (Math.random() - 0.5) * 0.8;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        this.flip = Math.random() * Math.PI;
        this.flipSpeed = Math.random() * 0.03 + 0.01;
        this.opacity = Math.random() * 0.5 + 0.35;
        // Warm rose & marigold hues matching Spain Collection red & cream
        this.color = Math.random() > 0.4 ? 'rgba(191, 24, 38, ' : 'rgba(212, 138, 92, ';
      }

      update() {
        this.y += this.speedY;
        this.x += this.speedX + Math.sin(this.y * 0.01) * 0.6;
        this.rotation += this.rotationSpeed;
        this.flip += this.flipSpeed;

        if (this.y > height + 40 || this.x < -40 || this.x > width + 40) {
          this.reset();
        }
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.scale(Math.cos(this.flip), 1);

        ctx.beginPath();
        // Organic curved petal shape
        ctx.moveTo(0, -this.size * 0.8);
        ctx.bezierCurveTo(this.size * 0.7, -this.size * 0.5, this.size * 0.8, this.size * 0.6, 0, this.size);
        ctx.bezierCurveTo(-this.size * 0.8, this.size * 0.6, -this.size * 0.7, -this.size * 0.5, 0, -this.size * 0.8);

        ctx.fillStyle = this.color + this.opacity + ')';
        ctx.fill();
        ctx.restore();
      }
    }

    const petalCount = window.innerWidth < 768 ? 16 : 32;
    const petals = Array.from({ length: petalCount }, () => new Petal());

    function animate() {
      // Only render when canvas is in view and visible
      if (canvas.style.display !== 'none' && canvas.style.opacity !== '0') {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < petals.length; i++) {
          petals[i].update();
          petals[i].draw();
        }
      }
      requestAnimationFrame(animate);
    }
    animate();
  }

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

    // 0. Petals canvas fades out early BEFORE Lake Palace image expands
    const canvas = document.getElementById('petals_canvas');
    if (canvas) {
      scrubTl.to(canvas, {
        opacity: 0,
        duration: 0.35,
        ease: 'power2.out',
      }, 0);

      // Section 1 Boundary Guard: strictly guarantee leaves never appear beyond Section 1
      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: 'bottom bottom',
        onLeave: () => {
          canvas.style.display = 'none';
        },
        onEnterBack: () => {
          canvas.style.display = 'block';
        },
      });
    }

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
     5. SUPERTITLE SCRUB ANIMATION (--scrub)
     Characters fill smoothly as user scrolls
  ───────────────────────────────────────────────── */
  function initScrubTitle() {
    const titles = document.querySelectorAll('.title.--scrub');
    if (!titles.length || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    titles.forEach(title => {
      const words = title.innerHTML.trim().split('<br>');
      let rebuilt = '';

      words.forEach((line, lineIdx) => {
        const spanLine = document.createElement('div');
        spanLine.innerHTML = line;
        const lineText = spanLine.textContent || spanLine.innerText;

        const lineChars = lineText.split('').map(c =>
          c === ' ' ? '<span class="char">&nbsp;</span>' : `<span class="char">${c}</span>`
        ).join('');

        rebuilt += lineChars + (lineIdx < words.length - 1 ? '<br>' : '');
      });

      title.innerHTML = rebuilt;
      const chars = title.querySelectorAll('.char');

      gsap.set(chars, {
        opacity: 0.14,
        yPercent: -15,
        scaleY: 1,
        scaleX: 0.8,
        transformOrigin: '50% 0%',
        willChange: 'opacity, transform',
      });

      gsap.to(chars, {
        opacity: 1,
        yPercent: 0,
        scaleY: 1,
        scaleX: 1,
        stagger: 0.03,
        duration: 1,
        ease: 'back.inOut(2)',
        scrollTrigger: {
          trigger: title,
          start: 'top 85%',
          end: 'bottom 55%',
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
     BOOT ENGINE
  ───────────────────────────────────────────────── */
  function boot() {
    initLenis();
    initPetals();
    initHeader();
    initHeroWeddings();
    initScrubTitle();
    initPhotoParallax();
    initBlockNumbers();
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
