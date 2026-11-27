/* ═══════════════════════════════════════════════════════
   EG PORTFOLIO — script.js
   ═══════════════════════════════════════════════════════ */

'use strict';

/* ── Navbar scroll effect ── */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  updateActiveNavLink();
}, { passive: true });

/* ── Active nav link on scroll ── */
function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY  = window.scrollY + 100;

  sections.forEach(section => {
    const top    = section.offsetTop;
    const height = section.offsetHeight;
    const id     = section.getAttribute('id');
    const link   = document.querySelector(`.nav-link[href="#${id}"]`);

    if (link) {
      if (scrollY >= top && scrollY < top + height) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    }
  });
}

/* ── Hamburger / Mobile menu ── */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

// Close mobile menu on link click
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

/* ── Intersection Observer: Reveal animations ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger child reveals slightly
      const delay = parseFloat(entry.target.dataset.delay || 0);
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay * 1000);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

// Add staggered delays to groups of .reveal elements
document.querySelectorAll('.reveal').forEach((el, i) => {
  revealObserver.observe(el);
});

// Stagger siblings within the same parent
document.querySelectorAll('.skills-grid, .contact-links, .about-stats').forEach(parent => {
  parent.querySelectorAll('.reveal, .skill-card, .stat, .contact-link').forEach((child, i) => {
    child.dataset.delay = (i * 0.1).toFixed(1);
  });
});

/* ── Skill bar animation ── */
const skillBarObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const bars = entry.target.querySelectorAll('.skill-fill');
      bars.forEach((bar, i) => {
        const w = bar.dataset.w || 80;
        setTimeout(() => {
          bar.style.width = w + '%';
        }, i * 150 + 200);
      });
      skillBarObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const skillsSection = document.querySelector('.skills');
if (skillsSection) skillBarObserver.observe(skillsSection);

/* ── Gallery Filter Tabs ── */
const tabs    = document.querySelectorAll('.tab');
const items   = document.querySelectorAll('.gallery-item');
let currentFilter = 'all';

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const cat = tab.dataset.cat;
    if (cat === currentFilter) return;

    // Update active tab
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    currentFilter = cat;

    // Animate out then filter
    items.forEach(item => {
      const itemCat = item.dataset.cat;
      const visible = cat === 'all' || itemCat === cat;

      if (!visible) {
        item.style.opacity = '0';
        item.style.transform = 'scale(0.92)';
        setTimeout(() => { item.style.display = 'none'; }, 350);
      } else {
        item.style.display = '';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          });
        });
      }
    });
  });
});

// Init item transitions
items.forEach(item => {
  item.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
});

/* ── Lightbox ── */
const lightbox = document.getElementById('lightbox');
const lbImg    = document.getElementById('lbImg');
const lbClose  = document.getElementById('lbClose');
const lbPrev   = document.getElementById('lbPrev');
const lbNext   = document.getElementById('lbNext');

let currentImages = [];
let currentIndex  = 0;

function getVisibleImages() {
  return Array.from(document.querySelectorAll('.gallery-item'))
    .filter(item => item.style.display !== 'none')
    .map(item => item.querySelector('img'));
}

function openLightbox(imgEl) {
  currentImages = getVisibleImages();
  currentIndex  = currentImages.indexOf(imgEl);
  showLightboxImage(currentIndex);
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function showLightboxImage(idx) {
  lbImg.style.opacity = '0';
  setTimeout(() => {
    lbImg.src = currentImages[idx].src;
    lbImg.alt = currentImages[idx].alt;
    lbImg.style.opacity = '1';
  }, 150);
  currentIndex = idx;
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

// Click on gallery image to open
document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    const img = item.querySelector('img');
    openLightbox(img);
  });
});

lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

lbPrev.addEventListener('click', (e) => {
  e.stopPropagation();
  const prev = (currentIndex - 1 + currentImages.length) % currentImages.length;
  showLightboxImage(prev);
});

lbNext.addEventListener('click', (e) => {
  e.stopPropagation();
  const next = (currentIndex + 1) % currentImages.length;
  showLightboxImage(next);
});

// Keyboard navigation
document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')     closeLightbox();
  if (e.key === 'ArrowLeft')  lbPrev.click();
  if (e.key === 'ArrowRight') lbNext.click();
});

// Touch / swipe support for lightbox
let touchStartX = 0;
lightbox.addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].clientX;
}, { passive: true });

lightbox.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) {
    if (dx < 0) lbNext.click();
    else        lbPrev.click();
  }
}, { passive: true });

/* ── Contact form ── */
const sendBtn = document.getElementById('sendBtn');
if (sendBtn) {
  sendBtn.addEventListener('click', () => {
    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !message) {
      sendBtn.style.background = '#e74c3c';
      sendBtn.querySelector('span').textContent = 'Completa todos los campos';
      setTimeout(() => {
        sendBtn.style.background = '';
        sendBtn.querySelector('span').textContent = 'Enviar mensaje';
      }, 2500);
      return;
    }

    // Abre el cliente de correo con el mensaje listo para enviar
    const subject = encodeURIComponent('Contacto desde el portafolio — ' + name);
    const body    = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
    window.location.href = 'mailto:eremizdelgado@gmail.com?subject=' + subject + '&body=' + body;

    sendBtn.style.background = '#27ae60';
    sendBtn.querySelector('span').textContent = 'Abriendo tu correo…';
    setTimeout(() => {
      sendBtn.style.background = '';
      sendBtn.querySelector('span').textContent = 'Enviar mensaje';
    }, 3000);
  });
}

/* ── Smooth scroll for anchor links ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ── Gallery items: animate on scroll ── */
const galleryObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      galleryObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.05 });

document.querySelectorAll('.gallery-item').forEach((item, i) => {
  item.style.opacity    = '0';
  item.style.transform  = 'translateY(24px)';
  item.style.transition = `opacity 0.5s ease ${(i % 9) * 0.06}s, transform 0.5s ease ${(i % 9) * 0.06}s`;
  galleryObserver.observe(item);
});
