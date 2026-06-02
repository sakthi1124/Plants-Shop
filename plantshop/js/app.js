/* ════════════════════════════════════════
   PLANT SHOP — APP LOGIC
   ════════════════════════════════════════ */

// ── STATE ──
let currentPage = 'home';
let currentProduct = null;
let shopFilters = { category: 'all', maxPrice: 100, sort: 'default' };
let detailQty = 1;
let detailSize = null;
let detailMaterial = null;
let detailColor = null;
let detailColorName = '';

// ── ROUTER ──
const routes = {
  home:    renderHome,
  shop:    renderShop,
  detail:  renderDetail,
  cart:    renderCart,
  wishlist: renderWishlist,
  about:   renderAbout,
  contact: renderContact
};

function navigate(page, productId) {
  currentPage = page;
  if (productId) currentProduct = PLANTS.find(p => p.id === productId);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

function render() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(buildNav());
  const fn = routes[currentPage] || renderHome;
  app.appendChild(fn());
  app.appendChild(buildFeatures());
  app.appendChild(buildNewsletter());
  app.appendChild(buildFooter());
  app.appendChild(buildModal());
  app.appendChild(buildCheckoutModal());
  Store.initBadges();
  updateActiveNav();
}

// ── HELPERS ──
function stars(rating) {
  const full = Math.floor(rating), half = rating % 1 >= 0.5;
  let s = '★'.repeat(full);
  if (half) s += '½';
  s += '☆'.repeat(5 - full - (half ? 1 : 0));
  return s;
}
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}
function pct(price, old) { return Math.round((1 - price / old) * 100); }

// ── NAV ──
function buildNav() {
  const nav = document.createElement('div');
  nav.innerHTML = `
    <div class="ann-bar">
      <span>📞 Call us: +1 234-567-890</span>
      <span>Sign up and GET <strong>25% OFF</strong> your first order! <a href="#" onclick="navigate('shop')">Shop Now →</a></span>
      <div class="ann-social">
        <span>f</span><span>t</span><span>in</span><span>p</span><span>y</span>
      </div>
    </div>
    <nav class="navbar">
      <a class="nav-logo" href="#" onclick="navigate('home');return false;">
        <div class="nav-logo-icon">🌿</div>
        Plant Shop
      </a>
      <ul class="nav-links">
        <li><a href="#" data-page="home"   onclick="navigate('home');return false;">Home</a></li>
        <li><a href="#" data-page="shop"   onclick="navigate('shop');return false;">Plants</a></li>
        <li><a href="#" data-page="about"  onclick="navigate('about');return false;">About</a></li>
        <li><a href="#" data-page="contact" onclick="navigate('contact');return false;">Contact</a></li>
      </ul>
      <div class="nav-actions">
        <button class="nav-btn" onclick="navigate('wishlist')" title="Wishlist">
          <svg viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          <span class="badge wish-badge">0</span>
        </button>
        <button class="nav-btn" onclick="navigate('cart')" title="Cart">
          <svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          <span class="badge cart-badge">0</span>
        </button>
        <button class="hamburger" onclick="openMobileNav()" aria-label="Menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
    <div class="mobile-nav" id="mobileNav" onclick="closeMobileNav(event)">
      <div class="mobile-nav-inner">
        <button class="mobile-nav-close" onclick="closeMobileNav()">✕</button>
        <a href="#" onclick="navigate('home');closeMobileNav();return false;">🏠 Home</a>
        <a href="#" onclick="navigate('shop');closeMobileNav();return false;">🌿 Plants</a>
        <a href="#" onclick="navigate('wishlist');closeMobileNav();return false;">♥ Wishlist</a>
        <a href="#" onclick="navigate('cart');closeMobileNav();return false;">🛒 Cart</a>
        <a href="#" onclick="navigate('about');closeMobileNav();return false;">ℹ About</a>
        <a href="#" onclick="navigate('contact');closeMobileNav();return false;">✉ Contact</a>
      </div>
    </div>
  `;
  return nav;
}

function updateActiveNav() {
  document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
    a.classList.toggle('active', a.dataset.page === currentPage);
  });
}

function openMobileNav() { document.getElementById('mobileNav').classList.add('open'); }
function closeMobileNav(e) {
  if (!e || e.target.classList.contains('mobile-nav')) {
    document.getElementById('mobileNav').classList.remove('open');
  }
}

// ── PRODUCT CARD ──
function buildProductCard(p) {
  const wished = Store.isWished(p.id);
  const div = document.createElement('div');
  div.className = 'p-card';
  const badgeLabel = { sale: 'Sale', new: 'New', bestseller: 'Best Seller' };
  div.innerHTML = `
    <div class="p-card-img">
      <img src="${p.images[0]}" alt="${p.name}" loading="lazy"
           onerror="this.src='https://images.unsplash.com/photo-1545241047-6083a3684587?w=400&q=60'">
      <span class="p-badge ${p.tag}">${badgeLabel[p.tag]||''}</span>
      <button class="p-wish ${wished ? 'active' : ''}" onclick="toggleWish(event,${p.id},this)" title="Wishlist">
        ${wished ? '♥' : '♡'}
      </button>
      <button class="p-quick" onclick="openQuickView(${p.id})">Quick View</button>
    </div>
    <div class="p-body">
      <div class="p-cat">${p.category}</div>
      <div class="p-name">${p.name}</div>
      <div class="p-stars">
        <span class="stars-row">${stars(p.rating)}</span>
        <span class="p-rc">(${p.reviews})</span>
      </div>
      <div class="p-prices">
        <span class="p-price">$${p.price.toFixed(2)}</span>
        ${p.oldPrice ? `<span class="p-old">$${p.oldPrice.toFixed(2)}</span>` : ''}
      </div>
      <button class="p-add-btn" onclick="quickAdd(${p.id})">🛒 Add to Cart</button>
    </div>
  `;
  div.querySelector('.p-name').addEventListener('click', () => navigate('detail', p.id));
  div.querySelector('.p-card-img img').addEventListener('click', () => navigate('detail', p.id));
  return div;
}

