/* ============================================================
   Velvet Vogue — Admin Script
   ============================================================ */

'use strict';

// ── Helper to resolve PHP API endpoint URL ──
function getApiUrl(endpoint) {
  if (window.location.protocol === 'file:' || (window.location.port && window.location.port !== '80' && window.location.port !== '443')) {
    return `http://localhost/webV2/backend/${endpoint}`;
  }
  return `./backend/${endpoint}`;
}

// ── Default Products (same as main site) ──────────────────────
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

// ── Auth (Strictly validated via MySQL Database) ────────────────
async function doLogin() {
  const user = document.getElementById('loginUser').value.trim();
  const pass = document.getElementById('loginPass').value.trim();
  const err = document.getElementById('loginError');

  if (!user || !pass) {
    err.textContent = 'Please enter both username and password';
    err.style.display = 'block';
    return;
  }

  try {
    const res = await fetch(getApiUrl('login.php'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user, password: pass })
    });

    const data = await res.json();

    if (res.ok && data.success) {
      sessionStorage.setItem('maison_admin', '1');
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('dashboard').style.display = 'flex';
      initDashboard();
      err.style.display = 'none';
    } else {
      err.textContent = data.message || 'Invalid username or password (Database verification failed)';
      err.style.display = 'block';
      document.getElementById('loginPass').value = '';
    }
  } catch (e) {
    err.textContent = 'XAMPP Server Error: Apache & MySQL must be running in XAMPP to validate credentials.';
    err.style.display = 'block';
    document.getElementById('loginPass').value = '';
  }
}

function doLogout() {
  sessionStorage.removeItem('maison_admin');
  location.reload();
}

// Enter key login
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && document.getElementById('loginScreen').style.display !== 'none') {
    doLogin();
  }
});

// ── Data & PHP Sync ───────────────────────────────────────────
async function fetchProductsFromBackend() {
  try {
    const res = await fetch(getApiUrl('products.php'));
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        localStorage.setItem('maison_products', JSON.stringify(data));
        renderOverview();
        renderTable();
        return data;
      }
    }
  } catch (e) {
    console.log('PHP Backend offline, using local cached products.');
  }
  return getProducts();
}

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

function saveProducts(products) {
  localStorage.setItem('maison_products', JSON.stringify(products));
}

function getNextId() {
  const products = getProducts();
  return products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
}

// ── SVG Thumbnail ──────────────────────────────────────────────
function thumbSVG(product) {
  if (product.images && product.images.length > 0) {
    return `<div style="width:48px;height:60px;background:var(--surface-2);border-radius:2px;overflow:hidden;display:flex;align-items:center;justify-content:center"><img src="${product.images[0]}" style="width:100%;height:100%;object-fit:cover" alt="Thumb"></div>`;
  }
  const p = product.svgPalette || { bg: '#1a1209', figure: '#c9a96e', accent: '#2d1f0e' };
  return `<svg viewBox="0 0 48 60" xmlns="http://www.w3.org/2000/svg" style="width:48px;height:60px">
    <rect width="48" height="60" fill="${p.bg}"/>
    <ellipse cx="24" cy="14" rx="8" ry="9" fill="${p.figure}" opacity="0.7"/>
    <path d="M12 24 Q18 22 24 23 Q30 22 36 24 L38 58 Q24 61 10 58 Z" fill="${p.accent}" stroke="${p.figure}" stroke-width="0.5"/>
    <rect x="19" y="23" width="10" height="7" rx="1" fill="${p.figure}" opacity="0.6"/>
  </svg>`;
}

// ── Views ──────────────────────────────────────────────────────
function showView(name, btn) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));

  const view = document.getElementById(`view-${name}`);
  if (view) view.classList.add('active');
  if (btn) btn.classList.add('active');

  const titles = {
    overview: 'Dashboard Overview',
    products: 'All Products',
    add: 'Add New Product',
    promo: 'Promotion Banner Configuration'
  };
  document.getElementById('topbarTitle').textContent = titles[name] || name;

  if (name === 'overview') renderOverview();
  if (name === 'products') renderTable();

  // Close mobile sidebar
  closeMobileSidebar();
}

