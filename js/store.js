// Shared store logic: session-based cart + orders, header/footer, cart drawer,
// product modal and toasts. All "persistence" is sessionStorage only — closing
// the tab clears everything.
(function () {
  const CART_KEY = "mi_cart";
  const ORDERS_KEY = "mi_orders";
  const GST = 0.05;
  const PST = 0.07;
  const FREE_SHIP_MIN = 75;
  const SHIP_FEE = 9.99;

  // ---------- storage helpers ----------
  function read(key, fallback) {
    try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  function write(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  }

  const money = (n) => "$" + n.toFixed(2);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- cart ----------
  const Cart = {
    items() { return read(CART_KEY, []); },
    save(items) { write(CART_KEY, items); renderCartUI(); },
    add(id, qty = 1) {
      const items = Cart.items();
      const line = items.find((l) => l.id === id);
      if (line) line.qty = Math.min(99, line.qty + qty);
      else items.push({ id, qty });
      Cart.save(items);
    },
    setQty(id, qty) {
      let items = Cart.items();
      if (qty <= 0) items = items.filter((l) => l.id !== id);
      else items.forEach((l) => { if (l.id === id) l.qty = Math.min(99, qty); });
      Cart.save(items);
    },
    remove(id) { Cart.setQty(id, 0); },
    clear() { Cart.save([]); },
    count() { return Cart.items().reduce((n, l) => n + l.qty, 0); },
    detailed() {
      return Cart.items()
        .map((l) => ({ ...l, product: findProduct(l.id) }))
        .filter((l) => l.product);
    },
    totals(fulfilment = "ship") {
      const subtotal = Cart.detailed().reduce((s, l) => s + l.product.price * l.qty, 0);
      const shipping = fulfilment === "pickup" || subtotal === 0 || subtotal >= FREE_SHIP_MIN ? 0 : SHIP_FEE;
      const gst = round((subtotal + shipping) * GST);
      const pst = round(subtotal * PST);
      return { subtotal: round(subtotal), shipping, gst, pst, total: round(subtotal + shipping + gst + pst) };
    },
  };
  const round = (n) => Math.round(n * 100) / 100;

  // ---------- orders ----------
  const Orders = {
    all() { return read(ORDERS_KEY, []); },
    save(list) { write(ORDERS_KEY, list); },
    add(order) { const list = Orders.all(); list.unshift(order); Orders.save(list); },
    update(id, patch) { Orders.save(Orders.all().map((o) => (o.id === id ? { ...o, ...patch } : o))); },
    clear() { Orders.save([]); },
    newId() {
      const n = Orders.all().length + 1;
      return "MI-" + new Date().getFullYear().toString().slice(2) + String(1000 + n) + Math.random().toString(36).slice(2, 4).toUpperCase();
    },
  };

  // ---------- layout ----------
  function renderChrome() {
    const page = document.body.dataset.page;
    const header = document.getElementById("site-header");
    if (header) {
      header.innerHTML = `
        <div class="top-strip">Serving the Punjabi Market since the early 1970s · <strong>Free shipping</strong> on orders over $${FREE_SHIP_MIN}</div>
        <header class="site-header">
          <div class="container">
            <a class="brand" href="index.html" aria-label="Mother India home">
              <span class="brand-mark">म</span>
              <span class="brand-text"><span class="brand-name">Mother India</span><span class="brand-sub">Punjabi Market · Vancouver</span></span>
            </a>
            <nav class="nav" id="nav">
              <a href="index.html" class="${page === "home" ? "active" : ""}">Home</a>
              <a href="shop.html" class="${page === "shop" ? "active" : ""}">Shop</a>
              <a href="index.html#visit">Visit Us</a>
              <a href="admin.html">Admin</a>
            </nav>
            <div style="display:flex;gap:8px;align-items:center">
              <button class="cart-btn" id="open-cart" aria-label="Open cart">🛍️ <span class="label">Cart</span> <span class="cart-count" id="cart-count">0</span></button>
              <button class="menu-toggle" id="menu-toggle" aria-label="Menu">☰</button>
            </div>
          </div>
        </header>`;
      document.getElementById("menu-toggle").onclick = () => document.getElementById("nav").classList.toggle("open");
      document.getElementById("open-cart").onclick = openCart;
    }

    const footer = document.getElementById("site-footer");
    if (footer) {
      footer.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <div class="brand-name" style="font-family:var(--font-display);font-size:1.8rem">Mother India</div>
                <p style="max-width:30em">Puja supplies, deities, incense, herbal goods and festive essentials for South Asian families across British Columbia for over five decades.</p>
              </div>
              <div>
                <h4>Shop</h4>
                ${CATEGORIES.map((c) => `<a href="shop.html?cat=${c.id}">${c.name}</a>`).join("")}
              </div>
              <div>
                <h4>Visit</h4>
                <p style="margin:0">6647 Main St<br>Vancouver, BC V5X 3H3</p>
                <a href="tel:6044306072">604-430-6072</a>
                <a href="admin.html">Store admin</a>
              </div>
            </div>
            <div class="footer-note">This is a demonstration storefront. Prices and products are illustrative; no real orders or payments are processed.</div>
          </div>
        </footer>`;
    }

    // Shared overlay, drawer, modal, toast
    document.body.insertAdjacentHTML("beforeend", `
      <div class="overlay" id="overlay"></div>
      <aside class="drawer" id="cart-drawer" aria-label="Shopping cart">
        <div class="drawer-head"><h2>Your Cart</h2><button class="icon-btn" id="close-cart" aria-label="Close cart">×</button></div>
        <div class="drawer-body" id="cart-lines"></div>
        <div class="drawer-foot" id="cart-foot"></div>
      </aside>
      <div class="modal" id="product-modal" role="dialog" aria-modal="true"></div>
      <div class="toast" id="toast"></div>`);
    document.getElementById("overlay").onclick = closeAll;
    document.getElementById("close-cart").onclick = closeAll;
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
    renderCartUI();
  }

  function renderCartUI() {
    const countEl = document.getElementById("cart-count");
    if (countEl) countEl.textContent = Cart.count();
    const linesEl = document.getElementById("cart-lines");
    const footEl = document.getElementById("cart-foot");
    document.dispatchEvent(new CustomEvent("cart:change"));
    if (!linesEl) return;

    const lines = Cart.detailed();
    if (!lines.length) {
      linesEl.innerHTML = `<div class="empty" style="margin-top:20px"><div class="big">🪔</div><p>Your cart is empty.</p><a class="btn btn-primary btn-sm" href="shop.html">Browse the shop</a></div>`;
      footEl.innerHTML = "";
      return;
    }
    linesEl.innerHTML = lines.map((l) => `
      <div class="line-item">
        <div class="mini-thumb" style="--tone:${l.product.tone}">${l.product.emoji}</div>
        <div><div class="name">${esc(l.product.name)}</div><div class="sub">${money(l.product.price)} each</div></div>
        <div class="right">
          <strong>${money(l.product.price * l.qty)}</strong>
          ${qtyStepper(l.id, l.qty)}
          <button class="remove" data-remove="${l.id}">Remove</button>
        </div>
      </div>`).join("");
    const t = Cart.totals();
    const toFree = FREE_SHIP_MIN - t.subtotal;
    footEl.innerHTML = `
      <div class="totals-row"><span>Subtotal</span><strong>${money(t.subtotal)}</strong></div>
      <div class="muted" style="font-size:.85rem">${toFree > 0 ? `Add ${money(toFree)} more for free shipping.` : "You've unlocked free shipping 🎉"} Taxes calculated at checkout.</div>
      <a class="btn btn-primary btn-block" href="checkout.html">Checkout</a>
      <button class="btn btn-light btn-block btn-sm" id="continue-shopping">Continue shopping</button>`;
    document.getElementById("continue-shopping").onclick = closeAll;
    bindQty(linesEl);
    linesEl.querySelectorAll("[data-remove]").forEach((b) => (b.onclick = () => Cart.remove(b.dataset.remove)));
  }

  function qtyStepper(id, qty) {
    return `<div class="qty"><button data-dec="${id}" aria-label="Decrease">−</button><span>${qty}</span><button data-inc="${id}" aria-label="Increase">+</button></div>`;
  }
  function bindQty(root) {
    root.querySelectorAll("[data-inc]").forEach((b) => (b.onclick = () => {
      const l = Cart.items().find((x) => x.id === b.dataset.inc); Cart.setQty(b.dataset.inc, (l ? l.qty : 0) + 1);
    }));
    root.querySelectorAll("[data-dec]").forEach((b) => (b.onclick = () => {
      const l = Cart.items().find((x) => x.id === b.dataset.dec); Cart.setQty(b.dataset.dec, (l ? l.qty : 0) - 1);
    }));
  }

  function openCart() {
    document.getElementById("overlay").classList.add("open");
    document.getElementById("cart-drawer").classList.add("open");
  }
  function closeAll() {
    ["overlay", "cart-drawer", "product-modal"].forEach((id) => document.getElementById(id)?.classList.remove("open"));
  }

  let toastTimer;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  // ---------- product card + modal ----------
  function productCard(p) {
    return `
      <article class="product-card">
        <button class="product-thumb" style="--tone:${p.tone}" data-view="${p.id}" aria-label="View ${esc(p.name)}">
          ${p.badge ? `<span class="badge ${p.badge === "Diwali" || p.badge === "Premium" ? "gold" : ""}">${p.badge}</span>` : ""}
          <span class="emoji">${p.emoji}</span>
        </button>
        <div class="product-body">
          <span class="product-cat">${categoryName(p.cat)}</span>
          <h3 class="product-name"><button data-view="${p.id}">${esc(p.name)}</button></h3>
          <div class="product-foot">
            <span class="price">${money(p.price)}${p.was ? `<span class="was">${money(p.was)}</span>` : ""}</span>
            <button class="btn btn-saffron btn-sm" data-add="${p.id}">Add</button>
          </div>
        </div>
      </article>`;
  }

  function bindProductGrid(root) {
    root.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => {
      Cart.add(b.dataset.add); toast(`Added ${findProduct(b.dataset.add).name}`);
    }));
    root.querySelectorAll("[data-view]").forEach((b) => (b.onclick = () => openProduct(b.dataset.view)));
  }

  function openProduct(id) {
    const p = findProduct(id);
    let qty = 1;
    const modal = document.getElementById("product-modal");
    modal.innerHTML = `
      <div class="modal-grid">
        <div class="product-thumb" style="--tone:${p.tone}"><span class="emoji">${p.emoji}</span></div>
        <div class="modal-info">
          <button class="icon-btn close" aria-label="Close">×</button>
          <span class="product-cat">${categoryName(p.cat)}</span>
          <h2>${esc(p.name)}</h2>
          <div class="price" style="font-size:1.5rem">${money(p.price)}${p.was ? `<span class="was">${money(p.was)}</span>` : ""}</div>
          <p class="muted" style="margin:0">${esc(p.desc)}</p>
          <p style="margin:0;font-size:.88rem">✓ In stock at 6647 Main St &nbsp; ✓ Ships across Canada</p>
          <div class="modal-actions">
            <div class="qty"><button id="m-dec">−</button><span id="m-qty">1</span><button id="m-inc">+</button></div>
            <button class="btn btn-primary" id="m-add" style="flex:1">Add to cart</button>
          </div>
        </div>
      </div>`;
    modal.querySelector(".close").onclick = closeAll;
    const q = modal.querySelector("#m-qty");
    modal.querySelector("#m-dec").onclick = () => { qty = Math.max(1, qty - 1); q.textContent = qty; };
    modal.querySelector("#m-inc").onclick = () => { qty = Math.min(99, qty + 1); q.textContent = qty; };
    modal.querySelector("#m-add").onclick = () => {
      Cart.add(p.id, qty); closeAll(); toast(`Added ${qty} × ${p.name}`);
    };
    document.getElementById("overlay").classList.add("open");
    modal.classList.add("open");
  }

  window.MI = { Cart, Orders, money, esc, toast, productCard, bindProductGrid, openProduct, openCart, qtyStepper, bindQty, FREE_SHIP_MIN, SHIP_FEE };
  document.addEventListener("DOMContentLoaded", renderChrome);
})();
