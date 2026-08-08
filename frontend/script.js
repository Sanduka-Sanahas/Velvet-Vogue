/* ============================================================
   Velvet Vogue — Main Script v2
   ============================================================ */
'use strict';

// ── Helper to resolve PHP API endpoint URL ──
function getApiUrl(endpoint) {
  if (window.location.protocol === 'file:' || (window.location.port && window.location.port !== '80' && window.location.port !== '443')) {
    return `http://localhost/webV2/backend/${endpoint}`;
  }
  return `./backend/${endpoint}`;
}

// ── Default Products ──────────────────────────────────────────
const DEFAULT_PRODUCTS = [
  {
    id: 1, name: 'The Sculptor Coat', category: 'outerwear', brand: 'Velvet Vogue Core',
    price: 1290, oldPrice: null, badge: 'new', inStock: true,
    colourName: 'Camel', colourHex: '#C19A6B',
    description: 'A masterwork in architectural tailoring. Double-faced cashmere wool sculpted into a silhouette that commands space.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'], images: ['cashmere_coat.png'],
    svgPalette: { bg: '#1a1209', figure: '#c9a96e', accent: '#2d1f0e' }
  },
  {
    id: 2, name: 'Velvet Editorial Dress', category: 'dresses', brand: 'Velvet Vogue Studio',
    price: 890, oldPrice: 1100, badge: 'sale', inStock: true,
    colourName: 'Midnight Blue', colourHex: '#0d1020',
    description: 'Crushed velvet in midnight blue. A floor-length statement dress for the woman who writes her own narrative.',
    sizes: ['XS', 'S', 'M', 'L'], images: ['dress.png'],
    svgPalette: { bg: '#0d0a06', figure: '#d4a5a5', accent: '#1a1f3d' }
  },
  {
    id: 3, name: 'Silk Cascade Blouse', category: 'tops', brand: 'Velvet Vogue Core',
    price: 420, oldPrice: null, badge: 'new', inStock: true,
    colourName: 'Champagne', colourHex: '#F7E7CE',
    description: 'Pure silk charmeuse falls in fluid layers. Effortlessly elegant, impossibly light.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'], images: ['silk_blouse.png'],
    svgPalette: { bg: '#2d2215', figure: '#e8d5b0', accent: '#3d3020' }
  },
  {
    id: 4, name: 'Tortoise Chain Belt', category: 'accessories', brand: 'Archive',
    price: 280, oldPrice: null, badge: 'new', inStock: true,
    colourName: 'Ebony', colourHex: '#25201A',
    description: 'Oversized tortoiseshell links in 18k gold plate. The finishing touch that elevates everything.',
    sizes: ['ONE'], images: ['gold_belt.png'],
    svgPalette: { bg: '#1a1209', figure: '#c9a96e', accent: '#2d1f0e' }
  },
  {
    id: 5, name: 'Oversized Tailored Blazer', category: 'outerwear', brand: 'Velvet Vogue Studio',
    price: 760, oldPrice: null, badge: null, inStock: true,
    colourName: 'Charcoal', colourHex: '#36454F',
    description: 'Power dressing redefined. Oversized shoulders, a barely-buttoned front — authority made wearable.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'], images: ['blazer.png'],
    svgPalette: { bg: '#1a1a1a', figure: '#8a8480', accent: '#2a2a2a' }
  },
  {
    id: 6, name: 'Cashmere Atelier Trench', category: 'outerwear', brand: 'Velvet Vogue Core',
    price: 1450, oldPrice: 1680, badge: 'sale', inStock: true,
    colourName: 'Rosewood', colourHex: '#65000B',
    description: 'Asymmetric draping in virgin wool and cashmere. A conversation piece tailored by master artisans in Florence.',
    sizes: ['XS', 'S', 'M', 'L'], images: ['trench.png'],
    svgPalette: { bg: '#1a1510', figure: '#d4a5a5', accent: '#2d2418' }
  },
  {
    id: 7, name: 'Structured Leather Tote', category: 'accessories', brand: 'Archive',
    price: 950, oldPrice: null, badge: 'new', inStock: true,
    colourName: 'Cognac', colourHex: '#9A463D',
    description: 'Full-grain leather. Brass hardware. A bag built to inherit. Handcrafted in Bologna.',
    sizes: ['ONE'], images: ['leather_tote.png'],
    svgPalette: { bg: '#0d0a06', figure: '#c9a96e', accent: '#1a1209' }
  },
  {
    id: 8, name: 'Noir Silk Trench', category: 'outerwear', brand: 'Velvet Vogue Studio',
    price: 1120, oldPrice: null, badge: 'new', inStock: true,
    colourName: 'Black', colourHex: '#000000',
    description: 'Heavyweight noir silk trench coat with double-breasted horn buttons and exaggerated lapels.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'], images: ['silk_trench.png'],
    svgPalette: { bg: '#1e1a14', figure: '#e8d5b0', accent: '#2d2820' }
  }
];