// ── Overview ───────────────────────────────────────────────────
function renderOverview() {
  const products = getProducts();
  const cart = JSON.parse(localStorage.getItem('maison_cart') || '[]');
  const revenue = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const categories = [...new Set(products.map(p => p.category))];

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total Products</div>
      <div class="stat-value">${products.length}</div>
      <div class="stat-sub">Across ${categories.length} categories</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Cart Revenue</div>
      <div class="stat-value">$${revenue.toLocaleString()}</div>
      <div class="stat-sub">${cart.reduce((s,i) => s+i.qty,0)} items in cart</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">New Items</div>
      <div class="stat-value">${products.filter(p => p.badge === 'new').length}</div>
      <div class="stat-sub">Marked as new</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">On Sale</div>
      <div class="stat-value">${products.filter(p => p.badge === 'sale').length}</div>
      <div class="stat-sub">With discounts</div>
    </div>`;

  const recent = [...products].slice(-5).reverse();
  document.getElementById('recentProducts').innerHTML = `
    <table style="width:100%;border-collapse:collapse">
      <thead style="background:var(--surface-2)">
        <tr>
          <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;color:var(--muted)">Product</th>
          <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;color:var(--muted)">Category</th>
          <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;color:var(--muted)">Price</th>
        </tr>
      </thead>
      <tbody>
        ${recent.map(p => `<tr>
          <td style="padding:12px 14px;border-bottom:1px solid var(--border);font-size:13px">${p.name}</td>
          <td style="padding:12px 14px;border-bottom:1px solid var(--border);font-size:12px;color:var(--muted);text-transform:capitalize">${p.category}</td>
          <td style="padding:12px 14px;border-bottom:1px solid var(--border);font-size:13px;font-weight:600">$${p.price}</td>
        </tr>`).join('')}
      </tbody>
    </table>`;
}

// ── Products Table ─────────────────────────────────────────────
function renderTable(products) {
  if (!products) products = getProducts();
  const tbody = document.getElementById('productsTableBody');

  if (products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:60px;color:var(--muted);font-style:italic">No products found.</td></tr>`;
    return;
  }

  tbody.innerHTML = products.map(p => `
    <tr>
      <td>${thumbSVG(p)}</td>
      <td style="font-weight:500;max-width:200px">${p.name}</td>
      <td style="text-transform:capitalize;color:var(--muted)">${p.category}</td>
      <td style="font-weight:600">$${p.price}${p.oldPrice ? `<span style="font-size:11px;color:var(--muted);text-decoration:line-through;margin-left:6px">$${p.oldPrice}</span>` : ''}</td>
      <td>
        ${p.badge
          ? `<span class="badge badge-${p.badge}">${p.badge}</span>`
          : `<span class="badge badge-none">—</span>`}
      </td>
      <td>
        <div class="action-btns">
          <button class="btn-edit" onclick="editProduct(${p.id})">Edit</button>
          <button class="btn-delete" onclick="confirmDelete(${p.id})">Delete</button>
        </div>
      </td>
    </tr>`).join('');
}

function filterTable() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  const all = getProducts();
  const filtered = q ? all.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q)
  ) : all;
  renderTable(filtered);
}

// ── Add / Edit Product ─────────────────────────────────────────
window.currentProductImages = [];

