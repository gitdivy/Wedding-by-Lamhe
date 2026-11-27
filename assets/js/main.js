/* ==========================================================================
   WEDDING BY LAMHE — LUXURY CLIENT EXPERIENCE SCRIPT
   Interactive Navigation · Ambient Soundscape · Living Archive · Destination Atlas
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. CUSTOM LUXURY CURSOR (Desktop pointer)
     ------------------------------------------------------------------------ */
  function initLuxuryCursor() {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    if (!dot || !ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    }, { passive: true });

    function renderRing() {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
      requestAnimationFrame(renderRing);
    }
    requestAnimationFrame(renderRing);

    // Hover effect over interactive elements
    const interactives = document.querySelectorAll('a, button, .process-step-row, .story-scene-item, .palace-card, input, select, textarea');
    interactives.forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });
  }

  /* ------------------------------------------------------------------------
     2. SIGNATURE FLOATING BOTTOM-CENTRE MENU & FULLSCREEN OVERLAY
     ------------------------------------------------------------------------ */
  function initOverlayNavigation() {
    const pill = document.getElementById('wblFloatingPill');
    const overlay = document.getElementById('wblOverlayNav');
    const pillLabel = document.getElementById('wblPillLabel');
    if (!pill || !overlay) return;

    let isOpen = false;

    function toggleMenu() {
      isOpen = !isOpen;
      if (isOpen) {
        overlay.classList.add('is-open');
        pill.classList.add('is-open');
        if (pillLabel) pillLabel.textContent = 'Close';
        document.body.style.overflow = 'hidden';
      } else {
        overlay.classList.remove('is-open');
        pill.classList.remove('is-open');
        if (pillLabel) pillLabel.textContent = 'Menu';
        document.body.style.overflow = '';
      }
    }

    pill.addEventListener('click', toggleMenu);

    // Close on navigation link click
    const navLinks = overlay.querySelectorAll('.wbl-nav-link, .btn-whatsapp-luxury, .wbl-overlay-feature a');
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (isOpen) toggleMenu();
      });
    });

    // Close on Escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        toggleMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. HEADER SCROLL STATE
     ------------------------------------------------------------------------ */
  function initHeaderScroll() {
    const header = document.getElementById('wblHeader');
    if (!header) return;

    function onScroll() {
      if (window.scrollY > 40) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------------
     4. ATELIER AMBIENT SOUNDSCAPE (Web Audio API Drone)
     Harmonic, understated palace drone evoking regal Rajasthani serenity
     ------------------------------------------------------------------------ */
  function initAmbientSoundscape() {
    let audioCtx = null;
    let isPlaying = false;
    let gainNode = null;
    let oscillators = [];

    const toggleBtn = document.getElementById('audioToggleBtn');
    const toggleLabel = document.getElementById('audioToggleLabel');

    function createHarmonicDrone() {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audioCtx = new AudioContext();

      gainNode = audioCtx.createGain();
      gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);

      // Low-pass filter for warm, velvet tone
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, audioCtx.currentTime);

      gainNode.connect(filter);
      filter.connect(audioCtx.destination);

      // Harmonic chords based on Indian classical tanpura (Root E3 164.81Hz, B3 246.94Hz, E4 329.63Hz)
      const frequencies = [164.81, 246.94, 329.63, 165.2];
      oscillators = frequencies.map((freq, i) => {
        const osc = audioCtx.createOscillator();
        osc.type = i === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

        const oscGain = audioCtx.createGain();
        oscGain.gain.setValueAtTime(0.08 / (i + 1), audioCtx.currentTime);
        osc.connect(oscGain);
        oscGain.connect(gainNode);

        osc.start();
        return osc;
      });
    }

    function toggleAudio() {
      if (!audioCtx) {
        createHarmonicDrone();
      }

      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      if (!isPlaying) {
        gainNode.gain.linearRampToValueAtTime(0.12, audioCtx.currentTime + 2.5);
        isPlaying = true;
        if (toggleBtn) toggleBtn.classList.add('is-playing');
        if (toggleLabel) toggleLabel.textContent = 'Atmosphere: On';
      } else {
        gainNode.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 1.2);
        isPlaying = false;
        if (toggleBtn) toggleBtn.classList.remove('is-playing');
        if (toggleLabel) toggleLabel.textContent = 'Atmosphere: Off';
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', toggleAudio);
    }
  }

  /* ------------------------------------------------------------------------
     5. FEATURED STORY: "THE LIVING ARCHIVE" (Khushi & Shaurya)
     Interactive scene scrubber & photo crossfade
     ------------------------------------------------------------------------ */
  function initStoryGallery() {
    const sceneItems = document.querySelectorAll('.story-scene-item');
    const mainImg = document.getElementById('storyMainImg');
    const captionEl = document.getElementById('storyCaption');
    const tagEl = document.getElementById('storyTag');

    if (!sceneItems.length || !mainImg) return;

    sceneItems.forEach((item) => {
      item.addEventListener('click', () => {
        sceneItems.forEach((s) => s.classList.remove('is-active'));
        item.classList.add('is-active');

        const newSrc = item.getAttribute('data-img');
        const newCaption = item.getAttribute('data-caption');
        const newTag = item.getAttribute('data-tag');

        mainImg.style.opacity = '0';
        mainImg.style.transform = 'scale(0.98)';

        setTimeout(() => {
          mainImg.src = newSrc;
          if (captionEl) captionEl.textContent = newCaption;
          if (tagEl) tagEl.textContent = newTag;
          mainImg.style.opacity = '1';
          mainImg.style.transform = 'scale(1)';
        }, 250);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. RAJASTHAN DESTINATION ATLAS FILTER
     Filter palaces by city: Udaipur, Jaipur, Jodhpur, Jaisalmer
     ------------------------------------------------------------------------ */
  function initDestinationFilter() {
    const filterButtons = document.querySelectorAll('.dest-filter-btn');
    const palaceCards = document.querySelectorAll('.palace-card');

    if (!filterButtons.length || !palaceCards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        const filter = btn.getAttribute('data-filter');

        palaceCards.forEach((card) => {
          const category = card.getAttribute('data-city');
          if (filter === 'all' || category === filter) {
            card.style.display = 'flex';
            card.style.animation = 'fadeIn 0.5s ease forwards';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. THE ATELIER METHODOLOGY: PROCESS ACCORDION
     ------------------------------------------------------------------------ */
  function initProcessAccordion() {
    const stepRows = document.querySelectorAll('.process-step-row');
    const previewImg = document.getElementById('processPreviewImg');
    const previewNum = document.getElementById('processPreviewNum');
    const previewDesc = document.getElementById('processPreviewDesc');

    if (!stepRows.length) return;

    stepRows.forEach((row) => {
      row.addEventListener('click', () => {
        stepRows.forEach((r) => r.classList.remove('is-active'));
        row.classList.add('is-active');

        const img = row.getAttribute('data-img');
        const num = row.getAttribute('data-num');
        const desc = row.getAttribute('data-desc');

        if (previewImg && img) previewImg.src = img;
        if (previewNum && num) previewNum.textContent = num;
        if (previewDesc && desc) previewDesc.textContent = desc;
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. PRIVATE CONSULTATION FORM & WHATSAPP GENERATOR
     Discreet form submission with instant WhatsApp concierge option
     ------------------------------------------------------------------------ */
  function initConsultationForm() {
    const form = document.getElementById('consultationForm');
    const toast = document.getElementById('consultationToast');
    const whatsappDirectBtn = document.getElementById('whatsappDirectBtn');

    if (whatsappDirectBtn) {
      whatsappDirectBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const msg = encodeURIComponent(
          "Namaste Wedding By Lamhe, I would like to schedule a private consultation regarding our destination wedding celebration in Rajasthan."
        );
        window.open(`https://wa.me/919829000000?text=${msg}`, '_blank');
      });
    }

    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const coupleNames = form.querySelector('[name="coupleNames"]').value.trim();
      const email = form.querySelector('[name="email"]').value.trim();
      const phone = form.querySelector('[name="phone"]').value.trim();
      const destination = form.querySelector('[name="destination"]').value;
      const guests = form.querySelector('[name="guests"]').value;
      const season = form.querySelector('[name="season"]').value;
      const notes = form.querySelector('[name="notes"]').value.trim();

      if (!coupleNames || !email) {
        alert('Please provide your name and email to proceed.');
        return;
      }

      // Format WhatsApp Concierge message
      const inquiryMessage = encodeURIComponent(
        `Namaste Wedding By Lamhe Atelier,\n\n` +
        `We would like to inquire about planning our wedding:\n` +
        `• Couple: ${coupleNames}\n` +
        `• Destination: ${destination}\n` +
        `• Anticipated Season: ${season}\n` +
        `• Guest Count: ${guests}\n` +
        `• Email: ${email}\n` +
        `• Contact: ${phone}\n` +
        (notes ? `• Vision Notes: ${notes}\n` : '') +
        `\nLooking forward to speaking with the team.`
      );

      // Show confirmation toast
      if (toast) {
        toast.style.display = 'block';
        toast.style.animation = 'fadeIn 0.4s ease';
      }

      // Also open WhatsApp if user wishes
      setTimeout(() => {
        const proceedWhatsapp = confirm("Your consultation inquiry has been recorded. Would you also like to connect with the Founder's Concierge on WhatsApp immediately?");
        if (proceedWhatsapp) {
          window.open(`https://wa.me/919829000000?text=${inquiryMessage}`, '_blank');
        }
      }, 500);

      form.reset();
    });
  }

  /* ------------------------------------------------------------------------
     9. EXPERIENTIAL ATMOSPHERES SWITCHER (Austo Entertainment Inspiration)
     High-energy luxury mood & sensory production curation
     ------------------------------------------------------------------------ */
  function initAtmosphereSwitcher() {
    const tabs = document.querySelectorAll('.atmosphere-tab-btn');
    const mediaImg = document.getElementById('atmosphereImg');
    const badge = document.getElementById('atmosphereBadge');
    const title = document.getElementById('atmosphereTitle');
    const desc = document.getElementById('atmosphereDesc');
    const acoustics = document.getElementById('atmosphereAcoustics');
    const lighting = document.getElementById('atmosphereLighting');
    const gastronomy = document.getElementById('atmosphereGastronomy');
    const mood = document.getElementById('atmosphereMood');

    if (!tabs.length || !mediaImg) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');

        const newImg = tab.getAttribute('data-img');
        const newBadge = tab.getAttribute('data-badge');
        const newTitle = tab.getAttribute('data-title');
        const newDesc = tab.getAttribute('data-desc');
        const newAcoustics = tab.getAttribute('data-acoustics');
        const newLighting = tab.getAttribute('data-lighting');
        const newGastronomy = tab.getAttribute('data-gastronomy');
        const newMood = tab.getAttribute('data-mood');

        mediaImg.style.opacity = '0';
        mediaImg.style.transform = 'scale(0.97)';

        setTimeout(() => {
          mediaImg.src = newImg;
          if (badge) badge.textContent = newBadge;
          if (title) title.textContent = newTitle;
          if (desc) desc.textContent = newDesc;
          if (acoustics) acoustics.textContent = newAcoustics;
          if (lighting) lighting.textContent = newLighting;
          if (gastronomy) gastronomy.textContent = newGastronomy;
          if (mood) mood.textContent = newMood;

          mediaImg.style.opacity = '1';
          mediaImg.style.transform = 'scale(1)';
        }, 220);
      });
    });
  }

  /* ------------------------------------------------------------------------
     INITIALIZE ALL MODULES
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initLuxuryCursor();
    initOverlayNavigation();
    initHeaderScroll();
    initAmbientSoundscape();
    initStoryGallery();
    initDestinationFilter();
    initProcessAccordion();
    initConsultationForm();
    initAtmosphereSwitcher();
  });

})();