// ── State ──────────────────────────────────────────────────────
let cart = JSON.parse(localStorage.getItem('maison_cart') || '[]');

const CURRENT_CATALOG_VERSION = 'v3_photos';

function getProducts() {
  if (localStorage.getItem('velvet_catalog_ver') !== CURRENT_CATALOG_VERSION) {
    localStorage.setItem('velvet_catalog_ver', CURRENT_CATALOG_VERSION);
    localStorage.setItem('maison_products', JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
  }
  const stored = localStorage.getItem('maison_products');
  if (stored) {
    try {
      const arr = JSON.parse(stored);
      if (Array.isArray(arr) && arr.length > 0) {
        let updated = false;
        const merged = arr.map(p => {
          const def = DEFAULT_PRODUCTS.find(d => d.id === p.id);
          if (def && def.images && def.images.length > 0 && (!p.images || p.images.length === 0)) {
            updated = true;
            return { ...p, images: def.images };
          }
          return p;
        });
        if (updated) {
          localStorage.setItem('maison_products', JSON.stringify(merged));
          return merged;
        }
        return arr;
      }
    } catch (e) {}
  }
  localStorage.setItem('maison_products', JSON.stringify(DEFAULT_PRODUCTS));
  return DEFAULT_PRODUCTS;
}

// ── Fetch from PHP MySQL Backend ──────────────────────────────
async function fetchProductsFromBackend() {
  try {
    const res = await fetch(getApiUrl('products.php'));
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        localStorage.setItem('maison_products', JSON.stringify(data));
        renderProducts();
        renderLookbook();
      }
    }
  } catch (e) {
    console.log('PHP Backend offline or unavailable, using local cached data.');
  }
}

// ── Product Media Abstraction ──────────────────────────────────
function getProductMedia(product) {
  if (product.images && product.images.length > 0) {
    return `<img src="${product.images[0]}" class="pcard-img" style="width:100%;height:100%;object-fit:cover;display:block;position:absolute;inset:0;z-index:1" alt="${product.name}">`;
  }
  return makeSVG(product);
}

