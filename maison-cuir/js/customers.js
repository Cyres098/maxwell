/* =============================================================
   Customer care & retention ledger.
   Captures purchasers (with consent), tracks order history, and
   works out who is due for a monthly check-in and whose birthday
   / festivity is coming up. Generates ready-to-send WhatsApp and
   email messages from the templates in config.js.

   Storage: localStorage 'cuir_customers'. For production / true
   automation, swap load()/saveAll() for calls to a real DB and let
   a scheduled backend job reuse buildMessage() + the same config.
   ============================================================= */
(function () {
  const CFG = window.CUIR_CONFIG;
  const CRM = CFG.crm;
  const KEY = 'cuir_customers';
  const DAY = 86400000;

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const saveAll = (list) => localStorage.setItem(KEY, JSON.stringify(list));
  const digits = (s) => (s || '').replace(/\D/g, '');
  const uid = () => 'c_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function matchKey(c, phone, email) {
    const dp = digits(phone), de = (email || '').trim().toLowerCase();
    return (dp && digits(c.phone) === dp) || (de && (c.email || '').toLowerCase() === de);
  }

  const API = {
    /* Upsert a purchaser from a completed order. */
    capture(order, extra = {}) {
      if (!order || !order.customer) return null;
      const cu = order.customer;
      const list = load();
      const consent = extra.consent ?? (cu.consent === 'on' || cu.consent === true);
      const birthday = extra.birthday || cu.birthday || '';
      const lastItem = (order.items && order.items[0] && order.items[0].name) || '';
      let c = list.find((x) => matchKey(x, cu.phone, cu.email));
      const now = new Date().toISOString();
      if (!c) {
        c = { id: uid(), name: cu.name || '', phone: cu.phone || '', email: cu.email || '', address: cu.address || '',
          birthday, consent: !!consent, createdAt: now, firstOrderAt: now, orderCount: 0, totalSpent: 0,
          lastItem, lastContactedAt: null, contactLog: [], source: 'checkout' };
        list.push(c);
      } else {
        if (cu.name) c.name = cu.name;
        if (cu.email) c.email = cu.email;
        if (cu.address) c.address = cu.address;
        if (birthday) c.birthday = birthday;
        if (consent) c.consent = true;
        if (lastItem) c.lastItem = lastItem;
      }
      c.lastOrderAt = now;
      c.orderCount = (c.orderCount || 0) + 1;
      c.totalSpent = (c.totalSpent || 0) + (order.total || 0);
      c.ref = order.ref || c.ref;
      saveAll(list);
      return c;
    },

    all() { return load().sort((a, b) => (b.lastOrderAt || '').localeCompare(a.lastOrderAt || '')); },
    get(id) { return load().find((c) => c.id === id); },
    save(c) { const l = load(); const i = l.findIndex((x) => x.id === c.id); if (i > -1) l[i] = c; else l.push(c); saveAll(l); },
    add(data) {
      const l = load();
      const c = { id: uid(), consent: !!data.consent, createdAt: new Date().toISOString(), orderCount: 0, totalSpent: 0,
        contactLog: [], lastContactedAt: null, source: 'manual', ...data };
      l.push(c); saveAll(l); return c;
    },
    remove(id) { saveAll(load().filter((c) => c.id !== id)); },

    stats() {
      const l = load();
      return {
        total: l.length,
        consented: l.filter((c) => c.consent).length,
        due: API.dueForCheckin().length,
        occasions: API.occasions().length,
        revenue: l.reduce((s, c) => s + (c.totalSpent || 0), 0),
      };
    },

    /* Consented customers not contacted within the cadence window. */
    dueForCheckin() {
      const cutoff = Date.now() - CRM.checkinAfterDays * DAY;
      return load().filter((c) => c.consent).filter((c) => {
        const last = c.lastContactedAt ? new Date(c.lastContactedAt).getTime() : new Date(c.firstOrderAt || c.createdAt).getTime();
        return last <= cutoff;
      });
    },

    /* Festivities + birthdays falling within the lookahead window. */
    occasions(withinDays) {
      const days = withinDays ?? CRM.occasionLookaheadDays;
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const out = [];
      const daysUntil = (mm, dd) => {
        const y = today.getFullYear();
        let d = new Date(y, mm - 1, dd);
        if (d < today) d = new Date(y + 1, mm - 1, dd);
        return Math.round((d - today) / DAY);
      };
      (CRM.festivities || []).forEach((f) => {
        const [mm, dd] = f.date.split('-').map(Number);
        const n = daysUntil(mm, dd);
        if (n <= days) out.push({ type: 'festivity', name: f.name, inDays: n, date: f.date });
      });
      load().filter((c) => c.consent && c.birthday).forEach((c) => {
        const [, mm, dd] = c.birthday.split('-').map(Number);
        if (!mm || !dd) return;
        const n = daysUntil(mm, dd);
        if (n <= days) out.push({ type: 'birthday', name: c.name, inDays: n, customer: c });
      });
      return out.sort((a, b) => a.inDays - b.inDays);
    },

    /* Build a personalised message. kind: 'checkin' | 'festivity' | 'birthday'. */
    buildMessage(kind, customer, occasionName) {
      const t = CRM.templates[kind] || CRM.templates.checkin;
      const fill = (s) => (s || '')
        .replace(/\{name\}/g, (customer.name || 'there').split(' ')[0])
        .replace(/\{shop\}/g, CFG.brand.fullName)
        .replace(/\{occasion\}/g, occasionName || 'the season')
        .replace(/\{lastItem\}/g, customer.lastItem || 'recent order')
        .replace(/\{phone\}/g, CFG.brand.phone);
      return { subject: fill(t.subject), body: fill(t.body) };
    },

    waLink(customer, body) {
      const num = digits(customer.phone);
      return `https://wa.me/${num}?text=${encodeURIComponent(body)}`;
    },
    mailtoLink(customer, subject, body) {
      return `mailto:${customer.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    },

    markContacted(id, channel, kind) {
      const l = load(); const c = l.find((x) => x.id === id); if (!c) return;
      const now = new Date().toISOString();
      c.lastContactedAt = now;
      (c.contactLog = c.contactLog || []).push({ at: now, channel, kind });
      saveAll(l);
    },

    exportCSV() {
      const l = load();
      const cols = ['name', 'phone', 'email', 'birthday', 'consent', 'orderCount', 'totalSpent', 'lastItem', 'firstOrderAt', 'lastOrderAt', 'lastContactedAt'];
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const rows = [cols.join(',')].concat(l.map((c) => cols.map((k) => esc(c[k])).join(',')));
      return rows.join('\n');
    },
  };

  window.CuirCustomers = API;
})();
