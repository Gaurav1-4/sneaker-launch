/* ============================================================
   SNEAKER LAUNCH — Premium Interactive Landing Page
   Nike × Apple aesthetic · GSAP + ScrollTrigger · 60 fps
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // ── Register GSAP Plugin ──────────────────────────────────
  gsap.registerPlugin(ScrollTrigger);

  // ── Product Data ──────────────────────────────────────────
  const products = [
    {
      id: 'green',
      name: 'AIR JORDAN FUTURE SERIES',
      subtitle: 'NEON STRIKE EDITION',
      price: '$249',
      originalPrice: '$299',
      description:
        'Engineered for the next generation of athletes. Featuring revolutionary Air cushioning technology with adaptive response foam for unmatched comfort and explosive energy return.',
      image: 'assets/sneaker-green.png',
      accent: '#39FF14',
      accentRgb: '57, 255, 20',
    },
    {
      id: 'blue',
      name: 'AIR MAX VELOCITY PRO',
      subtitle: 'OCEAN SURGE EDITION',
      price: '$279',
      originalPrice: '$329',
      description:
        'Dive into performance with hydrodynamic mesh technology. Ultra-lightweight construction meets deep cushioning for athletes who push boundaries.',
      image: 'assets/sneaker-blue.png',
      accent: '#00A6FF',
      accentRgb: '0, 166, 255',
    },
    {
      id: 'gray',
      name: 'PHANTOM STEALTH RUNNER',
      subtitle: 'SHADOW SERIES',
      price: '$219',
      originalPrice: '$269',
      description:
        'Invisible performance. Stealth-engineered with noise-canceling sole technology and whisper-light materials for the silent competitor.',
      image: 'assets/sneaker-gray.png',
      accent: '#9CA3AF',
      accentRgb: '156, 163, 175',
    },
    {
      id: 'red',
      name: 'BLAZE ELITE RACER',
      subtitle: 'CRIMSON FURY EDITION',
      price: '$299',
      originalPrice: '$349',
      description:
        'Born from fire. Thermodynamic heat-dispersing mesh with explosive carbon fiber plate technology for race-day dominance.',
      image: 'assets/sneaker-red.png',
      accent: '#FF2D55',
      accentRgb: '255, 45, 85',
    },
  ];

  // ── State ─────────────────────────────────────────────────
  let savedTheme = localStorage.getItem('sneaker_theme') || 'green';
  let initialIndex = products.findIndex((p) => p.id === savedTheme);
  if (initialIndex === -1) initialIndex = 0;
  
  let currentProduct = initialIndex;
  let isSwitching = false;
  let autoSwitchTimer;

  // Set initial theme on load
  document.documentElement.setAttribute('data-theme', products[currentProduct].id);

  // ── Cached DOM Refs ───────────────────────────────────────
  const loader = document.querySelector('.loader');
  const navbar = document.querySelector('.navbar');
  const menuToggle = document.querySelector('.menu-toggle');
  const navbarMenu = document.querySelector('.navbar-menu');
  const heroSection = document.querySelector('.hero');
  const heroShoe = document.querySelector('.hero-shoe');
  const heroTitle = document.querySelector('.hero-title');
  const heroSubtitle = document.querySelector('.hero-subtitle');
  const heroPrice = document.getElementById('hero-price');
  const heroOriginalPrice = document.getElementById('hero-original-price');
  const heroDescription = document.querySelector('.hero-description');
  const productThumbs = document.querySelectorAll('.product-thumb');
  const colorDots = document.querySelectorAll('.color-dot');
  const canvas = document.getElementById('particle-canvas');

  // ── Utility: Debounce ─────────────────────────────────────
  function debounce(fn, ms) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  /* ==========================================================
     1. LOADING SCREEN
     ========================================================== */
  const loadStart = Date.now();
  const MIN_LOAD_MS = 1500;

  function hideLoader() {
    if (!loader) return;
    const elapsed = Date.now() - loadStart;
    const remaining = Math.max(0, MIN_LOAD_MS - elapsed);

    setTimeout(() => {
      loader.classList.add('hidden');

      const onEnd = () => {
        loader.style.display = 'none';
        loader.removeEventListener('transitionend', onEnd);
        playHeroEntrance();
      };
      loader.addEventListener('transitionend', onEnd);

      // Fallback if no CSS transition fires
      setTimeout(() => {
        if (loader.style.display !== 'none') {
          loader.style.display = 'none';
          playHeroEntrance();
        }
      }, 1200);
    }, remaining);
  }

  window.addEventListener('load', hideLoader);

  /* ==========================================================
     2. NAVBAR SCROLL EFFECT
     ========================================================== */
  let lastScrollY = 0;
  let ticking = false;

  function onScroll() {
    lastScrollY = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(() => {
        if (!navbar) { ticking = false; return; }
        navbar.classList.toggle('scrolled', lastScrollY > 50);
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu toggle
  if (menuToggle && navbarMenu) {
    menuToggle.addEventListener('click', () => {
      navbarMenu.classList.toggle('active');
    });
  }

  /* ==========================================================
     3. PARTICLE SYSTEM
     ========================================================== */
  const particleState = { accent: products[0].accent, particles: [] };

  function initParticles() {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const PARTICLE_COUNT = 60;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', debounce(resize, 200));

    // Create particles
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particleState.particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1,
        speedX: (Math.random() - 0.5) * 0.6,   // -0.3 to 0.3
        speedY: -(Math.random() * 0.3 + 0.2),   // -0.2 to -0.5
        opacity: Math.random() * 0.4 + 0.1,
        color: particleState.accent,
        targetColor: particleState.accent,
      });
    }

    function hexToRgb(hex) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return { r, g, b };
    }

    function lerpColor(current, target, t) {
      const c = hexToRgb(current);
      const tg = hexToRgb(target);
      const r = Math.round(c.r + (tg.r - c.r) * t);
      const g = Math.round(c.g + (tg.g - c.g) * t);
      const b = Math.round(c.b + (tg.b - c.b) * t);
      return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particleState.particles) {
        // Smooth color transition
        if (p.color !== p.targetColor) {
          p.color = lerpColor(p.color, p.targetColor, 0.04);
          // Snap when close enough
          const diff =
            Math.abs(hexToRgb(p.color).r - hexToRgb(p.targetColor).r) +
            Math.abs(hexToRgb(p.color).g - hexToRgb(p.targetColor).g) +
            Math.abs(hexToRgb(p.color).b - hexToRgb(p.targetColor).b);
          if (diff < 6) p.color = p.targetColor;
        }

        // Update position
        p.x += p.speedX;
        p.y += p.speedY;

        // Wrap around edges
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Draw with glow
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.shadowBlur = p.size * 4;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      requestAnimationFrame(animate);
    }

    animate();
  }

  function updateParticleColors(newAccent) {
    particleState.accent = newAccent;
    for (const p of particleState.particles) {
      p.targetColor = newAccent;
    }
  }

  initParticles();

  /* ==========================================================
     4. MOUSE PARALLAX ON HERO SHOE
     ========================================================== */
  let mouseX = 0;
  let mouseY = 0;
  let parallaxRaf = null;

  function onMouseMove(e) {
    if (window.innerWidth <= 1024) return;
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!parallaxRaf) {
      parallaxRaf = requestAnimationFrame(applyParallax);
    }
  }

  function applyParallax() {
    parallaxRaf = null;
    if (!heroSection || !heroShoe || window.innerWidth <= 1024) return;

    const rect = heroSection.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const moveX = (mouseX - centerX) / 30;
    const moveY = (mouseY - centerY) / 30;

    heroShoe.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
  }

  if (heroSection) {
    heroSection.addEventListener('mousemove', onMouseMove, { passive: true });
    heroSection.addEventListener('mouseleave', () => {
      if (heroShoe) {
        gsap.to(heroShoe, { x: 0, y: 0, duration: 0.6, ease: 'power2.out', clearProps: 'transform' });
      }
    });
  }

  /* ==========================================================
     5. PRODUCT SWITCHING
     ========================================================== */
  function switchProduct(index) {
    if (index === currentProduct || isSwitching) return;
    if (index < 0 || index >= products.length) return;
    isSwitching = true;

    const product = products[index];
    const shoeImg = heroShoe?.querySelector('img') || heroShoe;

    // ── Phase 1: Animate Out ──────────────────────────────
    if (heroShoe) heroShoe.classList.add('transitioning-out');

    setTimeout(() => {
      // ── Phase 2: Swap Content ─────────────────────────────
      if (shoeImg) {
        if (shoeImg.tagName === 'IMG') {
          shoeImg.src = product.image;
          shoeImg.alt = product.name;
        } else {
          const img = shoeImg.querySelector('img');
          if (img) {
            img.src = product.image;
            img.alt = product.name;
          }
        }
      }

      // Split name into two lines for the hero title layout
      const nameParts = product.name.split(' ');
      const midpoint = Math.ceil(nameParts.length / 2);
      const line1 = nameParts.slice(0, midpoint).join(' ');
      const line2 = nameParts.slice(midpoint).join(' ');
      if (heroTitle) heroTitle.innerHTML = `${line1}<br><span>${line2}</span>`;
      if (heroSubtitle) heroSubtitle.textContent = product.subtitle;
      if (heroPrice) heroPrice.textContent = product.price;
      if (heroOriginalPrice) heroOriginalPrice.textContent = product.originalPrice;
      if (heroDescription) heroDescription.textContent = product.description;

      // Update supporting visuals
      const scrollZoomImg = document.getElementById('scroll-zoom-img');
      if (scrollZoomImg) scrollZoomImg.src = product.image;
      const techVisualImg = document.querySelector('.tech-visual img');
      if (techVisualImg) techVisualImg.src = product.image;

      // Theme — update on <html> element where data-theme is defined
      document.documentElement.setAttribute('data-theme', product.id);
      localStorage.setItem('sneaker_theme', product.id);

      // Active states — thumbnails
      productThumbs.forEach((thumb, i) => {
        thumb.classList.toggle('active', i === index);
      });

      // Active states — color dots
      colorDots.forEach((dot) => {
        dot.classList.toggle('active', dot.dataset.color === product.id);
      });

      // Update particles
      updateParticleColors(product.accent);

      // ── Phase 3: Animate In ─────────────────────────────
      if (heroShoe) {
        heroShoe.classList.remove('transitioning-out');
        heroShoe.classList.add('transitioning-in');
      }

      setTimeout(() => {
        if (heroShoe) heroShoe.classList.remove('transitioning-in');
        isSwitching = false;
      }, 400);

      currentProduct = index;
    }, 400);
  }

  // ── Auto Switcher ─────────────────────────────────────────
  function startAutoSwitch() {
    clearInterval(autoSwitchTimer);
    autoSwitchTimer = setInterval(() => {
      // Only auto-switch if there is more than 1 product
      if (products.length <= 1) return;
      const nextIndex = (currentProduct + 1) % products.length;
      switchProduct(nextIndex);
    }, 5000);
  }

  function resetAutoSwitch() {
    startAutoSwitch();
  }

  // Thumbnail click handlers
  productThumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => {
      switchProduct(i);
      resetAutoSwitch();
    });
  });

  // Color dot click handlers
  colorDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const colorId = dot.dataset.color;
      const idx = products.findIndex((p) => p.id === colorId);
      if (idx !== -1) switchProduct(idx);
    });
  });



  /* ==========================================================
     6. GSAP SCROLL ANIMATIONS
     ========================================================== */

  // ── 7a. Scroll Zoom Effect ────────────────────────────────
  const zoomSection = document.querySelector('.scroll-zoom-section');
  const zoomShoe = document.querySelector('.scroll-zoom-shoe');
  const zoomImg = zoomShoe?.querySelector('img');

  if (zoomSection && zoomShoe && zoomImg) {
    gsap.to(zoomImg, {
      scale: 2.5,
      y: -100,
      ease: 'none',
      scrollTrigger: {
        trigger: zoomSection,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
        pin: zoomShoe,
      },
    });
  }

  // ── 7b. Feature Cards ────────────────────────────────────
  const featureCards = gsap.utils.toArray('.feature-card');
  if (featureCards.length) {
    gsap.from(featureCards, {
      y: 60,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.features-grid',
        start: 'top 80%',
      },
    });
  }

  // ── 7c. Section Titles ───────────────────────────────────
  gsap.utils.toArray('.section-title').forEach((title) => {
    gsap.from(title, {
      y: 40,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: title,
        start: 'top 85%',
      },
    });
  });

  // ── 7d. Showcase Cards ───────────────────────────────────
  const showcaseCards = gsap.utils.toArray('.showcase-card');
  if (showcaseCards.length) {
    gsap.from(showcaseCards, {
      y: 60,
      opacity: 0,
      scale: 0.95,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.showcase-grid',
        start: 'top 80%',
      },
    });
  }

  // ── 7e. Tech Stats ───────────────────────────────────────
  const techStats = gsap.utils.toArray('.tech-stat');
  if (techStats.length) {
    gsap.from(techStats, {
      y: 40,
      opacity: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.tech-stats',
        start: 'top 85%',
      },
    });
  }

  // ── 7f. Tech Visual ──────────────────────────────────────
  const techVisualImg = document.querySelector('.tech-visual img');
  if (techVisualImg) {
    gsap.from(techVisualImg, {
      scale: 0.8,
      opacity: 0,
      rotation: -10,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.tech-visual',
        start: 'top 75%',
      },
    });
  }

  // ── 7g. Testimonial Cards ────────────────────────────────
  const testimonialCards = gsap.utils.toArray('.testimonial-card');
  if (testimonialCards.length) {
    gsap.from(testimonialCards, {
      y: 40,
      opacity: 0,
      duration: 0.7,
      stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.testimonials-grid',
        start: 'top 80%',
      },
    });
  }

  // ── 7h. CTA Section ──────────────────────────────────────
  const ctaSection = document.querySelector('.cta-section');
  if (ctaSection) {
    const ctaTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.cta-section',
        start: 'top 70%',
      },
    });

    ctaTl
      .from('.cta-title', { y: 40, opacity: 0, duration: 0.7, ease: 'power3.out' })
      .from('.cta-subtitle', { y: 30, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
      .from('.cta-buttons', { y: 20, opacity: 0, duration: 0.5, ease: 'power3.out' }, '-=0.3');
  }

  // ── 7i. Hero Content on Load ─────────────────────────────
  function playHeroEntrance() {
    if (!document.querySelector('.hero')) return; // Skip if no hero section on this page

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (document.querySelector('.hero-subtitle')) {
      tl.from('.hero-subtitle', { y: 30, opacity: 0, duration: 0.6, delay: 0.2 });
    }
    if (document.querySelector('.hero-title')) tl.from('.hero-title', { y: 40, opacity: 0, duration: 0.7 }, '-=0.35');
    if (document.querySelector('.hero-price')) tl.from('.hero-price', { y: 20, opacity: 0, duration: 0.5 }, '-=0.3');
    if (document.querySelector('.hero-description')) tl.from('.hero-description', { y: 20, opacity: 0, duration: 0.5 }, '-=0.25');
    if (document.querySelector('.hero-buttons')) tl.from('.hero-buttons', { y: 20, opacity: 0, duration: 0.5 }, '-=0.2');
    if (document.querySelector('.hero-shoe')) {
      tl.from(
        '.hero-shoe',
        { scale: 0.7, opacity: 0, rotation: -15, duration: 1, ease: 'back.out(1.7)' },
        '-=0.6'
      );
    }
    if (document.querySelector('.hero-right')) tl.from('.hero-right', { x: 40, opacity: 0, duration: 0.7 }, '-=0.7');
    if (document.querySelector('.product-nav-vertical')) tl.from('.product-nav-vertical', { x: 30, opacity: 0, duration: 0.6 }, '-=0.5');

    // Start auto-switcher after entrance
    setTimeout(startAutoSwitch, 2000);
  }

  /* ==========================================================
     8. SMOOTH SCROLL (NAVBAR LINKS)
     ========================================================== */
  document.querySelectorAll('.navbar-menu a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      const target = document.querySelector(targetId);
      if (!target) return;

      // Close mobile menu if open
      if (navbarMenu) navbarMenu.classList.remove('active');

      gsap.to(window, {
        scrollTo: { y: target, offsetY: 80 },
        duration: 1,
        ease: 'power3.inOut',
      });

      // Fallback if ScrollToPlugin is not loaded
      if (!gsap.plugins?.scrollTo) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ==========================================================
     9. GENERAL SCROLL REVEAL (IntersectionObserver)
     ========================================================== */
  const revealElements = document.querySelectorAll('.reveal');

  if (revealElements.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target); // one-shot
          }
        });
      },
      { threshold: 0.1 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ==========================================================
     10. WINDOW RESIZE CLEANUP
     ========================================================== */
  window.addEventListener(
    'resize',
    debounce(() => {
      ScrollTrigger.refresh();
    }, 250)
  );
});