function toggleWish(e, id, btn) {
  e.stopPropagation();
  const added = Store.toggleWishlist(id);
  btn.classList.toggle('active', added);
  btn.textContent = added ? '♥' : '♡';
}

function quickAdd(id) {
  const p = PLANTS.find(x => x.id === id);
  Store.addToCart(id, 1, p.sizes[0], p.materials[0], p.colorNames[0]);
}

// ════════ HOME ════════
function renderHome() {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';
  wrap.appendChild(buildHero());
  wrap.appendChild(buildCats());
  wrap.appendChild(buildFeaturedProducts());
  wrap.appendChild(buildPromo());
  return wrap;
}

function buildHero() {
  const s = document.createElement('section');
  s.className = 'hero';
  s.innerHTML = `
    <div class="hero-content">
      <div class="hero-tag">🌿 Free Shipping Over $50</div>
      <h1>Bring Nature<br>Into Your Home</h1>
      <p>Discover our handpicked collection of the most beautiful indoor plants. Fresh, healthy, and delivered right to your door.</p>
      <div class="hero-btns">
        <button class="btn-primary" onclick="navigate('shop')">Shop Now →</button>
        <button class="btn-outline" onclick="navigate('about')">Our Story</button>
      </div>
      <div class="hero-stats">
        <div class="hero-stat"><strong>500+</strong><span>Plant Varieties</span></div>
        <div class="hero-stat"><strong>12K+</strong><span>Happy Customers</span></div>
        <div class="hero-stat"><strong>4.9★</strong><span>Average Rating</span></div>
      </div>
    </div>
    <div class="hero-img">
      <img src="https://images.unsplash.com/photo-1545241047-6083a3684587?w=800&q=80" alt="Beautiful indoor plants">
    </div>
  `;
  return s;
}

