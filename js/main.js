/**
 * IN-NEED Coming Soon — Framer Motion (motion.dev) Animations & Mobile/Desktop Micro-Interactions
 */

const EASE_SPRING = [0.22, 1, 0.36, 1];
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let motionLib = null;

async function loadMotion() {
  try {
    motionLib = await import('https://cdn.jsdelivr.net/npm/motion@11.15.0/+esm');
  } catch {
    motionLib = null;
  }
}

function animateEl(target, keyframes, options = {}) {
  const elements =
    typeof target === 'string'
      ? Array.from(document.querySelectorAll(target))
      : target instanceof Element
        ? [target]
        : Array.from(target || []);

  if (!elements.length) return;

  if (prefersReducedMotion) {
    elements.forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  if (motionLib && typeof motionLib.animate === 'function') {
    const duration = options.duration ?? 0.6;
    const delay = options.delay ?? 0;
    const ease = options.ease ?? EASE_SPRING;
    const repeat = options.repeat ?? 0;

    return motionLib.animate(elements, keyframes, {
      duration,
      delay,
      ease,
      repeat,
    });
  }

  const durationMs = (options.duration ?? 0.6) * 1000;
  const iterations = options.repeat === Infinity ? Infinity : 1;

  elements.forEach((el, index) => {
    const delayMs =
      typeof options.delay === 'function'
        ? options.delay(index) * 1000
        : (options.delay ?? 0) * 1000;

    el.animate(buildWaapiKeyframes(keyframes), {
      duration: durationMs,
      delay: delayMs,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
      iterations,
    });
  });
}

function buildWaapiKeyframes(kf) {
  const keys = Object.keys(kf);
  const length = Math.max(...keys.map((k) => (Array.isArray(kf[k]) ? kf[k].length : 1)));
  const frames = [];

  for (let i = 0; i < length; i++) {
    const frame = {};
    const transforms = [];

    if (kf.x !== undefined) {
      const val = Array.isArray(kf.x) ? kf.x[Math.min(i, kf.x.length - 1)] : kf.x;
      transforms.push(`translateX(${typeof val === 'number' ? `${val}px` : val})`);
    }
    if (kf.y !== undefined) {
      const val = Array.isArray(kf.y) ? kf.y[Math.min(i, kf.y.length - 1)] : kf.y;
      transforms.push(`translateY(${typeof val === 'number' ? `${val}px` : val})`);
    }
    if (kf.scale !== undefined) {
      const val = Array.isArray(kf.scale) ? kf.scale[Math.min(i, kf.scale.length - 1)] : kf.scale;
      transforms.push(`scale(${val})`);
    }
    if (kf.scaleX !== undefined) {
      const val = Array.isArray(kf.scaleX) ? kf.scaleX[Math.min(i, kf.scaleX.length - 1)] : kf.scaleX;
      transforms.push(`scaleX(${val})`);
    }
    if (transforms.length) {
      frame.transform = transforms.join(' ');
    }
    if (kf.opacity !== undefined) {
      frame.opacity = Array.isArray(kf.opacity)
        ? kf.opacity[Math.min(i, kf.opacity.length - 1)]
        : kf.opacity;
    }

    frames.push(frame);
  }
  return frames;
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadMotion();

  initNavbarScroll();
  initScrollProgress();
  initHeroEntrance();
  initAmbientFloat();
  initHeroTiltAndScrollParallax();
  initLiveSnapshotRotator();
  initAudienceTabsWithMotionPill();
  initScrollAnimations();
  initCardSpotlightsAndTapFeedback();
  updateYear();
});

function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const toggleScrolled = () => {
    navbar.classList.toggle('navbar-scrolled', window.scrollY > 12);
  };

  toggleScrolled();
  window.addEventListener('scroll', toggleScrolled, { passive: true });
}