// ── SVG Fashion Illustration ───────────────────────────────────
function makeSVG(product) {
  const p = product.svgPalette || { bg:'#1a1209', figure:'#c9a96e', accent:'#2d1f0e' };
  const figs = [
    // figure A — dress
    `<ellipse cx="200" cy="130" rx="35" ry="40" fill="${p.figure}" opacity=".72"/>
     <rect x="183" y="165" width="34" height="24" rx="4" fill="${p.figure}" opacity=".6"/>
     <path d="M130 190 Q150 184 200 188 Q250 184 270 190 L292 448 Q200 464 108 448 Z" fill="${p.accent}" stroke="${p.figure}" stroke-width="1.4"/>
     <path d="M200 188 L168 258 L148 406" stroke="${p.figure}" stroke-width="1" fill="none" opacity=".55"/>
     <path d="M200 188 L232 258 L252 406" stroke="${p.figure}" stroke-width="1" fill="none" opacity=".55"/>
     <path d="M130 190 Q100 268 95 366" stroke="${p.figure}" stroke-width="18" stroke-linecap="round" fill="none" opacity=".55"/>
     <path d="M270 190 Q300 268 305 366" stroke="${p.figure}" stroke-width="18" stroke-linecap="round" fill="none" opacity=".55"/>
     <ellipse cx="200" cy="100" rx="38" ry="42" fill="${p.bg}" opacity=".98"/>
     <path d="M164 102 Q155 188 162 288" stroke="${p.bg}" stroke-width="18" fill="none"/>
     <rect x="180" y="448" width="22" height="140" rx="3" fill="${p.bg}" opacity=".88"/>
     <rect x="212" y="448" width="22" height="140" rx="3" fill="${p.bg}" opacity=".88"/>`,
    // figure B — flared skirt
    `<ellipse cx="200" cy="120" rx="32" ry="37" fill="${p.figure}" opacity=".72"/>
     <rect x="184" y="152" width="32" height="22" rx="3" fill="${p.figure}" opacity=".6"/>
     <path d="M158 175 Q178 170 200 173 Q222 170 242 175 L264 344 Q200 354 136 344 Z" fill="${p.accent}" stroke="${p.figure}" stroke-width="1.4"/>
     <path d="M100 354 Q170 344 200 348 Q230 344 300 354 L312 444 Q200 458 88 444 Z" fill="${p.accent}" stroke="${p.figure}" stroke-width="1" opacity=".85"/>
     <path d="M158 175 Q132 248 126 338" stroke="${p.figure}" stroke-width="16" stroke-linecap="round" fill="none" opacity=".55"/>
     <path d="M242 175 Q268 248 274 338" stroke="${p.figure}" stroke-width="16" stroke-linecap="round" fill="none" opacity=".55"/>
     <ellipse cx="200" cy="91" rx="34" ry="39" fill="${p.bg}" opacity=".96"/>
     <path d="M168 93 Q158 172 166 268" stroke="${p.bg}" stroke-width="16" fill="none"/>
     <rect x="183" y="444" width="20" height="132" rx="3" fill="${p.bg}" opacity=".85"/>
     <rect x="211" y="444" width="20" height="132" rx="3" fill="${p.bg}" opacity=".85"/>`,
    // figure C — structured jacket
    `<ellipse cx="200" cy="115" rx="34" ry="39" fill="${p.figure}" opacity=".72"/>
     <rect x="184" y="149" width="32" height="26" rx="4" fill="${p.figure}" opacity=".6"/>
     <path d="M140 176 Q164 169 200 172 Q236 169 260 176 L278 436 Q200 450 122 436 Z" fill="${p.accent}" stroke="${p.figure}" stroke-width="1.8"/>
     <path d="M200 172 L176 240 L158 395" stroke="${p.figure}" stroke-width="1.4" fill="none" opacity=".65"/>
     <path d="M200 172 L224 240 L242 395" stroke="${p.figure}" stroke-width="1.4" fill="none" opacity=".65"/>
     <rect x="147" y="300" width="106" height="10" rx="1" fill="${p.figure}" opacity=".4"/>
     <path d="M140 176 Q110 262 105 380" stroke="${p.figure}" stroke-width="22" stroke-linecap="round" fill="none" opacity=".6"/>
     <path d="M260 176 Q290 262 295 380" stroke="${p.figure}" stroke-width="22" stroke-linecap="round" fill="none" opacity=".6"/>
     <ellipse cx="200" cy="87" rx="36" ry="41" fill="${p.bg}" opacity=".97"/>
     <circle cx="200" cy="56" rx="20" ry="18" fill="${p.bg}" opacity=".97"/>
     <rect x="182" y="436" width="24" height="148" rx="3" fill="${p.bg}" opacity=".88"/>
     <rect x="213" y="436" width="24" height="148" rx="3" fill="${p.bg}" opacity=".88"/>`
  ];
  const idx = product.id % 3;
  return `<svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;position:absolute;inset:0">
    <defs>
      <radialGradient id="pg${product.id}" cx="50%" cy="32%">
        <stop offset="0%" stop-color="${p.accent}" stop-opacity=".85"/>
        <stop offset="100%" stop-color="${p.bg}" stop-opacity="1"/>
      </radialGradient>
      <linearGradient id="pgl${product.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.figure}" stop-opacity=".04"/>
        <stop offset="100%" stop-color="${p.bg}" stop-opacity=".55"/>
      </linearGradient>
    </defs>
    <rect width="400" height="600" fill="url(#pg${product.id})"/>
    <rect width="400" height="600" fill="url(#pgl${product.id})"/>
    <g transform="translate(0,28)">${figs[idx]}</g>
    <line x1="20" y1="18" x2="72" y2="18" stroke="${p.figure}" stroke-width="0.5" opacity=".28"/>
    <text x="20" y="578" fill="${p.figure}" font-size="7" opacity=".35" letter-spacing="2" font-family="serif">${product.name.toUpperCase()}</text>
  </svg>`;
}

