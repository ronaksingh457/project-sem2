/* ============================================================
   LUMINARY STUDIO — script.js
   Sections:
     1. Page Loader
     2. Navigation (sticky, hamburger, active link)
     3. Smooth Scroll
     4. Scroll-Reveal Animations (IntersectionObserver)
     5. Hero Typing Effect
     6. Animated Stat Counters
     7. Service Card Tilt Effect
     8. Portfolio Filter
     9. Testimonial Slider
    10. Contact Form Validation
    11. Back-to-Top Button
    12. Footer Year
   ============================================================ */


/* ─────────────────────────────────────────
   1. PAGE LOADER
   Hides after DOM + fonts are ready
───────────────────────────────────────── */
(function initLoader() {
  const loader = document.getElementById('loader');
  document.body.classList.add('loading');   // prevent scroll during load

  // Wait for document ready + a minimum display time for aesthetics
  const minDelay = new Promise(resolve => setTimeout(resolve, 1800));
  const docReady  = new Promise(resolve => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve);
  });

  Promise.all([minDelay, docReady]).then(() => {
    loader.classList.add('hidden');
    document.body.classList.remove('loading');
  });
})();


/* ─────────────────────────────────────────
   2. NAVIGATION
───────────────────────────────────────── */
(function initNavigation() {
  const navbar     = document.getElementById('navbar');
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');
  const navLinks    = document.querySelectorAll('.nav-link');

  // ── Sticky nav: add .scrolled class after scrolling 60px ──
  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    updateActiveNavLink();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run immediately on page load

  // ── Hamburger toggle ──
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);

    if (isOpen) {
      mobileMenu.removeAttribute('hidden');
      mobileMenu.classList.add('open');
    } else {
      mobileMenu.classList.remove('open');
      mobileMenu.setAttribute('hidden', '');
    }
  });

  // Close mobile menu when a link is clicked
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileMenu.classList.remove('open');
      mobileMenu.setAttribute('hidden', '');
    });
  });

  // ── Active link highlighting based on scroll position ──
  function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    let currentId = '';

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  }
})();


/* ─────────────────────────────────────────
   3. SMOOTH SCROLL
   Catches all anchor href="#..." clicks and
   scrolls with offset for the fixed navbar
───────────────────────────────────────── */
(function initSmoothScroll() {
  const NAVBAR_HEIGHT = 80; // px offset for fixed header

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const top = target.getBoundingClientRect().top + window.scrollY - NAVBAR_HEIGHT;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ─────────────────────────────────────────
   4. SCROLL-REVEAL ANIMATIONS
   Uses IntersectionObserver to add .visible
   when elements enter the viewport
───────────────────────────────────────── */
(function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-up');

  if (!revealElements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target); // fire only once
        }
      });
    },
    {
      threshold: 0.1,       // trigger when 10% of element is visible
      rootMargin: '0px 0px -60px 0px' // start a little before it enters
    }
  );

  revealElements.forEach(el => observer.observe(el));
})();


/* ─────────────────────────────────────────
   5. HERO TYPING EFFECT
   Cycles through an array of phrases,
   types them out character by character,
   then erases before moving to the next
───────────────────────────────────────── */
(function initTypingEffect() {
  const typedEl = document.getElementById('typed-text');
  if (!typedEl) return;

  const phrases = [
    'experiences.',
    'identities.',
    'brands.',
    'stories.',
    'futures.',
  ];

  let phraseIndex = 0;
  let charIndex   = 0;
  let isDeleting  = false;

  // Speed settings (ms)
  const TYPE_SPEED   = 90;
  const DELETE_SPEED = 50;
  const PAUSE_AFTER  = 1800;  // pause after full phrase appears
  const PAUSE_BEFORE = 400;   // pause before typing next phrase

  function type() {
    const currentPhrase = phrases[phraseIndex];

    if (!isDeleting) {
      // Add next character
      typedEl.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;

      if (charIndex === currentPhrase.length) {
        // Full phrase typed — pause then start deleting
        isDeleting = true;
        setTimeout(type, PAUSE_AFTER);
        return;
      }
    } else {
      // Remove last character
      typedEl.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {
        // Fully erased — move to next phrase
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(type, PAUSE_BEFORE);
        return;
      }
    }

    setTimeout(type, isDeleting ? DELETE_SPEED : TYPE_SPEED);
  }

  // Small delay before first typing starts
  setTimeout(type, 800);
})();