function buildCats() {
  const cats = [
    { name: 'Indoor Plants', count: 120, img: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=400&q=70' },
    { name: 'Flowering Plants', count: 45, img: 'https://images.unsplash.com/photo-1604762524889-3e2fcc145683?w=400&q=70' },
    { name: 'Trailing Plants', count: 38, img: 'https://images.unsplash.com/photo-1622398925373-3f91b1e275f5?w=400&q=70' },
    { name: 'Succulents', count: 66, img: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=400&q=70' },
  ];
  const sec = document.createElement('section');
  sec.className = 'categories';
  sec.innerHTML = `
    <div class="section-header">
      <div class="section-tag">Browse By</div>
      <div class="section-title">Shop By Category</div>
    </div>
    <div class="cat-grid">
      ${cats.map(c => `
        <div class="cat-card" onclick="navigate('shop')">
          <img src="${c.img}" alt="${c.name}" loading="lazy">
          <div class="cat-overlay">
            <div>
              <div class="cat-name">${c.name}</div>
              <div class="cat-count">${c.count} products</div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  return sec;
}

function buildFeaturedProducts() {
  const sec = document.createElement('section');
  sec.className = 'products-section';
  sec.innerHTML = `
    <div class="section-header">
      <div class="section-tag">Our Collection</div>
      <div class="section-title">Featured Plants</div>
      <div class="section-sub">Handpicked bestsellers, loved by plant enthusiasts everywhere</div>
    </div>
    <div class="filter-bar">
      <button class="filter-btn active" onclick="filterHome(this,'all')">All</button>
      <button class="filter-btn" onclick="filterHome(this,'bestseller')">Best Sellers</button>
      <button class="filter-btn" onclick="filterHome(this,'new')">New Arrivals</button>
      <button class="filter-btn" onclick="filterHome(this,'sale')">On Sale</button>
    </div>
  `;
  const grid = document.createElement('div');
  grid.className = 'products-grid';
  grid.id = 'home-grid';
  PLANTS.forEach(p => grid.appendChild(buildProductCard(p)));
  sec.appendChild(grid);
  return sec;
}

function filterHome(btn, tag) {
  document.querySelectorAll('.filter-bar .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const grid = document.getElementById('home-grid');
  grid.innerHTML = '';
  const filtered = tag === 'all' ? PLANTS : PLANTS.filter(p => p.tag === tag);
  filtered.forEach(p => grid.appendChild(buildProductCard(p)));
}

function buildPromo() {
  const s = document.createElement('section');
  s.style.cssText = 'background:var(--white);padding:60px 40px;';
  s.innerHTML = `
    <div style="max-width:1160px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:24px;">
      <div style="background:linear-gradient(135deg,#e8f5ee,#c3e6cb);border-radius:16px;padding:36px;display:flex;align-items:center;gap:20px;overflow:hidden;position:relative;">
        <div>
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:var(--green-mid);margin-bottom:8px;">Limited Offer</div>
          <div style="font-family:'DM Serif Display',serif;font-size:26px;color:var(--green-dark);margin-bottom:8px;">Get 20% Off<br>Indoor Plants</div>
          <button class="btn-primary" onclick="navigate('shop')" style="margin-top:8px;font-size:13px;padding:10px 22px;">Shop Now</button>
        </div>
        <div style="font-size:80px;position:absolute;right:20px;opacity:.3;">🌿</div>
      </div>
      <div style="background:linear-gradient(135deg,#fff8e8,#ffe8a0);border-radius:16px;padding:36px;display:flex;align-items:center;gap:20px;overflow:hidden;position:relative;">
        <div>
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:#c07800;margin-bottom:8px;">New Arrivals</div>
          <div style="font-family:'DM Serif Display',serif;font-size:26px;color:var(--td);margin-bottom:8px;">Rare Plants<br>Just Landed</div>
          <button onclick="navigate('shop')" style="margin-top:8px;padding:10px 22px;background:var(--yellow);color:var(--td);border:none;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;">Explore</button>
        </div>
        <div style="font-size:80px;position:absolute;right:20px;opacity:.3;">🌺</div>
      </div>
    </div>
  `;
  return s;
}

// ════════ SHOP ════════
function renderShop() {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';
  wrap.appendChild(buildBreadcrumb('Shop', ['Home']));

  const layout = document.createElement('div');
  layout.className = 'shop-layout';

  // Sidebar
  const sb = document.createElement('aside');
  sb.className = 'sidebar';
  sb.innerHTML = `
    <h3>🔍 Filter</h3>
    <div class="sidebar-section">
      <h4>Category</h4>
      <label class="sb-check"><input type="radio" name="sb-cat" value="all" checked onchange="applyShopFilter()"> All Plants</label>
      <label class="sb-check"><input type="radio" name="sb-cat" value="Indoor Plant" onchange="applyShopFilter()"> Indoor Plants</label>
      <label class="sb-check"><input type="radio" name="sb-cat" value="Flowering Plant" onchange="applyShopFilter()"> Flowering Plants</label>
      <label class="sb-check"><input type="radio" name="sb-cat" value="Trailing Plant" onchange="applyShopFilter()"> Trailing Plants</label>
    </div>
    <div class="sidebar-section">
      <h4>Price Range</h4>
      <input type="range" class="price-range" id="price-range" min="0" max="100" value="100" oninput="updateRange(this)">
      <div class="range-labels"><span>$0</span><span id="range-val">$100</span></div>
    </div>
    <div class="sidebar-section">
      <h4>Tag</h4>
      <label class="sb-check"><input type="checkbox" value="bestseller" onchange="applyShopFilter()"> Best Seller</label>
      <label class="sb-check"><input type="checkbox" value="new" onchange="applyShopFilter()"> New Arrivals</label>
      <label class="sb-check"><input type="checkbox" value="sale" onchange="applyShopFilter()"> On Sale</label>
    </div>
    <button class="sb-clear" onclick="clearShopFilters()">✕ Clear Filters</button>
  `;

  // Main
  const main = document.createElement('div');
  main.innerHTML = `
    <div class="shop-top">
      <div class="shop-count" id="shop-count">Showing ${PLANTS.length} products</div>
      <select class="shop-sort" onchange="sortShop(this.value)">
        <option value="default">Default Sorting</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="rating">Best Rated</option>
        <option value="name">Name A–Z</option>
      </select>
    </div>
  `;
  const grid = document.createElement('div');
  grid.className = 'products-grid';
  grid.id = 'shop-grid';
  PLANTS.forEach(p => grid.appendChild(buildProductCard(p)));
  main.appendChild(grid);

  layout.appendChild(sb);
  layout.appendChild(main);
  wrap.appendChild(layout);
  return wrap;
}

function updateRange(input) {
  document.getElementById('range-val').textContent = '$' + input.value;
  applyShopFilter();
}

function applyShopFilter() {
  const catEl = document.querySelector('input[name="sb-cat"]:checked');
  const cat = catEl ? catEl.value : 'all';
  const maxPrice = parseInt(document.getElementById('price-range')?.value || 100);
  const tagChecks = [...document.querySelectorAll('.sidebar-section input[type=checkbox]:checked')].map(c => c.value);

  let filtered = PLANTS.filter(p => {
    if (cat !== 'all' && p.category !== cat) return false;
    if (p.price > maxPrice) return false;
    if (tagChecks.length && !tagChecks.includes(p.tag)) return false;
    return true;
  });

  const sort = document.querySelector('.shop-sort')?.value || 'default';
  filtered = sortProducts(filtered, sort);

  const grid = document.getElementById('shop-grid');
  if (!grid) return;
  grid.innerHTML = '';
  filtered.forEach(p => grid.appendChild(buildProductCard(p)));
  const cnt = document.getElementById('shop-count');
  if (cnt) cnt.textContent = `Showing ${filtered.length} products`;
}

function sortShop(val) { applyShopFilter(); }
function sortProducts(arr, sort) {
  const a = [...arr];
  if (sort === 'price-asc') a.sort((x,y) => x.price - y.price);
  else if (sort === 'price-desc') a.sort((x,y) => y.price - x.price);
  else if (sort === 'rating') a.sort((x,y) => y.rating - x.rating);
  else if (sort === 'name') a.sort((x,y) => x.name.localeCompare(y.name));
  return a;
}

function clearShopFilters() {
  const catEl = document.querySelector('input[name="sb-cat"][value="all"]');
  if (catEl) catEl.checked = true;
  const range = document.getElementById('price-range');
  if (range) { range.value = 100; document.getElementById('range-val').textContent = '$100'; }
  document.querySelectorAll('.sidebar-section input[type=checkbox]').forEach(c => c.checked = false);
  applyShopFilter();
}

// ════════ DETAIL ════════
function renderDetail() {
  const p = currentProduct;
  if (!p) return renderShop();

  detailQty = 1; detailSize = p.sizes[0]; detailMaterial = p.materials[0];
  detailColor = p.colors[0]; detailColorName = p.colorNames[0];

  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';
  wrap.appendChild(buildBreadcrumb(p.name, ['Home', 'Plants']));

  const sec = document.createElement('div');
  sec.className = 'detail-section';

  // Gallery
  const gallery = document.createElement('div');
  gallery.className = 'gallery';
  gallery.innerHTML = `
    <div class="main-img-wrap">
      <img id="main-img" src="${p.images[0]}" alt="${p.name}"
           onerror="this.src='https://images.unsplash.com/photo-1545241047-6083a3684587?w=600&q=60'">
    </div>
    <div class="thumb-row">
      ${p.images.map((img, i) => `
        <div class="thumb ${i===0?'active':''}" onclick="changeDetailImg(this,'${img}')">
          <img src="${img}" alt="thumb ${i+1}" loading="lazy">
        </div>
      `).join('')}
    </div>
  `;

  // Info
  const info = document.createElement('div');
  info.className = 'detail-info';
  const wished = Store.isWished(p.id);
  info.innerHTML = `
    <div class="d-cat">${p.category}</div>
    <div class="d-header">
      <h1 class="d-name">${p.name}</h1>
      <span class="d-badge">${p.stock ? '✓ In Stock' : '✗ Out of Stock'}</span>
    </div>
    <div class="d-stars">
      <span class="stars-row">${stars(p.rating)}</span>
      <span class="rc">${p.rating} (${p.reviews} Reviews)</span>
    </div>
    <div class="d-prices">
      <span class="d-price">$${p.price.toFixed(2)}</span>
      ${p.oldPrice ? `<span class="d-old">$${p.oldPrice.toFixed(2)}</span>` : ''}
      ${p.oldPrice ? `<span class="d-save">Save ${pct(p.price,p.oldPrice)}%</span>` : ''}
    </div>
    <p class="d-desc">${p.description}</p>

    <div class="opt-group">
      <div class="opt-label">Plant Size</div>
      <div class="opt-pills" id="size-pills">
        ${p.sizes.map((s,i) => `
          <div class="pill ${i===0?'selected':''}" onclick="selectSize(this,'${s}')">${s}</div>
        `).join('')}
      </div>
    </div>

    <div class="opt-group">
      <div class="opt-label">Pot Material</div>
      <div class="opt-pills" id="mat-pills">
        ${p.materials.map((m,i) => `
          <div class="pill ${i===0?'selected':''}" onclick="selectMat(this,'${m}')">${m}</div>
        `).join('')}
      </div>
    </div>

    <div class="opt-group">
      <div class="opt-label">Pot Color: <span id="color-label" style="font-weight:400;color:var(--tl)">${p.colorNames[0]}</span></div>
      <div class="color-row">
        ${p.colors.map((c,i) => `
          <div class="swatch ${i===0?'active':''}" style="background:${c}"
               onclick="selectColor(this,'${c}','${p.colorNames[i]}')" title="${p.colorNames[i]}"></div>
        `).join('')}
      </div>
    </div>

    <div class="cta-row">
      <div class="qty-ctrl">
        <button onclick="changeDetailQty(-1)">−</button>
        <span id="detail-qty">1</span>
        <button onclick="changeDetailQty(1)">+</button>
      </div>
      <button class="btn-cart" onclick="addDetailToCart()">🛒 Add To Cart</button>
      <button class="btn-buy" onclick="buyNow()">Buy Now</button>
      <button class="btn-wish-d ${wished?'active':''}" id="detail-wish" onclick="toggleDetailWish(${p.id})">
        ${wished ? '♥' : '♡'}
      </button>
    </div>

    <div class="d-meta">
      <span><b>SKU:</b> ${p.sku}</span>
      <span><b>Tags:</b> ${p.tags.join(', ')}</span>
      <div class="share-row">
        <b>Share:</b>
        <a class="share-icon" href="#" title="Facebook">f</a>
        <a class="share-icon" href="#" title="Twitter">t</a>
        <a class="share-icon" href="#" title="Pinterest">p</a>
        <a class="share-icon" href="#" title="Instagram">in</a>
      </div>
    </div>
  `;

  sec.appendChild(gallery);
  sec.appendChild(info);
  wrap.appendChild(sec);

  // Tabs
  const tabWrap = document.createElement('div');
  tabWrap.className = 'tabs-wrap';
  const reviews = [
    { name: 'Sarah M.', date: 'March 2025', rating: 5, text: 'Absolutely beautiful plant! Arrived perfectly packaged and very healthy. Will definitely order again.' },
    { name: 'James K.', date: 'Feb 2025', rating: 5, text: 'Exactly as described. My living room looks amazing now. The pot quality is also top notch.' },
    { name: 'Priya S.', date: 'Jan 2025', rating: 4, text: 'Great plant, good value for money. Took a couple of days to settle but now thriving!' },
  ];
  tabWrap.innerHTML = `
    <div class="tabs">
      <div class="tab active" onclick="switchTab(this,'desc')">Description</div>
      <div class="tab" onclick="switchTab(this,'info')">Additional Info</div>
      <div class="tab" onclick="switchTab(this,'reviews')">Reviews (${p.reviews})</div>
    </div>
    <div id="tab-desc" class="tab-pane">
      <p>${p.description}</p>
      <ul>
        <li>100% natural and sustainably sourced</li>
        <li>Each plant is individually inspected before shipping</li>
        <li>Comes with care guide and plant ID tag</li>
        <li>Suitable for home and office environments</li>
      </ul>
    </div>
    <div id="tab-info" class="tab-pane hidden">
      <p>${p.details}</p>
      <p>All our plants are grown in certified nurseries and comply with international phytosanitary regulations.</p>
    </div>
    <div id="tab-reviews" class="tab-pane hidden">
      <div class="review-list">
        ${reviews.map(r => `
          <div class="review-card">
            <div class="rv-header">
              <div class="rv-avatar">${r.name[0]}</div>
              <div>
                <div class="rv-name">${r.name}</div>
                <div class="rv-date">${r.date}</div>
              </div>
              <div class="rv-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div>
            </div>
            <div class="rv-text">${r.text}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  wrap.appendChild(tabWrap);

  // Related
  const relSec = document.createElement('section');
  relSec.className = 'products-section';
  relSec.innerHTML = `
    <div class="section-header">
      <div class="section-tag">Related Products</div>
      <div class="section-title">You May Also Like</div>
    </div>
  `;
  const relGrid = document.createElement('div');
  relGrid.className = 'products-grid';
  PLANTS.filter(x => x.id !== p.id).slice(0, 4).forEach(x => relGrid.appendChild(buildProductCard(x)));
  relSec.appendChild(relGrid);
  wrap.appendChild(relSec);

  return wrap;
}

function changeDetailImg(el, url) {
  document.getElementById('main-img').src = url;
  document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
}
function changeDetailQty(d) {
  detailQty = Math.max(1, detailQty + d);
  document.getElementById('detail-qty').textContent = detailQty;
}
function selectSize(el, val) {
  document.getElementById('size-pills').querySelectorAll('.pill').forEach(p => p.classList.remove('selected'));
  el.classList.add('selected'); detailSize = val;
}
function selectMat(el, val) {
  document.getElementById('mat-pills').querySelectorAll('.pill').forEach(p => p.classList.remove('selected'));
  el.classList.add('selected'); detailMaterial = val;
}
function selectColor(el, val, name) {
  document.querySelectorAll('.color-row .swatch').forEach(s => s.classList.remove('active'));
  el.classList.add('active'); detailColor = val; detailColorName = name;
  document.getElementById('color-label').textContent = name;
}
function addDetailToCart() {
  if (!currentProduct) return;
  Store.addToCart(currentProduct.id, detailQty, detailSize, detailMaterial, detailColorName);
}
function buyNow() {
  addDetailToCart();
  navigate('cart');
}
function toggleDetailWish(id) {
  const added = Store.toggleWishlist(id);
  const btn = document.getElementById('detail-wish');
  btn.classList.toggle('active', added);
  btn.textContent = added ? '♥' : '♡';
}
function switchTab(el, id) {
  document.querySelectorAll('.tabs .tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
  document.getElementById('tab-' + id).classList.remove('hidden');
}

// ════════ CART ════════
function renderCart() {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';
  wrap.appendChild(buildBreadcrumb('Shopping Cart', ['Home']));

  const cart = Store.getCart();
  const page = document.createElement('div');
  page.className = 'cart-page';

  if (cart.length === 0) {
    const empty = document.createElement('div');
    empty.style.cssText = 'grid-column:span 2;';
    empty.innerHTML = `
      <div class="cart-empty">
        <div class="empty-icon">🛒</div>
        <p>Your cart is empty!</p>
        <button class="btn-primary" onclick="navigate('shop')">Browse Plants</button>
      </div>
    `;
    page.appendChild(empty);
  } else {
    // Table
    const table = document.createElement('div');
    table.className = 'cart-table';
    table.innerHTML = `
      <div class="cart-table-head">
        <span>Product</span>
        <span class="ct-price">Price</span>
        <span>Quantity</span>
        <span>Total</span>
        <span></span>
      </div>
    `;
    cart.forEach(item => {
      const row = document.createElement('div');
      row.className = 'cart-row';
      row.id = 'cart-row-' + item.key.replace(/[^a-z0-9]/gi, '_');
      row.innerHTML = `
        <div class="cart-item-info">
          <img class="cart-thumb" src="${item.image}" alt="${item.name}"
               onerror="this.src='https://images.unsplash.com/photo-1545241047-6083a3684587?w=100&q=60'">
          <div>
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-meta">${item.size} · ${item.material} · ${item.color}</div>
          </div>
        </div>
        <div class="cart-price">$${item.price.toFixed(2)}</div>
        <div class="cart-qty" id="qty-${item.key.replace(/[^a-z0-9]/gi, '_')}">
          <button onclick="cartQty('${item.key}',-1)">−</button>
          <span>${item.qty}</span>
          <button onclick="cartQty('${item.key}',1)">+</button>
        </div>
        <div class="cart-total">$${(item.price * item.qty).toFixed(2)}</div>
        <button class="cart-remove" onclick="cartRemove('${item.key}')">✕</button>
      `;
      table.appendChild(row);
    });
    page.appendChild(table);

    // Summary
    const subtotal = Store.cartTotal();
    const shipping = subtotal >= 50 ? 0 : 5.99;
    const tax = +(subtotal * 0.08).toFixed(2);
    const total = (subtotal + shipping + tax).toFixed(2);
    const summary = document.createElement('div');
    summary.className = 'cart-summary';
    summary.innerHTML = `
      <div class="summary-title">Order Summary</div>
      <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
      <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? '<span style="color:var(--green-mid);font-weight:700">Free</span>' : '$' + shipping}</span></div>
      <div class="summary-row"><span>Tax (8%)</span><span>$${tax}</span></div>
      <div class="summary-total"><span>Total</span><span>$${total}</span></div>
      <div class="promo-wrap">
        <input class="promo-input" placeholder="Promo code..." id="promo-input">
        <button class="promo-btn" onclick="applyPromo()">Apply</button>
      </div>
      <button class="checkout-btn" onclick="openCheckout()">Proceed to Checkout →</button>
      <div style="text-align:center;margin-top:12px;">
        <a href="#" onclick="navigate('shop');return false;" style="font-size:13px;color:var(--tl);">← Continue Shopping</a>
      </div>
    `;
    page.appendChild(summary);
  }

  wrap.appendChild(page);
  return wrap;
}

function cartQty(key, d) {
  const cart = Store.getCart();
  const item = cart.find(i => i.key === key);
  if (!item) return;
  const newQty = item.qty + d;
  if (newQty < 1) { cartRemove(key); return; }
  Store.updateCartQty(key, newQty);
  renderCart && render();
}
function cartRemove(key) {
  Store.removeFromCart(key);
  render();
}
function applyPromo() {
  const code = document.getElementById('promo-input')?.value.trim().toUpperCase();
  if (code === 'PLANT20') Store.showToast('✅ 20% discount applied!');
  else if (code === 'FREESHIP') Store.showToast('✅ Free shipping applied!');
  else Store.showToast('❌ Invalid promo code');
}

// ════════ WISHLIST ════════
function renderWishlist() {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';
  wrap.appendChild(buildBreadcrumb('My Wishlist', ['Home']));
  const sec = document.createElement('section');
  sec.className = 'wishlist-page';
  const ids = Store.getWishlist();
  if (ids.length === 0) {
    sec.innerHTML = `
      <div class="cart-empty" style="max-width:400px;margin:60px auto;">
        <div class="empty-icon">♡</div>
        <p>Your wishlist is empty!</p>
        <button class="btn-primary" onclick="navigate('shop')">Discover Plants</button>
      </div>
    `;
  } else {
    sec.innerHTML = `<div class="section-header"><div class="section-title">My Wishlist (${ids.length})</div></div>`;
    const grid = document.createElement('div');
    grid.className = 'wishlist-grid';
    ids.forEach(id => {
      const p = PLANTS.find(x => x.id === id);
      if (p) grid.appendChild(buildProductCard(p));
    });
    sec.appendChild(grid);
  }
  wrap.appendChild(sec);
  return wrap;
}

// ════════ ABOUT ════════
function renderAbout() {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';
  wrap.appendChild(buildBreadcrumb('About Us', ['Home']));
  const s = document.createElement('section');
  s.style.cssText = 'max-width:1100px;margin:60px auto;padding:0 24px;';
  s.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center;margin-bottom:60px;">
      <div>
        <div class="section-tag">Our Story</div>
        <h2 style="font-family:'DM Serif Display',serif;font-size:36px;margin:10px 0 18px;line-height:1.2;">We're Passionate<br>About Plants</h2>
        <p style="font-size:15px;color:var(--tm);line-height:1.8;margin-bottom:16px;">Plant Shop was founded in 2018 with a simple mission: make it easy for everyone to bring nature indoors. We work directly with certified nurseries to bring you the healthiest, most beautiful plants.</p>
        <p style="font-size:15px;color:var(--tm);line-height:1.8;margin-bottom:24px;">Every plant we sell is carefully inspected, lovingly packaged, and shipped with detailed care instructions so it thrives in your home.</p>
        <button class="btn-primary" onclick="navigate('shop')">Shop Our Collection</button>
      </div>
      <img src="https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=700&q=80"
           alt="About us" style="border-radius:16px;width:100%;height:420px;object-fit:cover;box-shadow:var(--shadow-lg);">
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-bottom:60px;">
      ${[
        { icon:'🌱', title:'Sustainably Grown', text:'All plants sourced from eco-certified nurseries with sustainable practices.' },
        { icon:'📦', title:'Safe Packaging', text:'Custom plant-safe packaging ensures your plant arrives healthy and undamaged.' },
        { icon:'🤝', title:'Expert Support', text:'Our plant experts are available 7 days a week to help your plants thrive.' }
      ].map(f => `
        <div style="background:var(--white);border-radius:var(--radius);padding:28px;box-shadow:var(--shadow);text-align:center;">
          <div style="font-size:40px;margin-bottom:14px;">${f.icon}</div>
          <div style="font-family:'DM Serif Display',serif;font-size:20px;margin-bottom:8px;">${f.title}</div>
          <div style="font-size:14px;color:var(--tl);line-height:1.7;">${f.text}</div>
        </div>
      `).join('')}
    </div>
    <div style="background:var(--white);border-radius:var(--radius);padding:48px;box-shadow:var(--shadow);text-align:center;">
      <div class="section-tag">Our Numbers</div>
      <h2 style="font-family:'DM Serif Display',serif;font-size:32px;margin:10px 0 32px;">Trusted by Plant Lovers</h2>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:20px;">
        ${[
          {n:'12K+', l:'Happy Customers'},{n:'500+', l:'Plant Varieties'},
          {n:'98%', l:'Satisfaction Rate'},{n:'4.9★', l:'Average Rating'}
        ].map(s=>`<div><div style="font-family:'DM Serif Display',serif;font-size:36px;color:var(--green-dark);">${s.n}</div><div style="font-size:13px;color:var(--tl);margin-top:4px;">${s.l}</div></div>`).join('')}
      </div>
    </div>
  `;
  wrap.appendChild(s);
  return wrap;
}

// ════════ CONTACT ════════
function renderContact() {
  const wrap = document.createElement('div');
  wrap.className = 'page-wrap';
  wrap.appendChild(buildBreadcrumb('Contact Us', ['Home']));
  const s = document.createElement('section');
  s.style.cssText = 'max-width:1000px;margin:60px auto;padding:0 24px;display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start;';
  s.innerHTML = `
    <div>
      <div class="section-tag">Get In Touch</div>
      <h2 style="font-family:'DM Serif Display',serif;font-size:32px;margin:10px 0 16px;">We'd Love To<br>Hear From You</h2>
      <p style="font-size:14px;color:var(--tl);line-height:1.8;margin-bottom:28px;">Whether you have a question about your order, need plant care advice, or just want to share your plant journey — we're here!</p>
      ${[
        {icon:'📞', t:'Phone', v:'+1 234-567-890'},
        {icon:'✉️', t:'Email', v:'hello@plantshop.com'},
        {icon:'📍', t:'Address', v:'123 Green Street, Garden City'},
        {icon:'🕐', t:'Hours', v:'Mon–Sat: 9am – 6pm'}
      ].map(c=>`
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;">
          <div style="width:44px;height:44px;border-radius:50%;background:#e8f5ee;display:grid;place-items:center;font-size:20px;flex-shrink:0;">${c.icon}</div>
          <div>
            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--tl);">${c.t}</div>
            <div style="font-size:14px;color:var(--td);margin-top:2px;">${c.v}</div>
          </div>
        </div>
      `).join('')}
    </div>
    <div style="background:var(--white);border-radius:var(--radius);padding:32px;box-shadow:var(--shadow);">
      <h3 style="font-family:'DM Serif Display',serif;font-size:22px;margin-bottom:20px;">Send a Message</h3>
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div class="form-group">
          <label>Full Name</label>
          <input placeholder="Your name">
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" placeholder="your@email.com">
        </div>
        <div class="form-group">
          <label>Subject</label>
          <input placeholder="What's it about?">
        </div>
        <div class="form-group">
          <label>Message</label>
          <textarea rows="4" style="padding:10px 14px;border:1.5px solid var(--border);border-radius:8px;font-size:13.5px;resize:vertical;outline:none;font-family:inherit;" placeholder="Your message..."></textarea>
        </div>
        <button class="btn-primary" style="width:100%;padding:13px;" onclick="Store.showToast('✅ Message sent! We will reply within 24 hours.')">Send Message</button>
      </div>
    </div>
  `;
  wrap.appendChild(s);
  return wrap;
}

// ════════ SHARED COMPONENTS ════════
function buildBreadcrumb(title, parents) {
  const d = document.createElement('div');
  d.className = 'bc-wrap';
  d.innerHTML = `
    <div class="bc-inner">
      <div class="bc-title">${title}</div>
      <div class="breadcrumb">
        ${parents.map((p,i) => `<a href="#" onclick="navigate('${p.toLowerCase()}');return false;">${p}</a><span>/</span>`).join('')}
        <span>${title}</span>
      </div>
    </div>
  `;
  return d;
}

function buildFeatures() {
  const d = document.createElement('div');
  d.className = 'features';
  d.innerHTML = `
    <div class="features-inner">
      <div class="feat"><div class="feat-icon">🚚</div><div><div class="feat-title">Free Shipping</div><div class="feat-sub">On orders over $50</div></div></div>
      <div class="feat"><div class="feat-icon">🌱</div><div><div class="feat-title">Plant Guarantee</div><div class="feat-sub">30-day healthy guarantee</div></div></div>
      <div class="feat"><div class="feat-icon">💳</div><div><div class="feat-title">Secure Payment</div><div class="feat-sub">100% secure checkout</div></div></div>
      <div class="feat"><div class="feat-icon">🕐</div><div><div class="feat-title">24×7 Support</div><div class="feat-sub">Expert plant advice</div></div></div>
    </div>
  `;
  return d;
}

function buildNewsletter() {
  const d = document.createElement('div');
  d.className = 'newsletter';
  d.innerHTML = `
    <h2>🌿 Join Our Plant Community</h2>
    <p>Get weekly plant care tips, exclusive offers, and first access to new arrivals.</p>
    <div class="newsletter-form">
      <input type="email" placeholder="Enter your email address" id="nl-email">
      <button onclick="subscribeNewsletter()">Subscribe</button>
    </div>
  `;
  return d;
}
function subscribeNewsletter() {
  const v = document.getElementById('nl-email')?.value;
  if (v && v.includes('@')) Store.showToast('🌿 Thanks for subscribing!');
  else Store.showToast('Please enter a valid email');
}

function buildFooter() {
  const f = document.createElement('footer');
  f.innerHTML = `
    <div class="footer-grid">
      <div>
        <div class="footer-brand">🌿 Plant Shop</div>
        <div class="footer-desc">Bringing nature into your home since 2018. We're passionate about helping you create your perfect green sanctuary.</div>
        <div class="footer-social">
          <a href="#">f</a><a href="#">t</a><a href="#">in</a><a href="#">p</a><a href="#">yt</a>
        </div>
      </div>
      <div class="footer-col">
        <h4>Quick Links</h4>
        <ul>
          <li><a href="#" onclick="navigate('home');return false;">Home</a></li>
          <li><a href="#" onclick="navigate('shop');return false;">Shop</a></li>
          <li><a href="#" onclick="navigate('about');return false;">About Us</a></li>
          <li><a href="#" onclick="navigate('contact');return false;">Contact</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Help</h4>
        <ul>
          <li><a href="#">Shipping Info</a></li>
          <li><a href="#">Returns Policy</a></li>
          <li><a href="#">Plant Care Guide</a></li>
          <li><a href="#">FAQ</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Contact</h4>
        <ul>
          <li><a href="#">📞 +1 234-567-890</a></li>
          <li><a href="#">✉ hello@plantshop.com</a></li>
          <li><a href="#">📍 123 Green Street</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2025 Plant Shop. All rights reserved.</span>
      <span>Privacy Policy · Terms of Service</span>
    </div>
  `;
  return f;
}

// ════════ QUICK VIEW MODAL ════════
function buildModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'quick-modal';
  overlay.innerHTML = `
    <div class="modal">
      <button class="modal-close" onclick="closeModal('quick-modal')">✕</button>
      <div class="modal-inner" id="modal-content"></div>
    </div>
  `;
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal('quick-modal'); });
  return overlay;
}

function openQuickView(id) {
  const p = PLANTS.find(x => x.id === id);
  if (!p) return;
  const content = document.getElementById('modal-content');
  content.innerHTML = `
    <div>
      <img src="${p.images[0]}" alt="${p.name}" style="width:100%;border-radius:12px;aspect-ratio:1;object-fit:cover;">
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="font-size:11px;color:var(--tl);font-weight:700;text-transform:uppercase;">${p.category}</div>
      <div style="font-family:'DM Serif Display',serif;font-size:24px;">${p.name}</div>
      <div style="color:#f4b942;font-size:16px;">${stars(p.rating)} <span style="font-size:12px;color:var(--tl)">(${p.reviews})</span></div>
      <div style="display:flex;gap:10px;align-items:center;">
        <span style="font-size:24px;font-weight:700;">$${p.price.toFixed(2)}</span>
        ${p.oldPrice ? `<span style="text-decoration:line-through;color:var(--tl);">$${p.oldPrice.toFixed(2)}</span>` : ''}
      </div>
      <p style="font-size:13.5px;color:var(--tm);line-height:1.7;">${p.description.slice(0,180)}…</p>
      <div style="display:flex;gap:10px;margin-top:8px;">
        <button class="btn-primary" style="flex:1;" onclick="quickAdd(${p.id});closeModal('quick-modal')">🛒 Add to Cart</button>
        <button class="btn-outline" onclick="closeModal('quick-modal');navigate('detail',${p.id})">View Full Details</button>
      </div>
    </div>
  `;
  document.getElementById('quick-modal').classList.add('open');
}

// ════════ CHECKOUT MODAL ════════
function buildCheckoutModal() {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.id = 'checkout-modal';
  overlay.innerHTML = `
    <div class="modal checkout-modal">
      <button class="modal-close" onclick="closeModal('checkout-modal')">✕</button>
      <div id="checkout-content"></div>
    </div>
  `;
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal('checkout-modal'); });
  return overlay;
}

function openCheckout() {
  const cart = Store.getCart();
  const total = (Store.cartTotal() + (Store.cartTotal() >= 50 ? 0 : 5.99) + Store.cartTotal() * 0.08).toFixed(2);
  document.getElementById('checkout-content').innerHTML = `
    <h2>🛒 Checkout</h2>
    <div class="checkout-items">
      ${cart.map(i => `
        <div class="co-item">
          <img src="${i.image}" alt="${i.name}" onerror="this.src='https://images.unsplash.com/photo-1545241047-6083a3684587?w=100&q=60'">
          <span class="co-item-name">${i.name} × ${i.qty}</span>
          <span class="co-item-price">$${(i.price * i.qty).toFixed(2)}</span>
        </div>
      `).join('')}
    </div>
    <div class="form-grid">
      <div class="form-group"><label>First Name</label><input placeholder="John"></div>
      <div class="form-group"><label>Last Name</label><input placeholder="Doe"></div>
      <div class="form-group full"><label>Email</label><input type="email" placeholder="john@email.com"></div>
      <div class="form-group full"><label>Address</label><input placeholder="123 Main Street"></div>
      <div class="form-group"><label>City</label><input placeholder="New York"></div>
      <div class="form-group"><label>ZIP Code</label><input placeholder="10001"></div>
      <div class="form-group full"><label>Card Number</label><input placeholder="4242 4242 4242 4242" maxlength="19"></div>
      <div class="form-group"><label>Expiry</label><input placeholder="MM/YY" maxlength="5"></div>
      <div class="form-group"><label>CVV</label><input placeholder="123" maxlength="3" type="password"></div>
    </div>
    <div style="background:var(--cream);border-radius:8px;padding:14px;margin-top:6px;display:flex;justify-content:space-between;font-size:15px;font-weight:700;">
      <span>Total to Pay:</span><span style="color:var(--green-dark);">$${total}</span>
    </div>
    <button class="place-order-btn" onclick="placeOrder()">✅ Place Order — $${total}</button>
  `;
  document.getElementById('checkout-modal').classList.add('open');
}

function placeOrder() {
  document.getElementById('checkout-content').innerHTML = `
    <div class="success-screen">
      <div class="success-icon">🎉</div>
      <h2>Order Placed Successfully!</h2>
      <p>Thank you for your order. We'll send you a confirmation email shortly.<br>Your plants will be carefully packed and shipped within 1–2 business days.</p>
      <div style="background:var(--cream);border-radius:8px;padding:14px;margin:16px 0;font-size:13px;color:var(--tl);">
        Order #PS-${Math.floor(Math.random()*90000+10000)} · Estimated delivery: 3–5 business days
      </div>
      <button class="btn-primary" onclick="closeModal('checkout-modal');Store.clearCart();navigate('home')">Back to Home</button>
    </div>
  `;
}

function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// ── INIT ──
window.addEventListener('DOMContentLoaded', () => {
  const loader = document.getElementById('page-loader');
  setTimeout(() => { loader.classList.add('hidden'); render(); }, 800);
});