// ── Render Product Grid ────────────────────────────────────────
function renderProducts(filter = 'all') {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const products = getProducts();
  const list = filter === 'all' ? products : products.filter(p => p.category === filter);
  grid.innerHTML = '';
  grid.classList.toggle('is-filtered', filter !== 'all');

  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:80px 0;color:var(--muted);font-family:'Cormorant Garamond',serif;font-size:20px;font-style:italic">No products in this category.</div>`;
    return;
  }

  list.forEach((product, i) => {
    const card = document.createElement('div');
    card.className = 'pcard reveal';
    card.style.transitionDelay = `${i * 0.045}s`;

    const priceHtml = product.oldPrice
      ? `<span class="pcard-price">$${product.price}</span><span class="pcard-old">$${product.oldPrice}</span>`
      : `<span class="pcard-price">$${product.price}</span>`;
    let badgeHtml = '';
    if (product.oldPrice && product.oldPrice > product.price) {
      const discount = Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
      badgeHtml = `<div class="pcard-discount-badge">-${discount}%</div>`;
    } else if (product.badge) {
      badgeHtml = `<div class="pcard-badge badge-${product.badge}">${product.badge === 'new' ? 'New' : 'Sale'}</div>`;
    }

    card.innerHTML = `
      <div class="pcard-inner">
        <div class="pcard-img-wrap">
          <div class="pcard-zoom">${getProductMedia(product)}</div>
          ${badgeHtml}
          <div class="pcard-overlay">
            <button class="btn-add" onclick="addToCart(${product.id},event)">Add to Bag</button>
            <button class="btn-eye" onclick="openModal(${product.id},event)" title="Quick view">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </button>
          </div>
        </div>
        <div class="pcard-info">
          <div class="pcard-cat">${product.category}</div>
          <div class="pcard-name">${product.name}</div>
          <div class="pcard-prices">${priceHtml}</div>
        </div>
      </div>`;

    card.addEventListener('click', e => { if (!e.target.closest('button')) openModal(product.id, e); });
    grid.appendChild(card);
  });

  observeReveal();
}

// ── Lookbook (horizontal scroll) ───────────────────────────────
function renderLookbook() {
  const track = document.getElementById('hscrollTrack');
  if (!track) return;
  const products = getProducts();
  const newest = [...products].slice(-6).reverse();
  track.innerHTML = '';
  newest.forEach(product => {
    const card = document.createElement('div');
    card.className = 'lb-card pcard';
    card.innerHTML = `
      <div class="pcard-inner">
        <div class="pcard-img-wrap">
          <div class="pcard-zoom">${getProductMedia(product)}</div>
          <div class="pcard-overlay">
            <button class="btn-add" onclick="addToCart(${product.id},event)">Add to Bag</button>
          </div>
        </div>
        <div class="pcard-info">
          <div class="pcard-cat">${product.category}</div>
          <div class="pcard-name">${product.name}</div>
          <div class="pcard-prices"><span class="pcard-price">$${product.price}</span></div>
        </div>
      </div>`;
    card.addEventListener('click', e => { if (!e.target.closest('button')) openModal(product.id, e); });
    track.appendChild(card);
  });

  // Lookbook nav
  const wrap = document.getElementById('lbScroll');
  document.getElementById('lbLeft')?.addEventListener('click', () => wrap.scrollBy({ left: -300, behavior: 'smooth' }));
  document.getElementById('lbRight')?.addEventListener('click', () => wrap.scrollBy({ left: 300, behavior: 'smooth' }));
}

// ── Cart ───────────────────────────────────────────────────────
function saveCart() { localStorage.setItem('maison_cart', JSON.stringify(cart)); updateCartUI(); }

function addToCart(productId, e) {
  if (e) e.stopPropagation();
  const product = getProducts().find(p => p.id === productId);
  if (!product) return;
  const existing = cart.find(i => i.id === productId);
  if (existing) existing.qty++;
  else cart.push({ id:productId, name:product.name, price:product.price, qty:1, size:product.sizes[0], svgPalette:product.svgPalette, category:product.category, images:product.images });
  saveCart();
  showToast(`✦ ${product.name} added to bag`);
}

function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(0, item.qty + delta);
  if (item.qty === 0) cart = cart.filter(i => i.id !== id);
  saveCart();
}