async function saveProduct() {
  const name = document.getElementById('f-name').value.trim();
  const category = document.getElementById('f-category').value;
  const brand = document.getElementById('f-brand').value.trim() || 'Velvet Vogue Core';
  const price = parseFloat(document.getElementById('f-price').value);
  const oldPrice = parseFloat(document.getElementById('f-oldprice').value) || null;
  const desc = document.getElementById('f-desc').value.trim();
  const badge = document.getElementById('f-badge').value || null;
  const inStock = document.getElementById('f-stock').value === 'true';
  const colourName = document.getElementById('f-colour-name').value.trim() || 'Black';
  const colourHex = document.getElementById('f-colour-hex').value || '#000000';
  const sizesRaw = document.getElementById('f-sizes').value;
  const bgColor = document.getElementById('f-bg').value;
  const figureColor = document.getElementById('f-figure').value;
  const editingId = document.getElementById('editingId').value;

  if (!name || !category || !price) {
    showAdminToast('Please fill required fields (Name, Category, Price)');
    return;
  }

  const sizes = sizesRaw ? sizesRaw.split(',').map(s => s.trim()).filter(Boolean) : ['S', 'M', 'L'];
  const images = window.currentProductImages || [];

  const productData = {
    name, category, brand, price, oldPrice, description: desc, badge, sizes, 
    images, inStock, colourName, colourHex,
    svgPalette: { bg: bgColor, figure: figureColor, accent: bgColor }
  };

  try {
    const action = editingId ? 'edit' : 'add';
    const payload = editingId ? { action: 'edit', id: parseInt(editingId), ...productData } : { action: 'add', ...productData };
    const res = await fetch(getApiUrl('products.php'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      showAdminToast(data.message);
      await fetchProductsFromBackend();
      resetForm();
      showView('products', document.querySelectorAll('.sidebar-link')[1]);
      return;
    }
  } catch (e) {
    console.log('Backend API offline, saving to local cache fallback');
  }

  const products = getProducts();

  if (editingId) {
    // Update
    const idx = products.findIndex(p => p.id === parseInt(editingId));
    if (idx !== -1) {
      products[idx] = { ...products[idx], ...productData };
      showAdminToast('✦ Product updated successfully');
    }
  } else {
    // Add new
    productData.id = getNextId();
    products.push(productData);
    showAdminToast('✦ Product added successfully');
  }

  saveProducts(products);
  resetForm();
  showView('products', document.querySelectorAll('.sidebar-link')[1]);
  renderTable();
}

function editProduct(id) {
  const products = getProducts();
  const product = products.find(p => p.id === id);
  if (!product) return;

  document.getElementById('editingId').value = id;
  document.getElementById('f-name').value = product.name;
  document.getElementById('f-category').value = product.category;
  document.getElementById('f-price').value = product.price;
  document.getElementById('f-oldprice').value = product.oldPrice || '';
  document.getElementById('f-desc').value = product.description || '';
  document.getElementById('f-badge').value = product.badge || '';
  document.getElementById('f-sizes').value = (product.sizes || []).join(', ');
  document.getElementById('f-brand').value = product.brand || 'Velvet Vogue Core';
  document.getElementById('f-stock').value = product.inStock === false ? 'false' : 'true';
  document.getElementById('f-colour-name').value = product.colourName || '';
  document.getElementById('f-colour-hex').value = product.colourHex || '#000000';
  window.currentProductImages = [...(product.images || [])];
  renderImagePreviews();
  document.getElementById('f-bg').value = product.svgPalette?.bg || '#1a1209';
  document.getElementById('f-figure').value = product.svgPalette?.figure || '#c9a96e';
  document.getElementById('formTitle').textContent = 'Edit Product';

  showView('add', document.querySelectorAll('.sidebar-link')[2]);
}

function resetForm() {
  document.getElementById('editingId').value = '';
  document.getElementById('f-name').value = '';
  document.getElementById('f-category').value = 'outerwear';
  document.getElementById('f-price').value = '';
  document.getElementById('f-oldprice').value = '';
  document.getElementById('f-desc').value = '';
  document.getElementById('f-badge').value = '';
  document.getElementById('f-sizes').value = 'XS, S, M, L, XL';
  document.getElementById('f-brand').value = '';
  document.getElementById('f-stock').value = 'true';
  document.getElementById('f-colour-name').value = '';
  document.getElementById('f-colour-hex').value = '#000000';
  window.currentProductImages = [];
  renderImagePreviews();
  document.getElementById('f-image-url').value = '';
  document.getElementById('f-bg').value = '#1a1209';
  document.getElementById('f-figure').value = '#c9a96e';
  document.getElementById('formTitle').textContent = 'Add New Product';
}

function renderImagePreviews() {
  const container = document.getElementById('imagePreviews');
  container.innerHTML = window.currentProductImages.map((img, idx) => `
    <div style="position:relative;width:60px;height:75px;border:1px solid var(--border);border-radius:2px;overflow:hidden;flex-shrink:0;">
      <img src="${img}" style="width:100%;height:100%;object-fit:cover;display:block;">
      <button type="button" onclick="removeImage(${idx})" style="position:absolute;top:2px;right:2px;width:16px;height:16px;background:rgba(0,0,0,0.6);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:10px;padding:0;">✕</button>
    </div>
  `).join('');
}

function addImageUrl() {
  const input = document.getElementById('f-image-url');
  const val = input.value.trim();
  if (val) {
    window.currentProductImages.push(val);
    renderImagePreviews();
    input.value = '';
  }
}

function removeImage(idx) {
  window.currentProductImages.splice(idx, 1);
  renderImagePreviews();
}

function handleImageUpload(e) {
  const files = e.target.files;
  if (!files || files.length === 0) return;
  const MAX_WIDTH = 600;

  Array.from(files).forEach(file => {
    const reader = new FileReader();
    reader.onload = function(event) {
      const img = new Image();
      img.onload = function() {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > MAX_WIDTH) {
          height = Math.round(height * MAX_WIDTH / width);
          width = MAX_WIDTH;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        window.currentProductImages.push(dataUrl);
        renderImagePreviews();
      }
      img.src = event.target.result;
    }
    reader.readAsDataURL(file);
  });
  e.target.value = ''; // Reset input
}

// ── Delete ─────────────────────────────────────────────────────
let deleteTargetId = null;

function confirmDelete(id) {
  deleteTargetId = id;
  document.getElementById('confirmOverlay').classList.add('open');
}

function closeConfirm() {
  deleteTargetId = null;
  document.getElementById('confirmOverlay').classList.remove('open');
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
    if (deleteTargetId === null) return;
    try {
      const res = await fetch(getApiUrl('products.php'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id: deleteTargetId })
      });
      const data = await res.json();
      if (data.success) {
        showAdminToast(data.message);
        await fetchProductsFromBackend();
        closeConfirm();
        deleteTargetId = null;
        return;
      }
    } catch (e) {
      console.log('Backend API offline, delete fallback');
    }

    const products = getProducts().filter(p => p.id !== deleteTargetId);
    saveProducts(products);
    renderTable();
    renderOverview();
    closeConfirm();
    showAdminToast('✦ Product deleted');
    deleteTargetId = null;
  });
});

