// ── Site Contact Configuration ───────────────────────────────
// Single source of truth for contact details used across all pages.
// Update values here — every page picks them up automatically.
const SITE_CONFIG = {
  phoneDisplay: '+91 92497 67437',
  phoneTel: '+919249767437',
  whatsappNumber: '+919249767437',
  whatsappMessage: "Hi, I'd like to enquire about your printing services.",
  email: 'josymadamana@gmail.com',
  address: 'M8RP+MG4, Opposite Federal Bank, Muttom, Cherthala, Kerala 688524, India',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('M8RP+MG4, Muttom, Cherthala, Kerala 688524'),
  hoursHtml: 'Mon–Sat: 9:00 AM – 8:00 PM<br>Sunday: Closed'
};

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-config="phone-link"]').forEach(el => {
    el.href = `tel:${SITE_CONFIG.phoneTel}`;
    el.textContent = SITE_CONFIG.phoneDisplay;
  });

  document.querySelectorAll('[data-config="whatsapp-link"]').forEach(el => {
    const base = `https://wa.me/${SITE_CONFIG.whatsappNumber.replace(/[^\d]/g, '')}`;
    if (el.hasAttribute('data-wa-plain')) {
      el.href = base;
    } else {
      const text = el.getAttribute('data-wa-text') || SITE_CONFIG.whatsappMessage;
      el.href = `${base}?text=${encodeURIComponent(text)}`;
    }
  });

  document.querySelectorAll('[data-config="email-link"]').forEach(el => {
    el.href = `mailto:${SITE_CONFIG.email}`;
    if (el.hasAttribute('data-show-text')) el.textContent = SITE_CONFIG.email;
  });

  document.querySelectorAll('[data-config="address"]').forEach(el => {
    el.textContent = SITE_CONFIG.address;
  });

  document.querySelectorAll('[data-config="maps-link"]').forEach(el => {
    el.href = SITE_CONFIG.mapsUrl;
  });

  document.querySelectorAll('[data-config="hours"]').forEach(el => {
    el.innerHTML = SITE_CONFIG.hoursHtml;
  });

  const contactForm = document.getElementById('contactForm');
  if (contactForm) contactForm.action = `https://formsubmit.co/${SITE_CONFIG.email}`;
});