function updateCartUI() {
  const count = cart.reduce((s,i) => s+i.qty, 0);
  const total = cart.reduce((s,i) => s+i.price*i.qty, 0);
  const badge = document.getElementById('cartCount');
  const itemsEl = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');

  if (badge) { badge.textContent = count; badge.classList.toggle('show', count > 0); }

  if (!itemsEl) return;

  if (!cart.length) {
    itemsEl.innerHTML = `<div class="cart-empty">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 01-8 0"/>
      </svg>
      <span>Your shopping bag is empty</span>
      <button class="btn-ghost-link" onclick="closeCart()" style="margin-top:10px;font-size:12px;cursor:pointer">Explore Collection →</button>
    </div>`;
    if (footerEl) footerEl.style.display = 'none';
    return;
  }

  if (footerEl) { 
    footerEl.style.display = 'block'; 
    document.getElementById('cartTotal').textContent = `$${total.toLocaleString()}`; 
  }

  itemsEl.innerHTML = cart.map(item => {
    const p = item.svgPalette || { bg:'#1a1209', figure:'#c9a96e', accent:'#2d1f0e' };
    const imgHtml = (item.images && item.images.length > 0) 
      ? `<img src="${item.images[0]}" style="width:100%;height:100%;object-fit:cover" alt="${item.name}">`
      : `<svg viewBox="0 0 72 90" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">
          <rect width="72" height="90" fill="${p.bg}"/>
          <ellipse cx="36" cy="22" rx="13" ry="14" fill="${p.figure}" opacity=".65"/>
          <path d="M18 37 Q27 34 36 35 Q45 34 54 37 L58 88 Q36 92 14 88 Z" fill="${p.accent}" stroke="${p.figure}" stroke-width=".7"/>
          <rect x="24" y="36" width="24" height="9" rx="2" fill="${p.figure}" opacity=".55"/>
        </svg>`;
    return `<div class="cart-item">
      <div class="cart-item-img">
        ${imgHtml}
      </div>
      <div class="cart-item-details">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-size">Size: ${item.size}</div>
        <div class="cart-item-controls">
          <div class="cart-item-qty">
            <button class="qty-btn" onclick="updateQty(${item.id},-1)" title="Decrease">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" onclick="updateQty(${item.id},1)" title="Increase">+</button>
          </div>
          <button class="cart-item-remove" onclick="removeItemFromCart(${item.id})" title="Remove item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>
      <div class="cart-item-price">$${(item.price*item.qty).toLocaleString()}</div>
    </div>`;
  }).join('');
}

function removeItemFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
}
window.removeItemFromCart = removeItemFromCart;

// ── Modal ──────────────────────────────────────────────────────
let selSize = null;

function openModal(productId, e) {
  if (e) e.stopPropagation();
  const product = getProducts().find(p => p.id === productId);
  if (!product) return;
  selSize = product.sizes[0];

  let mediaHtml = getProductMedia(product);
  if (product.images && product.images.length > 1) {
    mediaHtml = `
      <div style="position:relative;width:100%;height:calc(100% - 80px)">
        <img id="modalMainImg" src="${product.images[0]}" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0" alt="${product.name}">
      </div>
      <div class="modal-gallery" style="display:flex;gap:10px;height:70px;margin-top:10px;overflow-x:auto;">
        ${product.images.map((img, idx) => `
          <button onclick="setModalImage('${img}', this)" class="modal-thumb" style="width:50px;height:70px;flex-shrink:0;border:1px solid ${idx===0 ? 'var(--accent)' : 'var(--border)'};overflow:hidden;padding:0;display:block">
            <img src="${img}" style="width:100%;height:100%;object-fit:cover;display:block">
          </button>
        `).join('')}
      </div>
    `;
  }
  document.getElementById('modalImage').innerHTML = mediaHtml;

  document.getElementById('modalBody').innerHTML = `
    <div class="modal-cat">${product.category}</div>
    <h2 class="modal-name">${product.name}</h2>
    <div class="modal-price">$${product.price}${product.oldPrice ? `<span style="font-size:14px;color:var(--muted);text-decoration:line-through;margin-left:10px">$${product.oldPrice}</span>` : ''}</div>
    <p class="modal-desc">${product.description}</p>
    <div class="size-label">Size</div>
    <div class="size-options">
      ${product.sizes.map(s => `<button class="size-btn${s===selSize?' active':''}" onclick="pickSize('${s}',this)">${s}</button>`).join('')}
    </div>
    <div style="display:flex;flex-direction:column;gap:10px">
      <button class="btn-editorial" onclick="addToCart(${product.id});closeModal()" style="width:100%;justify-content:center">
        <span>Add to Bag</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
      </button>
    </div>`;

  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function pickSize(size, btn) {
  selSize = size;
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

function setModalImage(url, btn) {
  const main = document.getElementById('modalMainImg');
  if (main) main.src = url;
  document.querySelectorAll('.modal-thumb').forEach(b => b.style.borderColor = 'var(--border)');
  if (btn) btn.style.borderColor = 'var(--accent)';
}

// ── Cart open/close ────────────────────────────────────────────
function openCart() { document.getElementById('cartOverlay').classList.add('open'); document.body.style.overflow='hidden'; }
function closeCart() { document.getElementById('cartOverlay').classList.remove('open'); document.body.style.overflow=''; }

// ── Toast ──────────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}
window.showToast = showToast;

// ── Subscribe handler ─────────────────────────────────────────
async function handleSubscribe(btn) {
  const input = btn.previousElementSibling;
  if (input && input.value.includes('@')) {
    const email = input.value.trim();
    try {
      const res = await fetch(getApiUrl('subscribe.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email })
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message);
      } else {
        showToast(data.message || '✦ Welcome to the inner circle');
      }
    } catch (e) {
      showToast('✦ Welcome to the inner circle');
    }
    input.value = '';
  } else {
    showToast('Please enter a valid email address');
  }
}
window.handleSubscribe = handleSubscribe;

// ── Checkout handler ───────────────────────────────────────────
async function checkoutOrder() {
  if (!cart.length) {
    showToast('Your bag is empty');
    return;
  }
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  try {
    const res = await fetch(getApiUrl('orders.php'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: cart, totalAmount: total })
    });
    const data = await res.json();
    if (data.success) {
      showToast(data.message);
      cart = [];
      saveCart();
      closeCart();
      return;
    }
  } catch (e) {
    console.log('Order saved locally (PHP API offline)');
  }
  showToast('✦ Redirecting to checkout...');
  cart = [];
  saveCart();
  closeCart();
}
window.checkoutOrder = checkoutOrder;

