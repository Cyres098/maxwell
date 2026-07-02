/* =============================================================
   Reusable product UI — one card renderer feeds both the
   slideshow (carousel: autoplay + drag + arrows) and the grid.
   Drives the homepage bag section and every category page.

   Markup contract:
     Slideshow  <section data-shop="bags"> … <div class="slider__track"></div>
                 …with .slider__nav [data-slide="prev"|"next"]
     Grid        <div class="grid" data-grid="materials"></div>
   ============================================================= */
(function () {
  const CFG = window.CUIR_CONFIG;
  const money = (n) => CFG.payments.currencySymbol + n.toLocaleString();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function cardHTML(item, idx) {
    const unit = item.unit ? `<span class="card__unit">${item.unit}</span>` : '';
    return `
      <article class="card reveal" data-delay="${idx % 3}">
        <div class="card__media">
          <span class="card__tag">${item.tag}</span>
          <img src="${item.img}" alt="${item.name} — ${item.desc}" loading="lazy" decoding="async"
               ${item.imgFallback ? `onerror="this.onerror=null;this.src='${item.imgFallback}'"` : ''}>
        </div>
        <div class="card__body">
          <div class="card__row">
            <h3 class="card__name">${item.name}</h3>
            <span class="card__price">${money(item.price)}${unit}</span>
          </div>
          <p class="card__desc">${item.desc}</p>
          <button class="btn btn--rust btn--sm btn--block" data-add="${item.id}">Add to Order <span class="arrow">→</span></button>
        </div>
      </article>`;
  }

  // ---------- Slideshows ----------
  document.querySelectorAll('[data-shop]').forEach((section) => {
    const cat = section.getAttribute('data-shop');
    const track = section.querySelector('.slider__track');
    if (!track) return;
    const items = window.CUIR_BY_CATEGORY(cat);
    track.innerHTML = items.map(cardHTML).join('');

    const prev = section.querySelector('[data-slide="prev"]');
    const next = section.querySelector('[data-slide="next"]');
    const step = () => (track.querySelector('.card')?.offsetWidth || 340) + 26;
    prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));

    function updateArrows() {
      if (!prev || !next) return;
      prev.disabled = track.scrollLeft < 8;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
    }
    track.addEventListener('scroll', updateArrows);
    window.addEventListener('resize', updateArrows);
    updateArrows();

    // Autoplay with manual override (pause on interaction)
    let timer, paused = false;
    const tick = () => {
      if (paused || document.hidden) return;
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) track.scrollTo({ left: 0, behavior: 'smooth' });
      else track.scrollBy({ left: step(), behavior: 'smooth' });
    };
    ['mouseenter', 'touchstart', 'pointerdown'].forEach((ev) => track.addEventListener(ev, () => { paused = true; }, { passive: true }));
    track.addEventListener('mouseleave', () => { paused = false; });
    if (!reduce) timer = setInterval(tick, 4200);
  });

  // ---------- Grids ----------
  document.querySelectorAll('[data-grid]').forEach((grid) => {
    const cat = grid.getAttribute('data-grid');
    grid.innerHTML = window.CUIR_BY_CATEGORY(cat).map(cardHTML).join('');
  });

  // ---------- One delegated add-to-order handler for the whole page ----------
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add]');
    if (btn) window.CuirCart.add(btn.dataset.add);
  });
})();
