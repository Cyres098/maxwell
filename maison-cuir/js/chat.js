/* Persistent chat widget. Uses Tawk.to / Crisp when configured,
   otherwise a self-contained fallback that hands off to WhatsApp
   or email — no third party or backend required. */
(function () {
  const CFG = window.CUIR_CONFIG;
  const chat = CFG.chat;

  // ---- Third-party providers ----
  if (chat.provider === 'tawk' && chat.tawkPropertyId && chat.tawkWidgetId) {
    const s = document.createElement('script');
    s.async = true; s.src = `https://embed.tawk.to/${chat.tawkPropertyId}/${chat.tawkWidgetId}`;
    s.charset = 'UTF-8'; s.setAttribute('crossorigin', '*');
    document.body.appendChild(s);
    return;
  }
  if (chat.provider === 'crisp' && chat.crispWebsiteId) {
    window.$crisp = []; window.CRISP_WEBSITE_ID = chat.crispWebsiteId;
    const s = document.createElement('script'); s.src = 'https://client.crisp.chat/l.js'; s.async = true;
    document.head.appendChild(s);
    return;
  }

  // ---- Fallback widget ----
  const fab = document.getElementById('chat-fab');
  const panel = document.getElementById('chat-panel');
  const body = document.getElementById('chat-body');
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send');
  if (!fab || !panel) return;

  const waLink = `https://wa.me/${CFG.brand.whatsapp}`;
  let opened = false;

  fab.addEventListener('click', () => {
    panel.classList.toggle('open');
    if (!opened && panel.classList.contains('open')) {
      opened = true;
      bot(`Hello — welcome to ${CFG.brand.fullName}. How can we help you today?`);
    }
  });

  function line(text, who) {
    const el = document.createElement('div');
    el.className = 'chat-msg ' + who; el.textContent = text;
    body.appendChild(el); body.scrollTop = body.scrollHeight;
  }
  function bot(text) { setTimeout(() => line(text, 'bot'), 380); }

  function reply(text) {
    const t = text.toLowerCase();
    if (/hour|open|close/.test(t)) return `We're open ${CFG.brand.hours[0][0]} ${CFG.brand.hours[0][1]}. Full hours are on our Contact section.`;
    if (/ship|deliver/.test(t)) return 'We ship worldwide; orders are dispatched from our shop within 3–5 days of confirmation.';
    if (/gift/.test(t)) return 'You can buy a gift card on our Gift Cards page — choose an amount and personalise it. Anything else?';
    if (/order|buy|price|cost/.test(t)) return 'Add any piece to your order and check out — we\'ll confirm by email/WhatsApp. Want me to connect you with the shop directly?';
    if (/material|leather|fabric|lace/.test(t)) return 'We carry bags, fabric, appliqué, leathers, laces and all manner of fashion accessories. What are you looking for?';
    return `Thanks — for a quick answer you can reach the shop on WhatsApp. Tap "Chat on WhatsApp" below.`;
  }

  function send() {
    const val = input.value.trim(); if (!val) return;
    line(val, 'user'); input.value = '';
    bot(reply(val));
  }
  sendBtn?.addEventListener('click', send);
  input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });

  document.querySelectorAll('#chat-quick button').forEach((b) => {
    b.addEventListener('click', () => {
      if (b.dataset.wa !== undefined) { window.open(waLink, '_blank'); return; }
      line(b.textContent, 'user'); bot(reply(b.textContent));
    });
  });
})();