// ── Video mute ─────────────────────────────────────────────────
let isMuted = true;
function toggleMute() {
  const video = document.getElementById('heroVideo');
  if (!video) return;
  isMuted = !isMuted;
  video.muted = isMuted;
  const icon = document.getElementById('muteIcon');
  const label = document.getElementById('muteLabel');
  if (label) label.textContent = isMuted ? 'Sound' : 'Muted';
  if (icon) {
    icon.innerHTML = isMuted
      ? `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>`
      : `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>`;
  }
}
window.toggleMute = toggleMute;

// ── Scroll Reveal ──────────────────────────────────────────────
function observeReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => io.observe(el));
}

// ── Nav scroll ─────────────────────────────────────────────────
function handleNavScroll() {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 60);
}

// ── Theme ──────────────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('maison_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
}
function toggleTheme() {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('maison_theme', next);
}

// ── Cursor ─────────────────────────────────────────────────────
function initCursor() {
  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');
  if (!cursor || !ring) return;
  let mx=0,my=0,rx=0,ry=0;
  document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; cursor.style.left=mx+'px'; cursor.style.top=my+'px'; });
  (function animRing(){ rx+=(mx-rx)*.11; ry+=(my-ry)*.11; ring.style.left=rx+'px'; ring.style.top=ry+'px'; requestAnimationFrame(animRing); })();
  document.querySelectorAll('a,button,.pcard,.ftab,.lb-nav-btn').forEach(el => {
    el.addEventListener('mouseenter',()=>{cursor.classList.add('big');ring.classList.add('big')});
    el.addEventListener('mouseleave',()=>{cursor.classList.remove('big');ring.classList.remove('big')});
  });
}

// ── Parallax ───────────────────────────────────────────────────
function initParallax() {
  window.addEventListener('scroll', () => {
    const veil = document.querySelector('.hero-veil');
    if (veil) veil.style.opacity = Math.min(0.95, 0.6 + window.scrollY / 800);
  }, { passive: true });
}

// ── Mobile Menu ─────────────────────────────────────────────────
function initMobileMenu() {
  const ham = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  ham?.addEventListener('click', () => {
    ham.classList.toggle('open');
    menu.classList.toggle('open');
    document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
  });
  document.querySelectorAll('.m-link').forEach(l => l.addEventListener('click', () => {
    ham.classList.remove('open');
    menu.classList.remove('open');
    document.body.style.overflow = '';
  }));
}

// ── Filters ─────────────────────────────────────────────────────
function initFilters() {
  document.querySelectorAll('.ftab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.ftab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.getAttribute('data-filter') || 'all';
      renderProducts(filter);
    });
  });
}

