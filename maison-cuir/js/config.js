/* =============================================================
   STITCH MIEN — Integration configuration
   -------------------------------------------------------------
   This is the single place to wire the site to real services.
   Everything below ships with safe placeholders so the site is
   fully interactive offline. Drop in real keys/IDs to go live.
   ============================================================= */

window.CUIR_CONFIG = {
  brand: {
    name: 'STITCH MIEN',
    fullName: 'Stitch Mien',
    tagline: 'A one-stop shop for all your fashion needs',
    signature: 'Stitch Mien',
    // NOTE: no public email was provided — replace with your real address.
    email: 'hello@stitchmien.com',
    phone: '+233 20 170 3789',
    whatsapp: '233201703789', // digits only, country code first (Ghana +233)
    hours: [
      ['Mon – Sat', '9:00 am — 6:00 pm'], // open time assumed — confirm/adjust
      ['Sunday', 'Closed'],
      ['Public holidays', 'Hours may vary'],
    ],
    address: 'Powerland, Ecowas Rd, Madina, Accra, Ghana',
    social: {
      instagram: 'https://www.instagram.com/stitchmien_/',
      facebook: 'https://www.facebook.com/61582623385437',
      tiktok: 'https://www.tiktok.com/@stitchmien3',
      whatsapp: 'https://wa.me/233201703789',
    },
  },

  /* ---- Order routing --------------------------------------
     With the placeholders below, every order opens a pre-filled
     WhatsApp message to the Stitch Mien number so nothing is lost.
     Add a Formspree/EmailJS id to also receive orders by email.   */
  orders: {
    formspreeId: 'YOUR_FORMSPREE_ID',
    emailjs: { serviceId: '', templateId: '', publicKey: '' },
    notifyViaWhatsApp: true,
  },

  /* ---- Payments -------------------------------------------
     Paystack is the common gateway in Ghana. Publishable key only
     on the frontend; a small backend/webhook completes the charge.
     Left blank => demo checkout.                                   */
  payments: {
    provider: 'paystack', // 'paystack' | 'stripe'
    stripePublishableKey: '',
    paystackPublicKey: '', // pk_live_... / pk_test_...
    currency: 'GHS',
    currencySymbol: '₵',
  },

  /* ---- Google Maps ----------------------------------------
     Add a JavaScript API key for a live embed. Left blank => a
     styled placeholder with a working "Get Directions" link that
     uses the address query below.                                  */
  maps: {
    apiKey: '', // AIza...
    query: 'Stitch Mien, Ecowas Road, Madina, Accra, Ghana',
    lat: 5.6742,   // approximate — Madina, Accra
    lng: -0.1669,
    zoom: 16,
    placeName: 'Stitch Mien',
  },

  /* ---- Live chat ------------------------------------------
     Fallback panel hands off to the Stitch Mien WhatsApp. Set
     provider to 'tawk' or 'crisp' with their IDs for live chat.    */
  chat: {
    provider: 'fallback', // 'tawk' | 'crisp' | 'fallback'
    tawkPropertyId: '',
    tawkWidgetId: '',
    crispWebsiteId: '',
  },

  /* ---- Customer care & retention -------------------------------
     Purchasers are saved (with consent) to a local ledger. The
     owner dashboard (admin.html) surfaces who is due for a monthly
     check-in and whose birthday / festivity is coming up, and
     pre-writes each message for one-tap send via WhatsApp or email.
     Edit the templates and calendar freely. Placeholders:
       {name} {shop} {occasion} {lastItem} {phone}
     To make sending fully automatic (no owner action), a small
     backend can import these same templates — see README.          */
  crm: {
    checkinAfterDays: 30,        // "monthly" check-in cadence
    occasionLookaheadDays: 14,   // how far ahead to surface festivities/birthdays
    templates: {
      checkin: {
        subject: 'A quick hello from {shop}',
        body: "Hi {name}! 👋 It's {shop} in Madina. Just checking in — how have you been getting on with your {lastItem}? We'd love to see you again. Reply here anytime, and thank you for being part of the family. 💛",
      },
      festivity: {
        subject: 'Happy {occasion} from {shop}!',
        body: "Hi {name}! 🎉 Everyone at {shop} wishes you a wonderful {occasion}. Thank you for being part of our family — come say hello, we've got fresh arrivals in store. 💛",
      },
      birthday: {
        subject: 'Happy Birthday, {name}! 🎂',
        body: "Happy Birthday, {name}! 🎂🎉 From all of us at {shop} — have a beautiful day. Pop in this month for a little birthday treat on us. 💛",
      },
    },
    // Fixed-date Ghana festivities. Movable feasts (Easter, Eid) — add each year.
    festivities: [
      { name: "New Year", date: '01-01' },
      { name: "Valentine's Day", date: '02-14' },
      { name: "Independence Day", date: '03-06' },
      { name: "Workers' Day", date: '05-01' },
      { name: "Mother's Day", date: '05-11' }, // approx (2nd Sun May) — adjust yearly
      { name: "Republic Day", date: '07-01' },
      { name: "Founders' Day", date: '08-04' },
      { name: "Kwame Nkrumah Memorial Day", date: '09-21' },
      { name: "Farmers' Day", date: '12-05' }, // approx (1st Fri Dec) — adjust yearly
      { name: "Christmas", date: '12-25' },
    ],
  },
};