/* ─────────────────────────────────────────
   6. ANIMATED STAT COUNTERS
   Counts up numbers when they scroll into view
───────────────────────────────────────── */
(function initStatCounters() {
  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statNumbers.length) return;

  function animateCounter(el) {
    const target   = parseInt(el.dataset.target, 10);
    const duration = 1600; // ms
    const stepTime = 16;   // ~60fps
    const steps    = duration / stepTime;
    const increment = target / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        el.textContent = target;
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current);
      }
    }, stepTime);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  statNumbers.forEach(el => observer.observe(el));
})();


/* ─────────────────────────────────────────
   7. SERVICE CARD 3D TILT EFFECT
   Cards tilt based on mouse position
   within the card, giving a parallax feel
───────────────────────────────────────── */
(function initTiltEffect() {
  const tiltCards = document.querySelectorAll('[data-tilt]');
  if (!tiltCards.length) return;

  // Skip on touch devices — tilt is mouse-only
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const MAX_TILT = 10; // degrees
  const SCALE    = 1.03;

  tiltCards.forEach(card => {
    card.addEventListener('mousemove', handleTilt);
    card.addEventListener('mouseleave', resetTilt);
  });

  function handleTilt(e) {
    const rect   = this.getBoundingClientRect();
    const centerX = rect.left + rect.width  / 2;
    const centerY = rect.top  + rect.height / 2;

    // Normalise mouse position to -1..1
    const normX = (e.clientX - centerX) / (rect.width  / 2);
    const normY = (e.clientY - centerY) / (rect.height / 2);

    // Invert Y so moving up tilts top towards viewer
    const rotateX =  normY * -MAX_TILT;
    const rotateY =  normX *  MAX_TILT;

    this.style.transform = `
      perspective(800px)
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      scale3d(${SCALE},${SCALE},${SCALE})
    `;
    this.style.transition = 'transform 0.1s ease';
  }

  function resetTilt() {
    this.style.transform  = 'perspective(800px) rotateX(0) rotateY(0) scale3d(1,1,1)';
    this.style.transition = 'transform 0.5s ease';
  }
})();


/* ─────────────────────────────────────────
   8. PORTFOLIO FILTER
   Filters .portfolio-item cards by their
   data-category attribute
───────────────────────────────────────── */
(function initPortfolioFilter() {
  const filterBtns  = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filter = btn.dataset.filter;

      // Show/hide items with a fade-scale animation
      portfolioItems.forEach(item => {
        const matches = filter === 'all' || item.dataset.category === filter;

        if (matches) {
          item.classList.remove('hidden');
          // Small stagger so items don't all appear at once
          item.style.animation = 'fadeInUp 0.4s ease forwards';
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // Define the fadeInUp animation dynamically for filter transitions
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(styleEl);
})();


/* ─────────────────────────────────────────
   9. TESTIMONIAL SLIDER
   Auto-advances and supports prev/next buttons
   and dot navigation
───────────────────────────────────────── */
(function initTestimonialSlider() {
  const track    = document.getElementById('testimonial-track');
  const prevBtn  = document.getElementById('prev-btn');
  const nextBtn  = document.getElementById('next-btn');
  const dotsWrap = document.getElementById('slider-dots');

  if (!track) return;

  const slides = track.querySelectorAll('.testimonial-card');
  const count  = slides.length;
  let current  = 0;
  let autoTimer;

  // ── Build dot indicators ──
  slides.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.classList.add('dot');
    dot.setAttribute('role', 'listitem');
    dot.setAttribute('aria-label', `Testimonial ${i + 1}`);
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const dots = dotsWrap.querySelectorAll('.dot');

  // ── Navigate to a slide index ──
  function goTo(index) {
    current = (index + count) % count; // wrap around
    track.style.transform = `translateX(-${current * 100}%)`;

    // Update dots
    dots.forEach((d, i) => d.classList.toggle('active', i === current));

    resetAutoPlay();
  }

  function goNext() { goTo(current + 1); }
  function goPrev() { goTo(current - 1); }

  prevBtn.addEventListener('click', goPrev);
  nextBtn.addEventListener('click', goNext);

  // ── Keyboard navigation ──
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  goPrev();
    if (e.key === 'ArrowRight') goNext();
  });

  // ── Auto-advance every 5s ──
  function startAutoPlay() {
    autoTimer = setInterval(goNext, 5000);
  }

  function resetAutoPlay() {
    clearInterval(autoTimer);
    startAutoPlay();
  }

  startAutoPlay();

  // ── Touch/swipe support ──
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? goNext() : goPrev();
    }
  }, { passive: true });
})();