// ── Promo Popup ────────────────────────────────────────────────
function initPromoPopup() {
  const promoStr = localStorage.getItem('velvetvogue_promo');
  if (!promoStr) return;
  
  try {
    const promo = JSON.parse(promoStr);
    if (!promo.enabled) return;
    if (sessionStorage.getItem('velvetvogue_promo_closed')) return;

    const overlay = document.createElement('div');
    overlay.className = 'promo-popup-overlay';
    overlay.id = 'promoOverlay';

    const linkHTML = promo.link ? `<a href="${promo.link}" class="promo-link-btn">Shop Now</a>` : '';

    let productsHTML = '';
    if (promo.productIds && promo.productIds.length > 0) {
      const allProducts = getProducts();
      const attachedProducts = allProducts.filter(p => promo.productIds.includes(p.id));
      if (attachedProducts.length > 0) {
        productsHTML = `<div class="promo-products-row">`;
        attachedProducts.forEach(p => {
          const priceHtml = p.oldPrice 
            ? `<span class="pcard-price">$${p.price}</span><span class="pcard-old" style="font-size:10px;text-decoration:line-through;color:var(--muted);margin-left:4px">$${p.oldPrice}</span>` 
            : `<span class="pcard-price">$${p.price}</span>`;
            
          let discountBadge = '';
          if (p.oldPrice && p.oldPrice > p.price) {
            const discount = Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
            discountBadge = `<div class="pcard-discount-badge" style="width:40px;height:40px;font-size:14px;top:-6px;left:-6px;">-${discount}%</div>`;
          }

          productsHTML += `
            <div class="pcard reveal" style="transform:none;opacity:1;cursor:pointer" onclick="openModal(${p.id}, event)">
              <div class="pcard-inner" style="pointer-events:none">
                <div class="pcard-img-wrap" style="height:140px">
                  <div class="pcard-zoom">${getProductMedia(p)}</div>
                  ${discountBadge}
                </div>
                <div class="pcard-info" style="padding:12px;pointer-events:auto">
                  <div class="pcard-cat">${p.category}</div>
                  <div class="pcard-name" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.name}</div>
                  <div class="pcard-prices" style="font-size:12px">${priceHtml}</div>
                </div>
              </div>
            </div>`;
        });
        productsHTML += `</div>`;
      }
    }

    overlay.innerHTML = `
      <div class="promo-popup-box">
        <button class="promo-close" id="promoClose">✕</button>
        <div class="promo-text">${promo.text}</div>
        ${linkHTML}
        ${productsHTML}
      </div>
    `;

    document.body.appendChild(overlay);

    const closePromo = () => {
      overlay.classList.remove('active');
      sessionStorage.setItem('velvetvogue_promo_closed', '1');
      setTimeout(() => overlay.remove(), 600);
    };

    document.getElementById('promoClose').addEventListener('click', closePromo);

    // Show after slight delay to allow preloader to finish
    setTimeout(() => {
      overlay.classList.add('active');
      if (promo.type === 'auto') {
        setTimeout(closePromo, (promo.duration || 5) * 1000);
      }

      const row = overlay.querySelector('.promo-products-row');
      if (row && row.children.length > 1) {
        let scrollPos = 0;
        let isHovered = false;
        row.addEventListener('mouseenter', () => isHovered = true);
        row.addEventListener('mouseleave', () => isHovered = false);
        
        const scrollInterval = setInterval(() => {
          if (!document.getElementById('promoOverlay')) {
            clearInterval(scrollInterval);
            return;
          }
          if (!isHovered) {
             const card = row.children[0];
             const maxScroll = row.scrollWidth - row.clientWidth;
             if (maxScroll <= 0) return;
             
             scrollPos += card.offsetWidth + 16;
             if (scrollPos > maxScroll + 10) scrollPos = 0;
             row.scrollTo({ left: scrollPos, behavior: 'smooth' });
          }
        }, 2200);
      }
    }, 2800);
  } catch(e) {
    console.error('Failed to parse promo payload', e);
  }
}


// ── Preloader ──────────────────────────────────────────────────
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    document.body.style.overflow = 'hidden';
    window.addEventListener('load', () => {
      // Ensure the text assemble animation has time to finish
      const minDuration = 1800; // 1.8s
      const timeElapsed = performance.now();
      const delay = Math.max(0, minDuration - timeElapsed);
      
      setTimeout(() => {
        preloader.classList.add('hidden');
        document.body.style.overflow = '';
        setTimeout(() => {
          preloader.style.display = 'none';
        }, 800);
      }, delay);
    });
  }
}
initPreloader();

