const Store = (() => {
  const get = (key) => JSON.parse(localStorage.getItem(key) || '[]');
  const set = (key, val) => localStorage.setItem(key, JSON.stringify(val));

  // ── CART ──
  const getCart = () => get('ps_cart');
  const saveCart = (c) => set('ps_cart', c);

  const addToCart = (productId, qty = 1, size, material, color) => {
    const cart = getCart();
    const key = `${productId}-${size}-${material}-${color}`;
    const idx = cart.findIndex(i => i.key === key);
    if (idx > -1) {
      cart[idx].qty += qty;
    } else {
      const p = PLANTS.find(p => p.id === productId);
      cart.push({ key, productId, qty, size, material, color, name: p.name, price: p.price, image: p.images[0] });
    }
    saveCart(cart);
    updateCartBadge();
    showToast('Added to cart! 🛒');
  };

  const removeFromCart = (key) => {
    saveCart(getCart().filter(i => i.key !== key));
    updateCartBadge();
  };

  const updateCartQty = (key, qty) => {
    const cart = getCart();
    const idx = cart.findIndex(i => i.key === key);
    if (idx > -1) { cart[idx].qty = Math.max(1, qty); saveCart(cart); }
  };

  const clearCart = () => { saveCart([]); updateCartBadge(); };

  const cartTotal = () => getCart().reduce((s, i) => s + i.price * i.qty, 0);
  const cartCount = () => getCart().reduce((s, i) => s + i.qty, 0);

  // ── WISHLIST ──
  const getWishlist = () => get('ps_wish');
  const saveWishlist = (w) => set('ps_wish', w);

  const toggleWishlist = (productId) => {
    const w = getWishlist();
    const idx = w.indexOf(productId);
    if (idx > -1) { w.splice(idx, 1); showToast('Removed from wishlist'); }
    else { w.push(productId); showToast('Added to wishlist ♥'); }
    saveWishlist(w);
    updateWishBadge();
    return idx === -1;
  };

  const isWished = (productId) => getWishlist().includes(productId);

  // ── BADGES ──
  const updateCartBadge = () => {
    document.querySelectorAll('.cart-badge').forEach(b => {
      const c = cartCount(); b.textContent = c; b.style.display = c ? 'flex' : 'none';
    });
  };
  const updateWishBadge = () => {
    document.querySelectorAll('.wish-badge').forEach(b => {
      const c = getWishlist().length; b.textContent = c; b.style.display = c ? 'flex' : 'none';
    });
  };

  const initBadges = () => { updateCartBadge(); updateWishBadge(); };

  // ── TOAST ──
  const showToast = (msg) => {
    let t = document.getElementById('ps-toast');
    if (!t) { t = document.createElement('div'); t.id = 'ps-toast'; document.body.appendChild(t); }
    t.textContent = msg; t.className = 'ps-toast show';
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2800);
  };

  return { getCart, addToCart, removeFromCart, updateCartQty, clearCart, cartTotal, cartCount,
           getWishlist, toggleWishlist, isWished, initBadges, showToast };
})();
