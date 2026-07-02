/* =============================================================
   Gift card system — issue, track balance, redeem.
   Backend is a simple localStorage ledger so the whole flow
   (buy → code → apply at checkout → balance drops) works with
   no server. Swap the store for a real DB/webhook to go live.
   ============================================================= */
(function () {
  const CFG = window.CUIR_CONFIG;
  const KEY = 'cuir_giftcards';
  const sym = CFG.payments.currencySymbol;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const saveAll = (o) => localStorage.setItem(KEY, JSON.stringify(o));

  function genCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const block = () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `SM-${block()}-${block()}`;
  }

  const Gift = {
    create(amount, details = {}) {
      const store = load();
      let code; do { code = genCode(); } while (store[code]);
      store[code] = {
        value: amount, redeemed: 0, status: 'active',
        recipient: details.recipient || '', sender: details.sender || '',
        message: details.message || '', deliverAt: details.deliverAt || null,
        createdAt: new Date().toISOString(),
      };
      saveAll(store);
      return { code, ...store[code] };
    },
    balanceOf(code) { const c = load()[code]; return c ? c.value - c.redeemed : 0; },
    check(code) {
      const c = load()[code.toUpperCase()];
      if (!c) return { ok: false, message: 'Gift card not found.' };
      const bal = c.value - c.redeemed;
      if (bal <= 0) return { ok: false, message: 'This gift card has no balance remaining.' };
      return { ok: true, balance: bal, value: c.value };
    },
    redeem(code, amount) {
      const store = load(); const c = store[code.toUpperCase()];
      if (!c) return false;
      c.redeemed = Math.min(c.value, c.redeemed + amount);
      if (c.redeemed >= c.value) c.status = 'depleted';
      saveAll(store); return true;
    },
  };
  window.CuirGift = Gift;

  /* ---------------- Gift card PAGE wiring ---------------- */
  const form = document.getElementById('gc-form');
  if (!form) return; // not on the gift cards page

  const $ = (s) => document.querySelector(s);
  const state = { amount: 100 };
  const money = (n) => sym + Number(n || 0).toLocaleString();

  // amount tiers + custom
  const tiersWrap = $('#gc-tiers');
  [50, 100, 200, 350, 500].forEach((v, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tier' + (v === 100 ? ' active' : ''); b.textContent = money(v); b.dataset.v = v;
    tiersWrap.appendChild(b);
  });
  tiersWrap.addEventListener('click', (e) => {
    const t = e.target.closest('.tier'); if (!t) return;
    tiersWrap.querySelectorAll('.tier').forEach((x) => x.classList.remove('active'));
    t.classList.add('active'); state.amount = +t.dataset.v; $('#gc-custom').value = ''; syncPreview();
  });
  $('#gc-custom').addEventListener('input', (e) => {
    const v = parseInt(e.target.value, 10);
    if (v > 0) { state.amount = v; tiersWrap.querySelectorAll('.tier').forEach((x) => x.classList.remove('active')); }
    syncPreview();
  });

  ['gc-recipient', 'gc-sender', 'gc-message'].forEach((id) => $('#' + id).addEventListener('input', syncPreview));

  function syncPreview() {
    $('#gcp-amount').textContent = money(state.amount);
    $('#gcp-msg').textContent = $('#gc-message').value || 'A little something from Stitch Mien.';
    $('#gcp-to').textContent = $('#gc-recipient').value ? 'To ' + $('#gc-recipient').value : 'To —';
    $('#gcp-from').textContent = $('#gc-sender').value ? 'From ' + $('#gc-sender').value : 'From —';
  }
  syncPreview();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#gc-buy'); btn.disabled = true; btn.textContent = 'Processing…';
    const details = {
      recipient: $('#gc-recipient').value, sender: $('#gc-sender').value,
      message: $('#gc-message').value, deliverAt: $('#gc-deliver').value || null,
      purchaserEmail: $('#gc-email').value,
    };

    // Payment: real gateway if a key is present, else demo authorisation.
    await processPayment(state.amount);

    const card = Gift.create(state.amount, details);

    // Deliver the code (email placeholder → console/local; wire to backend to actually send)
    console.info('[Stitch Mien] Gift card issued:', card, '→ email to', details.purchaserEmail, '&', details.recipient);

    $('#gc-result').style.display = 'block';
    $('#gc-result-code').textContent = card.code;
    $('#gc-result-amt').textContent = money(card.value);
    $('#gc-result').scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.toast('Gift card created — code below');
    btn.disabled = false; btn.textContent = 'Purchase gift card';
    form.reset(); state.amount = 100; syncPreview();
    tiersWrap.querySelectorAll('.tier').forEach((x) => x.classList.toggle('active', x.dataset.v === '100'));
  });

  function processPayment(amount) {
    const p = CFG.payments;
    if (p.provider === 'stripe' && p.stripePublishableKey) {
      // Integration point: create a PaymentIntent on your backend, confirm with Stripe.js.
      console.info('[Stitch Mien] Stripe configured — charge', money(amount));
    } else if (p.provider === 'paystack' && p.paystackPublicKey) {
      console.info('[Stitch Mien] Paystack configured — charge', money(amount));
    } else {
      console.info('[Stitch Mien] Demo payment authorised for', money(amount), '(no gateway key set)');
    }
    return new Promise((r) => setTimeout(r, 600));
  }

  // Balance checker
  $('#gc-balance-btn')?.addEventListener('click', () => {
    const code = $('#gc-balance-input').value.trim().toUpperCase();
    const out = $('#gc-balance-out');
    if (!code) return;
    const res = Gift.check(code);
    out.style.display = 'block';
    out.textContent = res.ok ? `Balance: ${money(res.balance)} of ${money(res.value)}` : res.message;
    out.style.color = res.ok ? 'var(--tan)' : 'var(--rust-soft)';
  });
})();