function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar || prefersReducedMotion) return;

  if (motionLib && typeof motionLib.scroll === 'function') {
    motionLib.scroll((progress) => {
      bar.style.transform = `scaleX(${progress})`;
    });
    return;
  }

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${progress})`;
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initHeroEntrance() {
  if (prefersReducedMotion) {
    const underline = document.getElementById('hero-underline');
    if (underline) underline.style.transform = 'scaleX(1)';
    return;
  }

  const staggerEls = Array.from(document.querySelectorAll('[data-hero-stagger]'));
  const heroCard = document.querySelector('[data-hero-card]');
  const underline = document.getElementById('hero-underline');

  staggerEls.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(18px)';
  });

  if (heroCard) {
    heroCard.style.opacity = '0';
    heroCard.style.transform = 'translateY(22px) scale(0.97)';
  }

  const delayFn =
    motionLib && typeof motionLib.stagger === 'function'
      ? motionLib.stagger(0.085, { startDelay: 0.05 })
      : (i) => 0.05 + i * 0.085;

  animateEl(
    staggerEls,
    { opacity: [0, 1], y: [18, 0] },
    { duration: 0.65, delay: delayFn, ease: EASE_SPRING }
  );

  if (heroCard) {
    animateEl(
      heroCard,
      { opacity: [0, 1], y: [22, 0], scale: [0.97, 1] },
      { duration: 0.78, delay: 0.16, ease: EASE_SPRING }
    );
  }

  if (underline) {
    animateEl(
      underline,
      { scaleX: [0, 1] },
      { duration: 0.75, delay: 0.42, ease: EASE_SPRING }
    );
  }
}

function initAmbientFloat() {
  if (prefersReducedMotion) return;

  const logoBox = document.getElementById('logo-float-box');
  const heroHalo = document.getElementById('hero-halo');
  const glowGold = document.getElementById('banner-glow-gold');
  const glowBlue = document.getElementById('banner-glow-blue');
  const brandDot = document.querySelector('.brand-i-dot');

  if (logoBox) {
    animateEl(
      logoBox,
      { y: [0, -7, 0] },
      { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
    );
  }

  if (heroHalo) {
    animateEl(
      heroHalo,
      { scale: [1, 1.045, 1], opacity: [0.68, 0.94, 0.68] },
      { duration: 6.4, repeat: Infinity, ease: 'easeInOut' }
    );
  }

  if (glowGold) {
    animateEl(
      glowGold,
      { x: [0, -16, 0], y: [0, 12, 0], scale: [1, 1.07, 1] },
      { duration: 8, repeat: Infinity, ease: 'easeInOut' }
    );
  }

  if (glowBlue) {
    animateEl(
      glowBlue,
      { x: [0, 14, 0], y: [0, -12, 0], scale: [1, 1.05, 1] },
      { duration: 9, repeat: Infinity, ease: 'easeInOut' }
    );
  }

  if (brandDot) {
    animateEl(
      brandDot,
      { scale: [1, 1.18, 1] },
      { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
    );
  }
}

function initHeroTiltAndScrollParallax() {
  if (prefersReducedMotion) return;

  const wrapper = document.getElementById('hero-tilt-wrapper');
  const card = document.getElementById('hero-tilt-card');
  if (!wrapper || !card) return;

  // Desktop 3D pointer tilt
  let rafId = null;
  wrapper.addEventListener('mousemove', (event) => {
    const rect = wrapper.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;

    const rotateY = relX * 7;
    const rotateX = -relY * 7;

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      card.style.transition = 'transform 0.16s ease-out';
      card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });
  });

  wrapper.addEventListener('mouseleave', () => {
    if (rafId) cancelAnimationFrame(rafId);
    card.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });

  // Subtle mobile & desktop scroll parallax on the hero showcase wrapper
  if (motionLib && typeof motionLib.scroll === 'function') {
    motionLib.scroll(
      (progress) => {
        const yShift = Math.min(20, progress * 36);
        wrapper.style.transform = `translateY(${yShift.toFixed(1)}px)`;
      },
      { target: wrapper, offset: ['start start', 'end start'] }
    );
  }
}

function initLiveSnapshotRotator() {
  const pill = document.getElementById('live-ticker-pill');
  const textEl = document.getElementById('snapshot-rotator');
  if (!pill || !textEl) return;

  const snapshots = [
    { pill: 'QR Digital ID', text: 'Verified Worker Checked In · Punctuality 99%' },
    { pill: 'NCC / NSS Priority', text: 'Student Volunteer Assigned · Corporate Event' },
    { pill: 'Verified Specialist', text: 'Advocate & Counselor Portfolios Ready' },
    { pill: 'In-App SOS Safety', text: 'Live Location Guard Active · Real-Time Updates' },
  ];

  let index = 0;

  setInterval(() => {
    index = (index + 1) % snapshots.length;
    const next = snapshots[index];

    if (prefersReducedMotion) {
      pill.textContent = next.pill;
      textEl.textContent = next.text;
      return;
    }

    animateEl([pill, textEl], { opacity: [1, 0], y: [0, -4] }, { duration: 0.22 });

    setTimeout(() => {
      pill.textContent = next.pill;
      textEl.textContent = next.text;
      animateEl([pill, textEl], { opacity: [0, 1], y: [5, 0] }, { duration: 0.32 });
    }, 220);
  }, 3600);
}

function initAudienceTabsWithMotionPill() {
  const tabs = document.querySelectorAll('.audience-tab');
  const pillBg = document.getElementById('audience-pill-bg');
  const clientPanel = document.getElementById('panel-clients');
  const talentPanel = document.getElementById('panel-talent');

  if (!tabs.length || !clientPanel || !talentPanel) return;

  const movePillToTab = (tab, animate = true) => {
    if (!pillBg || !tab) return;
    const leftOffset = tab.offsetLeft - 4;
    const width = tab.offsetWidth;

    if (!animate || prefersReducedMotion) {
      pillBg.style.width = `${width}px`;
      pillBg.style.transform = `translateX(${leftOffset}px)`;
      return;
    }

    if (motionLib && typeof motionLib.animate === 'function') {
      motionLib.animate(
        pillBg,
        { x: leftOffset, width },
        { duration: 0.36, ease: EASE_SPRING }
      );
    } else {
      pillBg.style.transition =
        'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), width 0.36s cubic-bezier(0.22, 1, 0.36, 1)';
      pillBg.style.width = `${width}px`;
      pillBg.style.transform = `translateX(${leftOffset}px)`;
    }
  };

  const initialActive = document.querySelector('.audience-tab.active');
  if (initialActive) {
    requestAnimationFrame(() => movePillToTab(initialActive, false));
  }
  window.addEventListener('resize', () => {
    const current = document.querySelector('.audience-tab.active');
    if (current) movePillToTab(current, false);
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (tab.classList.contains('active')) return;

      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      movePillToTab(tab, true);

      const target = tab.dataset.audience;
      const showPanel = target === 'clients' ? clientPanel : talentPanel;
      const hidePanel = target === 'clients' ? talentPanel : clientPanel;

      hidePanel.classList.add('hidden');
      showPanel.classList.remove('hidden');

      const cards = showPanel.querySelectorAll('.spotlight-card');
      const delayFn =
        motionLib && typeof motionLib.stagger === 'function'
          ? motionLib.stagger(0.075)
          : (i) => i * 0.075;

      animateEl(
        cards,
        { opacity: [0, 1], y: [14, 0], scale: [0.98, 1] },
        { duration: 0.45, delay: delayFn, ease: EASE_SPRING }
      );
    });
  });
}

function initScrollAnimations() {
  if (prefersReducedMotion) return;

  const fadeHeaders = Array.from(document.querySelectorAll('[data-scroll-fade]'));
  const staggerGroups = Array.from(document.querySelectorAll('[data-stagger-group]'));

  fadeHeaders.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(16px)';
  });

  staggerGroups.forEach((group) => {
    group.querySelectorAll('[data-stagger-item]').forEach((item) => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(18px) scale(0.97)';
    });
  });

  const animateGroupItems = (group) => {
    const items = group.querySelectorAll('[data-stagger-item]');
    const badges = group.querySelectorAll('.badge-pop');
    const delayFn =
      motionLib && typeof motionLib.stagger === 'function'
        ? motionLib.stagger(0.08)
        : (i) => i * 0.08;

    animateEl(
      items,
      { opacity: [0, 1], y: [18, 0], scale: [0.97, 1] },
      { duration: 0.55, delay: delayFn, ease: EASE_SPRING }
    );

    if (badges.length) {
      animateEl(
        badges,
        { scale: [0.8, 1.08, 1] },
        { duration: 0.5, delay: delayFn, ease: EASE_SPRING }
      );
    }
  };

  if (motionLib && typeof motionLib.inView === 'function') {
    fadeHeaders.forEach((el) => {
      motionLib.inView(
        el,
        () => {
          animateEl(el, { opacity: [0, 1], y: [16, 0] }, { duration: 0.55 });
        },
        { amount: 0.18 }
      );
    });

    staggerGroups.forEach((group) => {
      motionLib.inView(
        group,
        () => animateGroupItems(group),
        { amount: 0.12 }
      );
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;

        if (target.hasAttribute('data-scroll-fade')) {
          animateEl(target, { opacity: [0, 1], y: [16, 0] }, { duration: 0.55 });
        } else if (target.hasAttribute('data-stagger-group')) {
          animateGroupItems(target);
        }
        observer.unobserve(target);
      });
    },
    { threshold: 0.12 }
  );

  fadeHeaders.forEach((el) => observer.observe(el));
  staggerGroups.forEach((el) => observer.observe(el));
}

function initCardSpotlightsAndTapFeedback() {
  if (prefersReducedMotion) return;

  // Desktop cursor spotlight + Mobile tap spotlight
  const cards = document.querySelectorAll('.spotlight-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
    });

    card.addEventListener('pointerdown', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
      card.classList.add('is-tapped');
      setTimeout(() => card.classList.remove('is-tapped'), 380);
    });
  });

  // Tactile spring press micro-animation on both mobile & desktop
  const pressables = document.querySelectorAll('.pressable');
  pressables.forEach((el) => {
    el.addEventListener('pointerdown', () => {
      animateEl(el, { scale: 0.975 }, { duration: 0.12, ease: EASE_SPRING });
    });

    const release = () => {
      animateEl(el, { scale: 1 }, { duration: 0.32, ease: EASE_SPRING });
    };

    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('pointerleave', release);
  });
}

function updateYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