// ── Auto-changing Reviews ────────────────────────────────────────
const CUSTOMER_REVIEWS = [
  { text: "The cashmere trench is an absolute masterpiece. It moves with such elegance and feels like second skin. Truly unparalleled craftsmanship.", name: "Eleanor Vance", city: "London" },
  { text: "Velvet Vogue redefines what modern luxury should be. Every piece I own from the SS 2026 collection speaks volumes without saying a word.", name: "Juliette Moreau", city: "Paris" },
  { text: "I wore the sculpted blazer to a gala and the silhouette was immaculate. It's not just fashion, it's architectural art for the body.", name: "Sophia Lin", city: "New York" },
  { text: "A breathtaking approach to sustainable fashion. The draped wool skirt is the most complimented piece in my entire wardrobe.", name: "Isabella Rossi", city: "Milan" },
  { text: "Uncompromising quality. You can feel the intention and hours of master tailoring behind every single stitch.", name: "Clara Hughes", city: "Toronto" },
  { text: "The oversized tailored blazer gives me an unparalleled sense of confidence. It is power dressing executed to perfection.", name: "Amara Okonjo", city: "Lagos" },
  { text: "I've never experienced fabric quite like this. The silk cascade blouse flows like water and catches the light beautifully.", name: "Mei Chen", city: "Shanghai" },
  { text: "Every delivery from Velvet Vogue feels like receiving a work of art. The packaging, the garments—pure perfection.", name: "Olivia Jensen", city: "Copenhagen" },
  { text: "The structured leather tote is an absolute daily essential. It bridges the gap between functional design and high fashion perfectly.", name: "Victoria Webb", city: "Sydney" }
];

function initAutoReviews() {
  const reviewCard = document.querySelector('.rev-card.featured');
  const reviewImages = document.querySelectorAll('.rev-image');
  if (!reviewCard) return;

  let currentIndex = 0;

  setInterval(() => {
    // Fade out text content
    const textEl = reviewCard.querySelector('.rev-text');
    const authorEl = reviewCard.querySelector('.rev-author');
    if (textEl) textEl.classList.add('animating-out');
    if (authorEl) authorEl.classList.add('animating-out');

    setTimeout(() => {
      // Advance index
      currentIndex = (currentIndex + 1) % CUSTOMER_REVIEWS.length;
      const reviewData = CUSTOMER_REVIEWS[currentIndex];

      // Update text content
      const nameEl = reviewCard.querySelector('.ra-name');
      const cityEl = reviewCard.querySelector('.ra-city');
      
      if (textEl) {
        textEl.innerHTML = `"${reviewData.text}"`;
      }
      if (nameEl) nameEl.textContent = reviewData.name;
      if (cityEl) cityEl.textContent = reviewData.city;

      // Update image (crossfade)
      if (reviewImages.length > 0) {
        reviewImages.forEach((img, i) => {
          if (i === (currentIndex % reviewImages.length)) {
            img.classList.add('active');
          } else {
            img.classList.remove('active');
          }
        });
      }

      // Fade in text content
      setTimeout(() => {
        if (textEl) textEl.classList.remove('animating-out');
        if (authorEl) authorEl.classList.remove('animating-out');
      }, 50);

    }, 600); // Wait for text to fade out

  }, 6000); // Change every 6 seconds
}

// ── Init ───────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initCursor();
  initParallax();
  initMobileMenu();
  initFilters();

  renderProducts();
  renderLookbook();
  updateCartUI();
  fetchProductsFromBackend();

  window.addEventListener('scroll', handleNavScroll, { passive:true });

  document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);
  document.getElementById('cartBtn')?.addEventListener('click', openCart);
  document.getElementById('cartClose')?.addEventListener('click', closeCart);
  document.getElementById('cartBackdrop')?.addEventListener('click', closeCart);
  document.getElementById('modalClose')?.addEventListener('click', closeModal);
  document.getElementById('modalBackdrop')?.addEventListener('click', closeModal);

  document.addEventListener('keydown', e => { if (e.key==='Escape'){closeModal();closeCart();
    const promo = document.getElementById('promoOverlay');
    if(promo && promo.classList.contains('active')) document.getElementById('promoClose').click();
  } });

  observeReveal();
  setTimeout(observeReveal, 300);
  initPromoPopup();
  initAutoReviews();
});

// Expose globals
window.addToCart = addToCart;
window.openModal = openModal;
window.closeModal = closeModal;
window.pickSize = pickSize;
window.updateQty = updateQty;
window.openCart = openCart;
window.closeCart = closeCart;
window.setModalImage = setModalImage;
