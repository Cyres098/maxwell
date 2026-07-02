/* =============================================================
   Unified catalog. Every sellable item — bags, materials, laces,
   accessories — uses the same shape so one cart/slideshow/grid
   can render and order any of them.

   item = {
     id, category, name, tag, desc,
     price,            // number
     unit,             // '' | 'per pair' | 'per ft²' ...  (display only)
     img,
     options: { Axis: [choices] }   // 0..n configurable axes
   }
   ============================================================= */

/* ---------------- Bags (finished bags) ---------------- */
const BAGS = [
  { id: 'weekender', name: 'The Serene Tote', tag: 'Signature', price: 680, unit: '', img: 'assets/products/bag-1.svg',
    desc: 'Soft structured tote in smooth full-grain leather.',
    options: { Colour: ['Tan', 'Cognac', 'Black'] } },
  { id: 'atelier-tote', name: 'Noir Chain Shoulder', tag: 'Bestseller', price: 520, unit: '', img: 'assets/products/bag-2.svg',
    desc: 'Evening shoulder bag with a gold-tone chain strap.',
    options: { Colour: ['Black', 'Espresso'] } },
  { id: 'noir-satchel', name: 'Ivory Grace Handbag', tag: 'New', price: 590, unit: '', img: 'assets/products/bag-3.svg',
    desc: 'Elegant top-handle bag with polished gold hardware.',
    options: { Colour: ['Ivory', 'Bone', 'Blush'] } },
  { id: 'bone-clutch', name: 'Cocoa Satchel', tag: 'Signature', price: 360, unit: '', img: 'assets/products/bag-4.svg',
    desc: 'Everyday satchel in warm cocoa and black leather.',
    options: { Colour: ['Cocoa', 'Black', 'Tan'] } },
  { id: 'rust-messenger', name: 'Soirée Clutch', tag: 'Limited', price: 240, unit: '', img: 'assets/products/bag-5.svg',
    desc: 'Compact evening clutch with a jewel-tone sheen.',
    options: { Colour: ['Silver', 'Champagne', 'Pewter'] } },
  { id: 'espresso-backpack', name: 'Boulevard Shoulder Bag', tag: 'New', price: 420, unit: '', img: 'assets/products/bag-6.svg',
    desc: 'Slouchy shoulder bag for city days and travel.',
    options: { Colour: ['Tan', 'Black', 'Rust'] } },
];

/* ---------------- Materials — cloth for traditional dresses (by the yard) ---------------- */
const FABRIC_LEN = ['2 yards', '4 yards', '6 yards'];
const MATERIALS = [
  { id: 'mat-kente', name: 'Kente Cloth', tag: 'Signature', price: 180, unit: 'per yard', img: 'assets/materials/kente.jpg', imgFallback: 'assets/products/cat-materials.svg',
    desc: 'Handwoven Ghanaian kente — bold, ceremonial and unmistakable.',
    options: { Colour: ['Royal & Gold', 'Green & Gold', 'Multi', 'Red & Black'], Length: FABRIC_LEN } },
  { id: 'mat-ankara', name: 'Ankara Wax Print', tag: 'Bestseller', price: 35, unit: 'per yard', img: 'assets/materials/ankara.jpg', imgFallback: 'assets/products/cat-materials.svg',
    desc: 'Vibrant African wax print for everyday and occasion wear.',
    options: { Colour: ['Assorted', 'Blue', 'Red', 'Green'], Length: FABRIC_LEN } },
  { id: 'mat-bazin', name: 'Bazin Riche (Damask)', tag: 'Premium', price: 60, unit: 'per yard', img: 'assets/materials/bazin.jpg', imgFallback: 'assets/products/cat-materials.svg',
    desc: 'Lustrous damask bazin — the classic for grand boubous & kaba.',
    options: { Colour: ['White', 'Royal Blue', 'Wine', 'Gold'], Length: FABRIC_LEN } },
  { id: 'mat-batik', name: 'Batik & Tie-Dye', tag: 'Handmade', price: 45, unit: 'per yard', img: 'assets/materials/batik.jpg', imgFallback: 'assets/products/cat-materials.svg',
    desc: 'Hand-dyed batik with rich, one-of-a-kind patterns.',
    options: { Colour: ['Indigo', 'Earth', 'Multi'], Length: FABRIC_LEN } },
  { id: 'mat-print', name: 'African Print (GTP)', tag: 'Everyday', price: 28, unit: 'per yard', img: 'assets/materials/print.jpg', imgFallback: 'assets/products/cat-materials.svg',
    desc: 'Crisp cotton African print for kaba & slit, shirts and more.',
    options: { Colour: ['Assorted', 'Blue', 'Orange', 'Green'], Length: FABRIC_LEN } },
  { id: 'mat-brocade', name: 'Guinea Brocade', tag: 'Classic', price: 50, unit: 'per yard', img: 'assets/materials/brocade.jpg', imgFallback: 'assets/products/cat-materials.svg',
    desc: 'Soft jacquard brocade with a subtle, elegant sheen.',
    options: { Colour: ['Cream', 'Sky', 'Rose', 'Black'], Length: FABRIC_LEN } },
];