// ── Toast ──────────────────────────────────────────────────────
function showAdminToast(msg) {
  const toast = document.getElementById('adminToast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── Theme ──────────────────────────────────────────────────────
function toggleAdminTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('maison_theme', next);
}

// ── Mobile Sidebar ─────────────────────────────────────────────
function openMobileSidebar() {
  document.getElementById('sidebar').classList.add('mobile-open');
  document.getElementById('sidebarOverlay').classList.add('visible');
}

function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('mobile-open');
  document.getElementById('sidebarOverlay').classList.remove('visible');
}

// ── Init ───────────────────────────────────────────────────────
function initDashboard() {
  const saved = localStorage.getItem('maison_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  fetchProductsFromBackend();
  loadPromo();
}

// Auto-login check
window.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('maison_admin')) {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('dashboard').style.display = 'flex';
    initDashboard();
  } else {
    document.getElementById('loginUser').focus();
  }
});

// ── Promotion Banner ───────────────────────────────────────────
async function loadPromo() {
  const defaultPromo = { enabled: false, text: '', link: '', type: 'manual', duration: 5, productIds: [] };
  let promo = defaultPromo;
  try {
    const res = await fetch(getApiUrl('promo.php'));
    if (res.ok) {
      const data = await res.json();
      if (data) promo = data;
    }
  } catch (e) {
    promo = JSON.parse(localStorage.getItem('velvetvogue_promo') || JSON.stringify(defaultPromo));
  }
  
  const cb = document.getElementById('promo-enabled');
  cb.checked = promo.enabled;
  document.getElementById('promo-text').value = promo.text;
  document.getElementById('promo-link').value = promo.link || '';
  document.getElementById('promo-type').value = promo.type || 'manual';
  document.getElementById('promo-duration').value = promo.duration || 5;
  
  // Render Checkboxes
  const products = getProducts();
  const listDiv = document.getElementById('promo-products-list');
  if (listDiv) {
    const selected = new Set(promo.productIds || []);
    listDiv.innerHTML = products.map(p => `
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-bottom:8px;font-size:12px;color:var(--fg);">
        <input type="checkbox" value="${p.id}" class="promo-item-cb" ${selected.has(p.id) ? 'checked' : ''}>
        ${p.name}
      </label>
    `).join('');
  }

  togglePromoOpts(promo.enabled);
  togglePromoDuration();
}

function togglePromoOpts(force) {
  const isEnabled = force !== undefined ? force : document.getElementById('promo-enabled').checked;
  const opts = document.getElementById('promo-options');
  const knob = document.getElementById('promo-knob');
  
  if (isEnabled) {
    opts.style.opacity = '1';
    opts.style.pointerEvents = 'auto';
    knob.style.transform = 'translateX(20px)';
    knob.style.backgroundColor = 'var(--accent)';
  } else {
    opts.style.opacity = '0.5';
    opts.style.pointerEvents = 'none';
    knob.style.transform = 'translateX(0)';
    knob.style.backgroundColor = 'var(--muted)';
  }
}

function togglePromoDuration() {
  const type = document.getElementById('promo-type').value;
  const box = document.getElementById('promo-duration-box');
  if (type === 'auto') {
    box.style.display = 'block';
  } else {
    box.style.display = 'none';
  }
}

async function savePromo() {
  const selectedIds = [];
  document.querySelectorAll('.promo-item-cb:checked').forEach(cb => selectedIds.push(parseInt(cb.value)));

  const promo = {
    enabled: document.getElementById('promo-enabled').checked,
    text: document.getElementById('promo-text').value.trim(),
    link: document.getElementById('promo-link').value.trim(),
    type: document.getElementById('promo-type').value,
    duration: parseInt(document.getElementById('promo-duration').value) || 5,
    productIds: selectedIds
  };
  
  try {
    const res = await fetch(getApiUrl('promo.php'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(promo)
    });
    const data = await res.json();
    if (data.success) {
      showAdminToast(data.message);
    }
  } catch (e) {
    console.log('Backend API offline, save promo fallback');
  }

  localStorage.setItem('velvetvogue_promo', JSON.stringify(promo));
  showAdminToast('✦ Promotion Configuration Saved');
}
