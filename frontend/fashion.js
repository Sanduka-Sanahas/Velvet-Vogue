/* ============================================================
   Velvet Vogue — Fashion Filter Logic
   ============================================================ */

'use strict';

function getApiUrl(endpoint) {
  if (window.location.protocol === 'file:' || (window.location.port && window.location.port !== '80' && window.location.port !== '443')) {
    return `http://localhost/webV2/backend/${endpoint}`;
  }
  return `./backend/${endpoint}`;
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!document.getElementById('fashionSidebar')) return;

  // Try to load fresh products from PHP backend first
  try {
    const res = await fetch(getApiUrl('products.php'));
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        localStorage.setItem('maison_products', JSON.stringify(data));
      }
    }
  } catch (e) {
    console.log('Backend offline on fashion page, using cached data.');
  }

  // State
  let products = getProducts();
  const state = {
    brands: new Set(),
    colours: new Set(),
    sizes: new Set(),
    types: new Set(),
    minPrice: null,
    maxPrice: null,
    stock: 'all' // 'all', 'in', 'out'
  };

  // Elements
  const grid = document.getElementById('fashionGrid');
  const activeGroup = document.getElementById('activeFiltersGroup');
  const activeTagsContainer = document.getElementById('fActiveTags');
  const fBrands = document.getElementById('fBrands');
  const fColours = document.getElementById('fColours');
  
  // 1. DYNAMICALLY BUILD OPTIONS FROM PRODUCTS
  const uniqueBrands = [...new Set(products.map(p => p.brand || 'Velvet Vogue Core'))];
  const uniqueColours = [];
  const colorMap = new Map();

  products.forEach(p => {
    if (p.colourName && p.colourHex) {
      if (!colorMap.has(p.colourName)) {
        colorMap.set(p.colourName, p.colourHex);
        uniqueColours.push({ name: p.colourName, hex: p.colourHex });
      }
    }
  });

  // Render Brand Checkboxes
  uniqueBrands.forEach(b => {
    const label = document.createElement('label');
    label.className = 'cb-row';
    label.innerHTML = `<input type="checkbox" class="f-cb-brand" value="${b}"><div class="cb-box"></div><span>${b}</span>`;
    fBrands.appendChild(label);
  });

  // Render Colour Swatches
  uniqueColours.forEach(c => {
    const label = document.createElement('label');
    label.className = 'cb-color';
    label.title = c.name;
    label.innerHTML = `
      <input type="checkbox" class="f-cb-color" value="${c.name}" data-hex="${c.hex}">
      <span class="cc-swatch" style="background:${c.hex}"></span>
    `;
    fColours.appendChild(label);
  });

  // 2. LISTEN TO ALL INPUTS
  document.querySelectorAll('.f-cb-brand').forEach(el => el.addEventListener('change', updateFilters));
  document.querySelectorAll('.f-cb-color').forEach(el => el.addEventListener('change', updateFilters));
  document.querySelectorAll('.f-cb-size').forEach(el => el.addEventListener('change', updateFilters));
  document.querySelectorAll('.f-cb-type').forEach(el => el.addEventListener('change', updateFilters));
  document.querySelectorAll('.f-r-stock').forEach(el => el.addEventListener('change', updateFilters));
  document.getElementById('fPriceMin').addEventListener('input', updateFilters);
  document.getElementById('fPriceMax').addEventListener('input', updateFilters);
  document.getElementById('clearAllFilters').addEventListener('click', clearFilters);

  // 3. MASTER FILTER AND PIPELINE
  function updateFilters() {
    // Collect specific sets
    state.brands.clear();
    document.querySelectorAll('.f-cb-brand:checked').forEach(c => state.brands.add(c.value));
    
    state.colours.clear();
    document.querySelectorAll('.f-cb-color:checked').forEach(c => state.colours.add(c.value));
    
    state.sizes.clear();
    document.querySelectorAll('.f-cb-size:checked').forEach(c => state.sizes.add(c.value));
    
    state.types.clear();
    document.querySelectorAll('.f-cb-type:checked').forEach(c => state.types.add(c.value));
    
    // Numbers
    const min = parseFloat(document.getElementById('fPriceMin').value);
    const max = parseFloat(document.getElementById('fPriceMax').value);
    state.minPrice = isNaN(min) ? null : min;
    state.maxPrice = isNaN(max) ? null : max;

    // Radio
    const stockRadio = document.querySelector('.f-r-stock:checked');
    state.stock = stockRadio ? stockRadio.value : 'all';

    applyFilters();
  }

  function applyFilters() {
    const minP = state.minPrice !== null ? state.minPrice : 0;
    const maxP = state.maxPrice !== null ? state.maxPrice : Infinity;

    const filtered = products.filter(p => {
      const pBrand = p.brand || 'Velvet Vogue Core';
      if (state.brands.size > 0 && !state.brands.has(pBrand)) return false;

      if (state.colours.size > 0 && !state.colours.has(p.colourName)) return false;

      if (state.sizes.size > 0) {
        if (!p.sizes || !p.sizes.some(s => state.sizes.has(s))) return false;
      }

      if (state.types.size > 0 && !state.types.has(p.category)) return false;

      if (p.price < minP || p.price > maxP) return false;

      if (state.stock === 'in' && p.inStock === false) return false;
      if (state.stock === 'out' && p.inStock !== false) return false;

      return true;
    });

    renderActiveTags();
    renderFilteredProducts(filtered);
  }

  // 4. RENDER UI TAGS
  function renderActiveTags() {
    activeTagsContainer.innerHTML = '';
    let hasTags = false;

    const createTag = (label, onRemove) => {
      hasTags = true;
      const t = document.createElement('div');
      t.className = 'f-tag-pill';
      t.innerHTML = `<span>${label}</span> <button class="f-tag-remove">✕</button>`;
      t.querySelector('button').addEventListener('click', onRemove);
      return t;
    };

    state.brands.forEach(b => {
      activeTagsContainer.appendChild(createTag(b, () => {
        document.querySelector(`.f-cb-brand[value="${b}"]`).checked = false;
        updateFilters();
      }));
    });

    state.colours.forEach(c => {
      activeTagsContainer.appendChild(createTag(c, () => {
        document.querySelector(`.f-cb-color[value="${c}"]`).checked = false;
        updateFilters();
      }));
    });

    state.sizes.forEach(s => {
      activeTagsContainer.appendChild(createTag('Size: ' + s, () => {
        document.querySelector(`.f-cb-size[value="${s}"]`).checked = false;
        updateFilters();
      }));
    });

    state.types.forEach(ty => {
      activeTagsContainer.appendChild(createTag('Type: ' + ty, () => {
        document.querySelector(`.f-cb-type[value="${ty}"]`).checked = false;
        updateFilters();
      }));
    });

    if (state.minPrice !== null || state.maxPrice !== null) {
      let l = '';
      if (state.minPrice && !state.maxPrice) l = `> $${state.minPrice}`;
      else if (!state.minPrice && state.maxPrice) l = `< $${state.maxPrice}`;
      else l = `$${state.minPrice} - $${state.maxPrice}`;
      activeTagsContainer.appendChild(createTag(l, () => {
        document.getElementById('fPriceMin').value = '';
        document.getElementById('fPriceMax').value = '';
        updateFilters();
      }));
    }

    if (state.stock !== 'all') {
      const label = state.stock === 'in' ? 'In Stock' : 'Out of Stock';
      activeTagsContainer.appendChild(createTag(label, () => {
        document.querySelector('.f-r-stock[value="all"]').checked = true;
        updateFilters();
      }));
    }

    activeGroup.style.display = hasTags ? 'block' : 'none';
  }

  function clearFilters() {
    document.querySelectorAll('input[type="checkbox"]').forEach(c => c.checked = false);
    document.querySelector('.f-r-stock[value="all"]').checked = true;
    document.getElementById('fPriceMin').value = '';
    document.getElementById('fPriceMax').value = '';
    updateFilters();
  }

  // 5. RENDER PRODUCTS
  function renderFilteredProducts(list) {
    grid.innerHTML = '';
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:80px 0;color:var(--muted);font-family:'Cormorant Garamond',serif;font-size:20px;font-style:italic">No items match your criteria.</div>`;
      return;
    }
  
    list.forEach((product, i) => {
      const card = document.createElement('div');
      card.className = 'pcard reveal';
      card.style.transitionDelay = `${(i % 10) * 0.045}s`;
  
      const priceHtml = product.oldPrice
        ? `<span class="pcard-price">$${product.price}</span><span class="pcard-old">$${product.oldPrice}</span>`
        : `<span class="pcard-price">$${product.price}</span>`;
      
      let badgeHtml = '';
      if (product.inStock === false) badgeHtml = `<div class="pcard-badge" style="background:#000;color:#fff;font-weight:bold;letter-spacing:1px">SOLD OUT</div>`;
      else if (product.badge) badgeHtml = `<div class="pcard-badge badge-${product.badge}">${product.badge === 'new' ? 'New' : 'Sale'}</div>`;
  
      card.innerHTML = `
        <div class="pcard-inner">
          <div class="pcard-img-wrap">
            <div class="pcard-zoom">${getProductMedia(product)}</div>
            ${badgeHtml}
            <div class="pcard-overlay">
              <button class="btn-add" onclick="addToCart(${product.id},event)" ${product.inStock === false ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>${product.inStock === false ? 'Sold Out' : 'Add to Bag'}</button>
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

    if (window.observeReveal) setTimeout(() => observeReveal(true), 100);
  }

  // 6. DRAWER MOBILE TOGGLES
  const filterBtn = document.getElementById('mobileFilterBtn');
  const closeBtn = document.getElementById('closeFilterBtn');
  const sidebar = document.getElementById('fashionSidebar');
  const overlay = document.getElementById('fsOverlay');

  if (filterBtn) {
    filterBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }

  const closeSidebar = () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
  if (overlay) overlay.addEventListener('click', closeSidebar);


  // Init
  renderFilteredProducts(products);
});
