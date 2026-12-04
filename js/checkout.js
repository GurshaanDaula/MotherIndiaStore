document.addEventListener("DOMContentLoaded", () => {
  const { Cart, Orders, money, esc } = MI;
  const form = document.getElementById("checkout-form");
  const root = document.getElementById("checkout-root");

  const fulfilment = () => form.fulfilment.value;
  const payment = () => form.payment.value;

  function renderEmpty() {
    root.innerHTML = `
      <div class="confirmation">
        <div class="seal">🛍️</div>
        <h1>Your cart is empty</h1>
        <p class="muted">Add a few items from the shop before checking out.</p>
        <a class="btn btn-primary" href="shop.html">Browse the shop</a>
      </div>`;
  }

  function renderSummary() {
    const lines = Cart.detailed();
    if (!lines.length) return renderEmpty();
    document.getElementById("summary-lines").innerHTML = lines.map((l) => `
      <div class="line-item">
        <div class="mini-thumb" style="--tone:${l.product.tone}">${l.product.emoji}<span class="q">${l.qty}</span></div>
        <div><div class="name">${esc(l.product.name)}</div>${MI.qtyStepper(l.id, l.qty)}</div>
        <div class="right"><strong>${money(l.product.price * l.qty)}</strong></div>
      </div>`).join("");
    MI.bindQty(document.getElementById("summary-lines"));
    const t = Cart.totals(fulfilment());
    document.getElementById("summary-totals").innerHTML = `
      <div class="totals-row"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
      <div class="totals-row"><span>${fulfilment() === "pickup" ? "In-store pickup" : "Shipping"}</span><span>${t.shipping ? money(t.shipping) : "Free"}</span></div>
      <div class="totals-row"><span>GST (5%)</span><span>${money(t.gst)}</span></div>
      <div class="totals-row"><span>PST (7%)</span><span>${money(t.pst)}</span></div>
      <div class="totals-row grand"><span>Total</span><span>${money(t.total)} CAD</span></div>`;
  }

  function toggleSections() {
    const ship = fulfilment() === "ship";
    document.getElementById("address-fields").style.display = ship ? "" : "none";
    const payInStore = form.payment.value === "instore";
    document.getElementById("card-fields").style.display = payInStore ? "none" : "";
    // "Pay at pickup" only makes sense for pickup orders.
    const inStoreRadio = form.querySelector('input[name="payment"][value="instore"]');
    inStoreRadio.disabled = ship;
    if (ship && payInStore) { form.querySelector('input[name="payment"][value="card"]').checked = true; toggleSections(); }
    inStoreRadio.closest(".radio-card").style.opacity = ship ? .5 : 1;
    renderSummary();
  }

  // ---------- validation ----------
  const rules = {
    name: (v) => v.trim().length >= 2 || "Please enter your name.",
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email.",
    phone: (v) => v.replace(/\D/g, "").length >= 10 || "Enter a 10-digit phone number.",
    street: (v) => fulfilment() === "pickup" || v.trim().length > 3 || "Enter a street address.",
    city: (v) => fulfilment() === "pickup" || v.trim().length > 1 || "Enter a city.",
    postal: (v) => fulfilment() === "pickup" || /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/.test(v.trim()) || "Use format A1A 1A1.",
    card: (v) => payment() === "instore" || /^\d{13,19}$/.test(v.replace(/\s/g, "")) || "Enter a 13–19 digit test number.",
    exp: (v) => payment() === "instore" || /^(0[1-9]|1[0-2])\/\d{2}$/.test(v.trim()) || "Use MM/YY.",
    cvc: (v) => payment() === "instore" || /^\d{3,4}$/.test(v.trim()) || "3–4 digits.",
  };

  function validate() {
    let firstBad = null;
    for (const [name, rule] of Object.entries(rules)) {
      const input = form.elements[name];
      const res = rule(input.value);
      const err = input.parentElement.querySelector(".err");
      const bad = res !== true;
      input.classList.toggle("invalid", bad);
      if (err) err.textContent = bad ? res : "";
      if (bad && !firstBad) firstBad = input;
    }
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  form.addEventListener("change", (e) => { if (e.target.name === "fulfilment" || e.target.name === "payment") toggleSections(); });
  form.card.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!Cart.detailed().length || !validate()) return;
    const btn = document.getElementById("place-order");
    btn.disabled = true;
    btn.textContent = "Processing…";

    // Simulated payment round-trip
    setTimeout(() => {
      const f = form.elements;
      const t = Cart.totals(fulfilment());
      const order = {
        id: Orders.newId(),
        createdAt: new Date().toISOString(),
        status: payment() === "instore" ? "Processing" : "Paid",
        customer: { name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim() },
        fulfilment: fulfilment(),
        address: fulfilment() === "ship"
          ? { street: f.street.value.trim(), city: f.city.value.trim(), province: f.province.value, postal: f.postal.value.trim().toUpperCase() }
          : null,
        payment: payment() === "card"
          ? { method: "Test card", last4: f.card.value.replace(/\D/g, "").slice(-4) } // never store the full number
          : { method: "Pay at pickup" },
        notes: f.notes.value.trim(),
        items: Cart.detailed().map((l) => ({ id: l.id, name: l.product.name, emoji: l.product.emoji, cat: l.product.cat, price: l.product.price, qty: l.qty })),
        totals: t,
      };
      Orders.add(order);
      Cart.clear();
      renderConfirmation(order);
      window.scrollTo({ top: 0 });
    }, 900);
  });

  function renderConfirmation(o) {
    root.innerHTML = `
      <div class="confirmation">
        <div class="seal">🪔</div>
        <h1>Dhanyavaad, ${esc(o.customer.name.split(" ")[0])}!</h1>
        <p>Your order <span class="order-id">${o.id}</span> has been placed.</p>
        <p class="muted">${o.fulfilment === "pickup"
          ? "We'll have it ready for pickup at 6647 Main St. We'll call you at " + esc(o.customer.phone) + " when it's ready."
          : "A (pretend) confirmation is on its way to " + esc(o.customer.email) + ". We'll ship to " + esc(o.address.city) + ", " + o.address.province + "."}</p>
        <div class="panel" style="text-align:left;margin:28px 0">
          ${o.items.map((i) => `<div class="totals-row" style="padding:4px 0"><span>${i.emoji} ${esc(i.name)} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join("")}
          <div class="totals-row grand"><span>${o.payment.method === "Pay at pickup" ? "Due at pickup" : "Total paid"}</span><span>${money(o.totals.total)} CAD</span></div>
        </div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <a class="btn btn-primary" href="shop.html">Continue shopping</a>
          <a class="btn btn-light" href="admin.html">View in admin</a>
        </div>
      </div>`;
  }

  document.addEventListener("cart:change", () => { if (document.getElementById("summary-lines")) renderSummary(); });
  toggleSections();
});
