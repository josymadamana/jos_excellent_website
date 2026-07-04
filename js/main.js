/* ============================================================
   Jos Excellent — Main JS
   ============================================================ */

// ── Sticky Header ────────────────────────────────────────────
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 50);
});

// ── Mobile Nav ───────────────────────────────────────────────
const hamburger    = document.querySelector('.hamburger');
const mobileNav    = document.querySelector('.mobile-nav');
const mobileClose  = document.querySelector('.mobile-nav-close');
const mobileLinks  = document.querySelectorAll('.mobile-nav .nav-link');

function openMobileNav()  {
  mobileNav.classList.add('open');
  document.body.style.overflow = 'hidden';
  hamburger.classList.add('open');
}
function closeMobileNav() {
  mobileNav.classList.remove('open');
  document.body.style.overflow = '';
  hamburger.classList.remove('open');
}

if (hamburger) hamburger.addEventListener('click', openMobileNav);
if (mobileClose) mobileClose.addEventListener('click', closeMobileNav);
mobileLinks.forEach(link => link.addEventListener('click', closeMobileNav));

// Close on ESC
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobileNav(); });

// ── Active Nav Link ──────────────────────────────────────────
const navLinks = document.querySelectorAll('.nav-link, .mobile-nav .nav-link');
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
navLinks.forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

// ── Gallery Filter ───────────────────────────────────────────
const filterBtns  = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    galleryItems.forEach(item => {
      const match = filter === 'all' || item.dataset.category === filter;
      item.style.display = match ? '' : 'none';
    });
  });
});

// ── Gallery Lightbox ──────────────────────────────────────────
const lightbox = document.getElementById('lightbox');
if (lightbox && galleryItems.length) {
  const lightboxImage   = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose   = document.getElementById('lightboxClose');
  const lightboxPrev    = document.getElementById('lightboxPrev');
  const lightboxNext    = document.getElementById('lightboxNext');

  let visibleImages = [];
  let currentIndex = 0;

  function showAt(index) {
    if (!visibleImages.length) return;
    currentIndex = (index + visibleImages.length) % visibleImages.length;
    const img = visibleImages[currentIndex];
    lightboxImage.src = img.src;
    lightboxImage.alt = img.alt;
    lightboxCaption.textContent = img.alt;
  }

  function openLightbox(clickedImg) {
    visibleImages = Array.from(galleryItems)
      .filter(item => item.style.display !== 'none')
      .map(item => item.querySelector('img'))
      .filter(Boolean);
    showAt(visibleImages.indexOf(clickedImg));
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  galleryItems.forEach(item => {
    const img = item.querySelector('img');
    if (img) item.addEventListener('click', () => openLightbox(img));
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => showAt(currentIndex - 1));
  lightboxNext.addEventListener('click', () => showAt(currentIndex + 1));

  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showAt(currentIndex - 1);
    if (e.key === 'ArrowRight') showAt(currentIndex + 1);
  });
}

// ── Contact Form Validation ──────────────────────────────────
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const emailField = contactForm.querySelector('[type="email"]');
  const phoneField = contactForm.querySelector('[type="tel"]');

  function showFieldError(field, message) {
    const err = field.parentElement.querySelector('.form-error-msg');
    if (err) { err.style.display = 'block'; err.textContent = message; }
    field.style.borderColor = '#dc2626';
  }

  function clearFieldError(field) {
    const err = field.parentElement.querySelector('.form-error-msg');
    if (err) err.style.display = 'none';
    field.style.borderColor = '';
  }

  // Validates a single field and updates its error state; returns true if valid.
  function validateField(field) {
    if (field.hasAttribute('required') && !field.value.trim()) {
      showFieldError(field, t('con.form.required'));
      return false;
    }

    if (field === emailField && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
      showFieldError(field, t('con.form.invalidEmail'));
      return false;
    }

    if (field === phoneField && field.value.trim()) {
      const digitsOnly = field.value.replace(/[\s\-()]/g, '');
      if (!/^(\+91)?[6-9]\d{9}$/.test(digitsOnly)) {
        showFieldError(field, t('con.form.invalidPhone'));
        return false;
      }
    }

    clearFieldError(field);
    return true;
  }

  const validatableFields = contactForm.querySelectorAll('input:not([type="hidden"]), textarea, select');

  // Validate live as the user fills the form, ahead of clicking submit.
  validatableFields.forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      const err = field.parentElement.querySelector('.form-error-msg');
      if (err && err.style.display === 'block') validateField(field);
    });
  });

  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    validatableFields.forEach(field => { if (!validateField(field)) valid = false; });

    if (valid) {
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = t('con.form.sending'); }

      fetch(`https://formsubmit.co/ajax/${SITE_CONFIG.email}`, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(contactForm)
      })
        .then(res => {
          if (!res.ok) throw new Error('Submission failed');
          const success = document.getElementById('formSuccess');
          if (success) { success.style.display = 'block'; }
          contactForm.reset();
          setTimeout(() => { if (success) success.style.display = 'none'; }, 5000);
        })
        .catch(() => {
          alert(t('con.form.submitError'));
        })
        .finally(() => {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalBtnText; }
        });
    }
  });
}

// ── Scroll Fade-In ───────────────────────────────────────────
const fadeEls = document.querySelectorAll('.fade-up');
if (fadeEls.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  fadeEls.forEach(el => observer.observe(el));
}

// ── Stats Counter Animation ──────────────────────────────────
const statNums = document.querySelectorAll('.stat-number[data-count]');
if (statNums.length) {
  const statsObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        let current = 0;
        const step = Math.max(1, Math.floor(target / 50));
        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = current + suffix;
          if (current >= target) clearInterval(timer);
        }, 30);
        statsObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  statNums.forEach(el => statsObserver.observe(el));
}
