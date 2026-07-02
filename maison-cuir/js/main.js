/* =============================================================
   Global behaviour: toast util, nav, scroll reveal, contact
   form, Google Maps, and config-driven content population.
   Loaded before cart/slideshow/chat so shared utils exist.
   ============================================================= */

/* ---------- Toast (shared util) ---------- */
window.toast = function (message, isError) {
  let wrap = document.getElementById('toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toast-wrap'; wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const t = document.createElement('div');
  t.className = 'toast' + (isError ? ' toast--rust' : '');
  t.textContent = message; wrap.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 3200);
};

(function () {
  const CFG = window.CUIR_CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Nav ---------- */
  const nav = $('#nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const toggle = $('#nav-toggle'), links = $('#nav-links');
  toggle?.addEventListener('click', () => links.classList.toggle('open'));
  $$('#nav-links a').forEach((a) => a.addEventListener('click', () => links.classList.remove('open')));

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  const observeReveals = () => $$('.reveal:not(.in)').forEach((el) => io.observe(el));
  observeReveals();
  // re-scan after dynamic content (slideshow) renders
  window.addEventListener('load', observeReveals);
  setTimeout(observeReveals, 300);

  /* ---------- Config-driven content ---------- */
  const B = CFG.brand;
  const setText = (sel, val) => { const el = $(sel); if (el) el.textContent = val; };
  const setHref = (sel, val) => { const el = $(sel); if (el) el.href = val; };

  setText('[data-brand-phone]', B.phone);
  setHref('[data-brand-phone-link]', 'tel:' + B.phone.replace(/[^+\d]/g, ''));
  setText('[data-brand-email]', B.email);
  setHref('[data-brand-email-link]', 'mailto:' + B.email);
  setText('[data-brand-address]', B.address);
  setHref('[data-brand-ig]', B.social.instagram);
  setHref('[data-brand-fb]', B.social.facebook);
  setHref('[data-brand-tiktok]', B.social.tiktok);
  setHref('[data-brand-wa]', B.social.whatsapp);
  setText('[data-year]', new Date().getFullYear());

  const hoursEl = $('#hours');
  if (hoursEl) hoursEl.innerHTML = B.hours.map(([d, t]) => `<div class="hours__row"><span>${d}</span><span>${t}</span></div>`).join('');

  /* ---------- Contact form ---------- */
  const cf = $('#contact-form');
  cf?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#contact-send'); btn.disabled = true; btn.textContent = 'Sending…';
    const data = Object.fromEntries(new FormData(cf).entries());
    try {
      const fid = CFG.orders.formspreeId;
      if (fid && fid !== 'YOUR_FORMSPREE_ID') {
        await fetch(`https://formspree.io/f/${fid}`, {
          method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(data),
        });
      } else {
        console.info('[Stitch Mien] Contact message (no channel configured):', data);
      }
      window.toast('Message sent — we\'ll be in touch shortly.');
      cf.reset();
    } catch { window.toast('Could not send — please email us directly.', true); }
    finally { btn.disabled = false; btn.textContent = 'Send message'; }
  });

  /* ---------- Google Maps ---------- */
  const mapEl = $('#map');
  if (mapEl) {
    const { apiKey, lat, lng, zoom, placeName, query } = CFG.maps;
    const dest = encodeURIComponent(query || `${lat},${lng}`);
    const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
    if (apiKey) {
      // Live embed
      const src = `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(query || placeName)}&center=${lat},${lng}&zoom=${zoom}`;
      mapEl.innerHTML = `<iframe src="${src}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="${placeName} location"></iframe>`;
    } else {
      // Styled placeholder + working directions link
      mapEl.innerHTML = `
        <div class="map__static">
          <div class="map__pin" aria-hidden="true"></div>
          <div>
            <div style="font-family:var(--font-display);font-weight:700;letter-spacing:.04em;text-transform:uppercase">${placeName}</div>
            <div class="muted" style="margin-top:6px;font-size:.9rem">${B.address}</div>
          </div>
          <a class="btn btn--ghost btn--sm" href="${dirUrl}" target="_blank" rel="noopener">Get Directions <span class="arrow">→</span></a>
          <div class="muted" style="font-size:.72rem;letter-spacing:.15em;text-transform:uppercase;margin-top:4px">Add a Maps API key in config.js for a live map</div>
        </div>`;
    }
    const db = $('#directions-btn'); if (db) db.href = dirUrl;
  }
})();