/* ─────────────────────────────────────────
   10. CONTACT FORM VALIDATION
   Real-time + on-submit validation with
   detailed error messages and a fake
   submission success state
───────────────────────────────────────── */
(function initContactForm() {
  const form       = document.getElementById('contact-form');
  if (!form) return;

  const submitBtn  = document.getElementById('submit-btn');
  const btnText    = submitBtn.querySelector('.btn-text');
  const btnSpinner = submitBtn.querySelector('.btn-spinner');
  const feedback   = document.getElementById('form-feedback');

  // ── Validation rules ──
  const validators = {
    name: {
      validate: v => v.trim().length >= 2,
      message:  'Please enter your full name (at least 2 characters).'
    },
    email: {
      validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message:  'Please enter a valid email address.'
    },
    message: {
      validate: v => v.trim().length >= 20,
      message:  'Please describe your project (at least 20 characters).'
    }
  };

  // ── Show error for a field ──
  function showError(input, message) {
    const group = input.closest('.form-group');
    const errorEl = group.querySelector('.field-error');
    input.classList.add('error');
    input.classList.remove('success');
    if (errorEl) errorEl.textContent = message;
  }

  // ── Clear error for a field ──
  function showSuccess(input) {
    const group = input.closest('.form-group');
    const errorEl = group.querySelector('.field-error');
    input.classList.remove('error');
    input.classList.add('success');
    if (errorEl) errorEl.textContent = '';
  }

  // ── Validate a single field ──
  function validateField(input) {
    const rule = validators[input.name];
    if (!rule) return true; // No rule = always valid

    if (rule.validate(input.value)) {
      showSuccess(input);
      return true;
    } else {
      showError(input, rule.message);
      return false;
    }
  }

  // ── Real-time validation on blur ──
  Object.keys(validators).forEach(name => {
    const input = form.elements[name];
    if (!input) return;

    // Validate on leaving the field
    input.addEventListener('blur', () => validateField(input));

    // Clear error as user types
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        validateField(input);
      }
    });
  });

  // ── Form submission ──
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    // Validate all required fields
    let isValid = true;
    Object.keys(validators).forEach(name => {
      const input = form.elements[name];
      if (input && !validateField(input)) {
        isValid = false;
      }
    });

    if (!isValid) {
      // Focus the first error field for accessibility
      const firstError = form.querySelector('.error');
      if (firstError) firstError.focus();
      return;
    }

    // ── Fake async submission (replace with real fetch/API call) ──
    setSubmitting(true);

    try {
      // Simulate network request
      await new Promise(resolve => setTimeout(resolve, 1800));

      // 90% chance of success (demo purposes)
      const success = Math.random() > 0.1;

      if (success) {
        showFeedback(
          '✓ Message sent! We\'ll be in touch within 24 hours.',
          'success'
        );
        form.reset();
        // Remove success styling from fields after reset
        form.querySelectorAll('input, textarea').forEach(el => {
          el.classList.remove('success', 'error');
        });
      } else {
        throw new Error('Server error');
      }
    } catch {
      showFeedback(
        '✗ Something went wrong. Please try again or email us directly.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  });

  // ── Toggle loading state on submit button ──
  function setSubmitting(loading) {
    submitBtn.disabled = loading;
    btnText.textContent = loading ? 'Sending…' : 'Send Message';
    btnSpinner.hidden = !loading;
  }

  // ── Show form-level feedback message ──
  function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = `form-feedback ${type}`;
    feedback.removeAttribute('hidden');

    // Auto-hide after 6s
    setTimeout(() => {
      feedback.setAttribute('hidden', '');
      feedback.className = 'form-feedback';
    }, 6000);
  }
})();


/* ─────────────────────────────────────────
   11. BACK-TO-TOP BUTTON
   Shows after scrolling 400px,
   scrolls to top on click
───────────────────────────────────────── */
(function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.removeAttribute('hidden');
    } else {
      btn.setAttribute('hidden', '');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ─────────────────────────────────────────
   12. FOOTER YEAR
   Automatically keeps copyright year current
───────────────────────────────────────── */
(function setFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
})();