/* ---------------- Lace fabric (sold by the yard) ---------------- */
const LACES = [
  { id: 'lace-guipure', name: 'Guipure Cord Lace', tag: 'Signature', price: 90, unit: 'per yard', img: 'assets/laces/guipure.jpg', imgFallback: 'assets/products/cat-laces.svg',
    desc: 'Bold corded guipure with rich raised motifs — a kaba & slit favourite.',
    options: { Colour: ['Wine', 'Gold', 'Royal Blue', 'White'], Length: ['1 yard', '2.5 yards', '5 yards'] } },
  { id: 'lace-french', name: 'French Chantilly Lace', tag: 'New', price: 75, unit: 'per yard', img: 'assets/laces/french.jpg', imgFallback: 'assets/products/cat-laces.svg',
    desc: 'Fine, soft-draping Chantilly lace with delicate floral detail.',
    options: { Colour: ['Ivory', 'Blush', 'Black'], Length: ['1 yard', '2.5 yards', '5 yards'] } },
  { id: 'lace-sequined', name: 'Sequined Net Lace', tag: 'Bestseller', price: 110, unit: 'per yard', img: 'assets/laces/sequined.jpg', imgFallback: 'assets/products/cat-laces.svg',
    desc: 'Shimmering sequinned net lace for standout occasion wear.',
    options: { Colour: ['Gold', 'Silver', 'Emerald', 'Rose'], Length: ['1 yard', '2.5 yards', '5 yards'] } },
  { id: 'lace-tulle', name: 'Beaded Tulle Lace', tag: 'Premium', price: 130, unit: 'per yard', img: 'assets/laces/tulle.jpg', imgFallback: 'assets/products/cat-laces.svg',
    desc: 'Hand-beaded tulle lace with a soft, luxurious finish.',
    options: { Colour: ['Champagne', 'Ivory', 'Powder Blue'], Length: ['1 yard', '2.5 yards', '5 yards'] } },
  { id: 'lace-voile', name: 'Swiss Voile Lace', tag: 'Classic', price: 85, unit: 'per yard', img: 'assets/laces/voile.jpg', imgFallback: 'assets/products/cat-laces.svg',
    desc: 'Breathable embroidered Swiss voile — everyday elegance.',
    options: { Colour: ['White', 'Sky', 'Lilac'], Length: ['1 yard', '2.5 yards', '5 yards'] } },
  { id: 'lace-embroidered', name: 'Embroidered Organza Lace', tag: 'New', price: 95, unit: 'per yard', img: 'assets/laces/embroidered.jpg', imgFallback: 'assets/products/cat-laces.svg',
    desc: 'Crisp organza lace with colourful embroidered blooms.',
    options: { Colour: ['Coral', 'Teal', 'Cream'], Length: ['1 yard', '2.5 yards', '5 yards'] } },
];

/* ---------------- Accessories (individual) ---------------- */
const ACCESSORIES = [
  { id: 'acc-bifold', name: 'Bifold Wallet', tag: 'Signature', price: 120, unit: '', img: 'assets/accessories/wallet.svg',
    desc: 'Slim bifold in full-grain leather, six card slots.',
    options: { Colour: ['Cognac', 'Espresso', 'Bone'] } },
  { id: 'acc-cardholder', name: 'Card Holder', tag: 'Everyday', price: 70, unit: '', img: 'assets/accessories/card-holder.svg',
    desc: 'Minimal three-slot card holder, edge-painted.',
    options: { Colour: ['Charcoal', 'Rust'] } },
  { id: 'acc-strap', name: 'Detachable Shoulder Strap', tag: 'Add-on', price: 90, unit: '', img: 'assets/accessories/strap.svg',
    desc: 'Adjustable strap with solid brass snap hooks.',
    options: { Colour: ['Cognac', 'Black'] } },
  { id: 'acc-charm', name: 'Leather Keychain Charm', tag: 'Gift', price: 28, unit: '', img: 'assets/accessories/charm.svg',
    desc: 'Hand-cut tassel charm on a brass ring.',
    options: { Colour: ['Tan', 'Espresso', 'Rust'] } },
  { id: 'acc-passport', name: 'Passport Sleeve', tag: 'Travel', price: 85, unit: '', img: 'assets/accessories/passport.svg',
    desc: 'Slim passport sleeve with an inner pocket.',
    options: { Colour: ['Chestnut', 'Charcoal'] } },
  { id: 'acc-belt', name: 'Full-Grain Belt', tag: 'Bestseller', price: 110, unit: '', img: 'assets/accessories/belt.svg',
    desc: 'Single-piece belt with a brushed brass buckle.',
    options: { Size: ['32', '34', '36', '38'], Colour: ['Cognac', 'Black'] } },
];

/* ---------------- Registries ---------------- */
window.CUIR_CATALOG = [...BAGS, ...MATERIALS, ...LACES, ...ACCESSORIES];
window.CUIR_PRODUCTS = BAGS; // homepage bag slideshow (kept for clarity)
window.CUIR_CATEGORY_META = {
  bags:        { label: 'Bags' },
  materials:   { label: 'Materials' },
  laces:       { label: 'Laces' },
  accessories: { label: 'Accessories' },
};
window.CUIR_BY_CATEGORY = function (cat) {
  return cat === 'bags' ? BAGS : window.CUIR_CATALOG.filter((i) => i.category === cat);
};
window.CUIR_FIND = function (id) { return window.CUIR_CATALOG.find((i) => i.id === id); };

// tag each item with its category for filtering
BAGS.forEach((i) => (i.category = 'bags'));
MATERIALS.forEach((i) => (i.category = 'materials'));
LACES.forEach((i) => (i.category = 'laces'));
ACCESSORIES.forEach((i) => (i.category = 'accessories'));

/* Real photos (downloaded from the Openverse commons) are served as .jpg;
   the original generated .svg is kept as an automatic onerror fallback so a
   missing/blocked photo never leaves an empty card. Swap the .jpg files for
   Stitch Mien's own product shots to go live — paths stay the same. */
window.CUIR_CATALOG.forEach((i) => {
  if (i.img && i.img.endsWith('.svg')) {
    i.imgFallback = i.img;
    i.img = i.img.replace(/\.svg$/, '.jpg');
  }
});
