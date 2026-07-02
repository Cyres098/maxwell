/* =============================================================
   Owner dashboard logic. Renders stats, the "reach out this
   month" list (monthly check-ins + birthdays), upcoming
   festivities, and the full customer table. Each action opens a
   pre-written WhatsApp/email message and marks the customer as
   contacted. No data leaves the browser.
   ============================================================= */
(function () {
  const C = window.CuirCustomers;
  const CFG = window.CUIR_CONFIG;
  const sym = CFG.payments.currencySymbol;
  const $ = (s) => document.querySelector(s);
  const money = (n) => sym + Number(n || 0).toLocaleString();
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  const daysAgo = (iso) => iso ? Math.round((Date.now() - new Date(iso).getTime()) / 86400000) : null;

  $('#cadence').textContent = CFG.crm.checkinAfterDays;
  $('#lookahead').textContent = CFG.crm.occasionLookaheadDays;

  let search = '';

  function render() {
    renderStats();
    renderReach();
    renderOccasions();
    renderTable();
  }

  function renderStats() {
    const s = C.stats();
    $('#stats').innerHTML = [
      ['Customers', s.total], ['Opted in', s.consented],
      ['Due to contact', s.due], ['Occasions ahead', s.occasions],
      ['Total spent', money(s.revenue)],
    ].map(([l, n]) => `<div class="stat-card"><div class="n">${n}</div><div class="l">${l}</div></div>`).join('');
  }

  function actionButtons(cust, kind, occasionName, label) {
    const hasPhone = !!(cust.phone || '').replace(/\D/g, '');
    const hasEmail = /@/.test(cust.email || '');
    const oc = occasionName ? ` data-occasion="${esc(occasionName)}"` : '';
    return `
      <button class="btn btn--wa btn--sm" data-act="wa" data-id="${cust.id}" data-kind="${kind}"${oc} ${hasPhone ? '' : 'disabled'}>${label || 'WhatsApp'}</button>
      <button class="btn btn--ghost btn--sm" data-act="email" data-id="${cust.id}" data-kind="${kind}"${oc} ${hasEmail ? '' : 'disabled'}>Email</button>
      <button class="btn btn--ghost btn--sm" data-act="done" data-id="${cust.id}" data-kind="${kind}">Mark done</button>`;
  }

  function renderReach() {
    const due = C.dueForCheckin();
    const occ = C.occasions();
    const nextFest = occ.find((o) => o.type === 'festivity');
    const byId = {};
    due.forEach((c) => { byId[c.id] = { cust: c, birthday: null, due: true }; });
    occ.filter((o) => o.type === 'birthday').forEach((o) => {
      byId[o.customer.id] = byId[o.customer.id] || { cust: o.customer, due: false };
      byId[o.customer.id].birthday = o.inDays;
    });
    const entries = Object.values(byId);
    const list = $('#reach-list');
    if (!entries.length) {
      list.innerHTML = `<div class="empty-note">No one needs a message right now. New purchasers who opt in will appear here.</div>`;
      return;
    }
    list.innerHTML = entries.map(({ cust, birthday, due }) => {
      const badges = [];
      if (birthday != null) badges.push(`<span class="badge badge--soon">Birthday ${birthday === 0 ? 'today' : 'in ' + birthday + 'd'}</span>`);
      if (due) badges.push(`<span class="badge">Due</span>`);
      const kind = birthday != null ? 'birthday' : 'checkin';
      const since = daysAgo(cust.lastContactedAt);
      const meta = [
        cust.phone ? esc(cust.phone) : null,
        cust.lastItem ? 'Last: ' + esc(cust.lastItem) : null,
        cust.lastContactedAt ? `Contacted ${since}d ago` : 'Never contacted',
      ].filter(Boolean).join(' · ');
      const festive = nextFest ? `<button class="btn btn--rust btn--sm" data-act="wa" data-id="${cust.id}" data-kind="festivity" data-occasion="${esc(nextFest.name)}" ${(cust.phone || '').replace(/\D/g, '') ? '' : 'disabled'}>🎉 ${esc(nextFest.name)}</button>` : '';
      return `<div class="rowcard">
        <div class="rowcard__main">
          <div class="rowcard__name">${esc(cust.name) || 'Customer'} ${badges.join(' ')}</div>
          <div class="rowcard__meta">${meta}</div>
        </div>
        <div class="rowcard__actions">${actionButtons(cust, kind)}${festive}</div>
      </div>`;
    }).join('');
  }

  function renderOccasions() {
    const fests = C.occasions().filter((o) => o.type === 'festivity');
    const box = $('#occasions');
    if (!fests.length) { box.innerHTML = `<div class="empty-note" style="flex:1">No festivities in the window.</div>`; return; }
    box.innerHTML = fests.map((f) =>
      `<span class="badge ${f.inDays <= 7 ? 'badge--soon' : ''}" style="padding:9px 14px;font-size:.72rem">${esc(f.name)} — ${f.inDays === 0 ? 'today' : 'in ' + f.inDays + ' days'}</span>`
    ).join('');
  }

  function renderTable() {
    const q = search.trim().toLowerCase();
    let list = C.all();
    if (q) list = list.filter((c) => [c.name, c.phone, c.email].some((v) => (v || '').toLowerCase().includes(q)));
    $('#count').textContent = `${list.length} shown`;
    $('#rows').innerHTML = list.length ? list.map((c) => `
      <tr>
        <td>${esc(c.name) || '—'}</td>
        <td>${esc(c.phone) || '—'}</td>
        <td>${esc(c.email) || '—'}</td>
        <td>${c.birthday ? esc(c.birthday) : '<span class="badge--muted" style="color:var(--stone)">—</span>'}</td>
        <td>${c.orderCount || 0}</td>
        <td>${money(c.totalSpent)}</td>
        <td>${c.consent ? '<span class="badge">Yes</span>' : '<span class="badge badge--muted">No</span>'}</td>
        <td>${fmtDate(c.lastContactedAt)}</td>
        <td style="white-space:nowrap">
          <button class="link-danger" data-act="edit" data-id="${c.id}">Edit</button>
          &nbsp;·&nbsp;
          <button class="link-danger" data-act="del" data-id="${c.id}">Delete</button>
        </td>
      </tr>`).join('') : `<tr><td colspan="9" class="muted" style="padding:24px;text-align:center">No customers yet.</td></tr>`;
  }

  // ---- Actions (event delegation) ----
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    const id = btn.dataset.id;
    const cust = id && C.get(id);

    if (act === 'wa' && cust) {
      const kind = btn.dataset.kind;
      const { body } = C.buildMessage(kind, cust, btn.dataset.occasion);
      window.open(C.waLink(cust, body), '_blank');
      C.markContacted(cust.id, 'whatsapp', kind);
      window.toast('Opened WhatsApp — marked as contacted');
      render();
    } else if (act === 'email' && cust) {
      const kind = btn.dataset.kind;
      const { subject, body } = C.buildMessage(kind, cust, btn.dataset.occasion);
      window.location.href = C.mailtoLink(cust, subject, body);
      C.markContacted(cust.id, 'email', kind);
      window.toast('Opened email — marked as contacted');
      setTimeout(render, 400);
    } else if (act === 'done' && cust) {
      C.markContacted(cust.id, 'other', btn.dataset.kind);
      window.toast('Marked as contacted');
      render();
    } else if (act === 'del' && cust) {
      if (confirm(`Remove ${cust.name || 'this customer'} from the ledger?`)) { C.remove(id); render(); }
    } else if (act === 'edit' && cust) {
      const name = prompt('Name:', cust.name || ''); if (name === null) return;
      const phone = prompt('Phone (with country code):', cust.phone || ''); if (phone === null) return;
      const email = prompt('Email:', cust.email || ''); if (email === null) return;
      const birthday = prompt('Birthday (YYYY-MM-DD, optional):', cust.birthday || ''); if (birthday === null) return;
      const consent = confirm('Opted in to messages? OK = yes, Cancel = no');
      Object.assign(cust, { name, phone, email, birthday, consent });
      C.save(cust); render(); window.toast('Customer updated');
    }
  });

  $('#add-btn').addEventListener('click', () => {
    const name = prompt('Name:'); if (name === null) return;
    const phone = prompt('Phone (with country code, e.g. +233...):') || '';
    const email = prompt('Email (optional):') || '';
    const birthday = prompt('Birthday (YYYY-MM-DD, optional):') || '';
    const consent = confirm('Opted in to messages? OK = yes, Cancel = no');
    C.add({ name, phone, email, birthday, consent });
    render(); window.toast('Customer added');
  });

  $('#csv-btn').addEventListener('click', () => {
    const blob = new Blob([C.exportCSV()], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `stitch-mien-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click(); URL.revokeObjectURL(a.href);
  });

  $('#search').addEventListener('input', (e) => { search = e.target.value; renderTable(); });

  render();
})();
