/* =============================================================
   Ordering system — cart drawer, per-item configurator (any
   option axes), checkout, owner notification (Formspree /
   WhatsApp / local fallback), and gift-card redemption.
   Works for every catalog category: bags, materials, laces,
   accessories.
   ============================================================= */
(function () {
  const CFG = window.CUIR_CONFIG;
  const KEY = 'cuir_cart';
  const $ = (s, r = document) => r.querySelector(s);
  const find = (id) => window.CUIR_FIND(id);
  const money = (n) => CFG.payments.currencySymbol + n.toLocaleString(undefined, { minimumFractionDigits: 0 });

  let cart = load();
  let appliedGift = null; // { code, amount }

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }
  function save() { localStorage.setItem(KEY, JSON.stringify(cart)); }

  const axesOf = (item) => (item && item.options ? Object.keys(item.options) : []);
  const defaultOpts = (item) => {
    const o = {}; axesOf(item).forEach((a) => (o[a] = item.options[a][0])); return o;
  };
  const signature = (id, opts) => [id, ...Object.values(opts)].join('|');

  // ---------- Public API ----------
  const API = {
    add(id, preset = {}) {
      const p = find(id);
      if (!p) return;
      const opts = defaultOpts(p);
      Object.keys(preset).forEach((k) => { if (axesOf(p).includes(k)) opts[k] = preset[k]; });
      const sig = signature(id, opts);
      const existing = cart.find((i) => i.signature === sig);
      if (existing) existing.qty += preset.qty || 1;
      else cart.push({ id: p.id, name: p.name, price: p.price, img: p.img, imgFallback: p.imgFallback || '', unit: p.unit || '', opts, qty: preset.qty || 1, signature: sig });
      save(); render(); bump(); openDrawer();
      window.toast(`${p.name} added to your order`);
    },
    count() { return cart.reduce((s, i) => s + i.qty, 0); },
    open: openDrawer,
  };
  window.CuirCart = API;

  // ---------- Drawer plumbing ----------
  const overlay = $('#overlay');
  const drawer = $('#cart-drawer');
  function openDrawer() { overlay.classList.add('open'); drawer.classList.add('open'); document.body.style.overflow = 'hidden'; showCartView(); }
  function closeDrawer() { overlay.classList.remove('open'); drawer.classList.remove('open'); document.body.style.overflow = ''; }
  overlay?.addEventListener('click', closeDrawer);
  $('#cart-open')?.addEventListener('click', openDrawer);
  $('#drawer-close')?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

  function bump() {
    const c = $('#cart-count'); if (!c) return;
    c.textContent = API.count();
    c.classList.add('bump'); setTimeout(() => c.classList.remove('bump'), 300);
  }

  // ---------- Totals ----------
  function subtotal() { return cart.reduce((s, i) => s + i.price * i.qty, 0); }
  function discount() { return appliedGift ? Math.min(appliedGift.amount, subtotal()) : 0; }
  function total() { return Math.max(0, subtotal() - discount()); }

  // ---------- Views ----------
  function showCartView() { $('#cart-view').classList.remove('hidden'); $('#checkout-view').classList.remove('active'); }
  function showCheckout() { $('#cart-view').classList.add('hidden'); $('#checkout-view').classList.add('active'); }

  function render() {
    bump();
    const body = $('#cart-items');
    if (!body) return;
    if (!cart.length) {
      body.innerHTML = `<div class="cart__empty"><p>Your order is empty.</p><p class="muted" style="margin-top:8px;font-size:.86rem">Pieces you add will appear here.</p></div>`;
      $('#cart-foot').style.display = 'none';
      return;
    }
    $('#cart-foot').style.display = 'block';
    body.innerHTML = cart.map((it, idx) => {
      const p = find(it.id) || { options: {} };
      const selects = axesOf(p).map((axis) => {
        const opts = p.options[axis].map((o) => `<option ${o === it.opts[axis] ? 'selected' : ''}>${o}</option>`).join('');
        return `<select data-axis="${axis}" aria-label="${axis}">${opts}</select>`;
      }).join('');
      const unit = it.unit ? `<span class="cart-item__unit">${it.unit}</span>` : '';
      return `
      <div class="cart-item" data-idx="${idx}">
        <img class="cart-item__img" src="${it.img}" alt="${it.name}" loading="lazy" ${it.imgFallback ? `onerror="this.onerror=null;this.src='${it.imgFallback}'"` : ''}>
        <div>
          <div class="cart-item__name">${it.name} ${unit}</div>
          <div class="cart-item__opts">${selects}</div>
          <div class="qty">
            <button data-act="dec" aria-label="Decrease">–</button><span>${it.qty}</span><button data-act="inc" aria-label="Increase">+</button>
          </div>
          <button class="cart-item__remove" data-act="remove">Remove</button>
        </div>
        <div class="cart-item__price">${money(it.price * it.qty)}</div>
      </div>`;
    }).join('');
    renderSummary();
  }

  function renderSummary() {
    const gift = discount();
    $('#sum-sub').textContent = money(subtotal());
    const gr = $('#sum-gift-row');
    if (gift > 0) { gr.style.display = 'flex'; $('#sum-gift').textContent = '– ' + money(gift); } else gr.style.display = 'none';
    $('#sum-total').textContent = money(total());
    $('#co-sub').textContent = money(subtotal());
    const cgr = $('#co-gift-row');
    if (gift > 0) { cgr.style.display = 'flex'; $('#co-gift').textContent = '– ' + money(gift); } else cgr.style.display = 'none';
    $('#co-total').textContent = money(total());
  }

  // Delegated item interactions
  $('#cart-items')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    const row = e.target.closest('.cart-item'); const idx = +row.dataset.idx;
    const act = btn.dataset.act;
    if (act === 'inc') cart[idx].qty++;
    else if (act === 'dec') cart[idx].qty = Math.max(1, cart[idx].qty - 1);
    else if (act === 'remove') cart.splice(idx, 1);
    save(); render();
  });
  $('#cart-items')?.addEventListener('change', (e) => {
    const sel = e.target.closest('select'); if (!sel) return;
    const row = e.target.closest('.cart-item'); const idx = +row.dataset.idx;
    cart[idx].opts[sel.dataset.axis] = sel.value;
    cart[idx].signature = signature(cart[idx].id, cart[idx].opts);
    save(); render();
  });

  // ---------- Gift card redemption ----------
  $('#gc-apply-btn')?.addEventListener('click', () => {
    const input = $('#gc-code-input'); const code = input.value.trim().toUpperCase();
    if (!code) return;
    const res = window.CuirGift.check(code);
    if (!res.ok) { window.toast(res.message, true); return; }
    appliedGift = { code, amount: res.balance };
    input.value = '';
    window.toast(`Gift card applied — ${money(res.balance)} available`);
    renderSummary();
  });

  // ---------- Checkout flow ----------
  $('#go-checkout')?.addEventListener('click', () => { if (cart.length) { showCheckout(); renderSummary(); } });
  $('#back-to-cart')?.addEventListener('click', showCartView);

  $('#checkout-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#place-order'); btn.disabled = true; btn.textContent = 'Placing order…';
    const fd = new FormData(e.target);
    const customer = Object.fromEntries(fd.entries());
    const order = {
      ref: 'MC-' + Date.now().toString(36).toUpperCase().slice(-6),
      items: cart.map((i) => ({ name: i.name, qty: i.qty, opts: i.opts, unit: i.unit, line: i.price * i.qty })),
      subtotal: subtotal(), giftApplied: discount(), giftCode: appliedGift?.code || null, total: total(),
      customer, placedAt: new Date().toISOString(),
    };
    try {
      await routeOrder(order);
      if (appliedGift && discount() > 0) window.CuirGift.redeem(appliedGift.code, discount());
      if (window.CuirCustomers) window.CuirCustomers.capture(order); // save purchaser for care/retention
      cart = []; appliedGift = null; save();
      showConfirmation(order);
    } catch (err) {
      window.toast('Could not send order — please try again or WhatsApp us.', true);
      console.error(err);
    } finally {
      btn.disabled = false; btn.textContent = 'Place order';
    }
  });

  async function routeOrder(order) {
    const summaryText = buildOwnerMessage(order);
    let sent = false;

    const fid = CFG.orders.formspreeId;
    if (fid && fid !== 'YOUR_FORMSPREE_ID') {
      const r = await fetch(`https://formspree.io/f/${fid}`, {
        method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ _subject: `New order ${order.ref}`, order_ref: order.ref, message: summaryText, ...order.customer }),
      });
      if (r.ok) sent = true;
    }
    const ej = CFG.orders.emailjs;
    if (!sent && ej.serviceId && window.emailjs) {
      await window.emailjs.send(ej.serviceId, ej.templateId, { order_ref: order.ref, message: summaryText, ...order.customer }, ej.publicKey);
      sent = true;
    }
    if (CFG.orders.notifyViaWhatsApp && CFG.brand.whatsapp) {
      window.open(`https://wa.me/${CFG.brand.whatsapp}?text=${encodeURIComponent(summaryText)}`, '_blank');
      sent = true;
    }
    if (!sent) {
      const inbox = JSON.parse(localStorage.getItem('cuir_orders') || '[]');
      inbox.push(order); localStorage.setItem('cuir_orders', JSON.stringify(inbox));
      console.info('[Stitch Mien] Order stored locally (no channel configured):', order);
    }
    return true;
  }

  function buildOwnerMessage(o) {
    const lines = o.items.map((i) => {
      const opts = Object.values(i.opts || {}).join(', ');
      const unit = i.unit ? ` ${i.unit}` : '';
      return `• ${i.qty}×${unit} ${i.name}${opts ? ' — ' + opts : ''} (${money(i.line)})`;
    });
    return [
      `NEW ORDER ${o.ref}`, ...lines,
      `Subtotal: ${money(o.subtotal)}`,
      o.giftApplied ? `Gift card ${o.giftCode}: -${money(o.giftApplied)}` : null,
      `TOTAL: ${money(o.total)}`, `—`,
      `${o.customer.name}`, `${o.customer.phone} · ${o.customer.email}`,
      `Deliver to: ${o.customer.address}`,
      o.customer.notes ? `Notes: ${o.customer.notes}` : null,
    ].filter(Boolean).join('\n');
  }

  function showConfirmation(order) {
    render();
    $('#checkout-view').innerHTML = `
      <div class="confirm">
        <div class="confirm__check">✓</div>
        <h3 class="display" style="font-size:1.6rem">Order received</h3>
        <p class="muted" style="margin:12px 0 4px">We've notified Stitch Mien and will confirm shortly.</p>
        <div class="confirm__code">${order.ref}</div>
        <p class="muted" style="font-size:.82rem">Keep this reference for your records.</p>
        <button class="btn btn--ghost btn--block" id="confirm-done" style="margin-top:24px">Continue browsing</button>
      </div>`;
    $('#checkout-view').classList.add('active');
    $('#cart-view').classList.add('hidden');
    $('#confirm-done').addEventListener('click', () => { closeDrawer(); location.reload(); });
  }

  render();
})();
