document.addEventListener("DOMContentLoaded", () => {
  const { Orders, money, esc, toast } = MI;
  const STATUSES = ["Paid", "Processing", "Ready", "Shipped", "Completed", "Refunded"];
  const state = { q: "", status: "", open: null };

  const statusFilter = document.getElementById("status-filter");
  statusFilter.insertAdjacentHTML("beforeend", STATUSES.map((s) => `<option>${s}</option>`).join(""));

  const fmtDate = (iso) => new Date(iso).toLocaleString("en-CA", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const itemCount = (o) => o.items.reduce((n, i) => n + i.qty, 0);

  function render() {
    const all = Orders.all();
    renderStats(all);
    renderTable(all);
    renderSide(all);
  }

  function renderStats(all) {
    const live = all.filter((o) => o.status !== "Refunded");
    const revenue = live.reduce((s, o) => s + o.totals.total, 0);
    const items = live.reduce((s, o) => s + itemCount(o), 0);
    const open = all.filter((o) => !["Completed", "Refunded", "Shipped"].includes(o.status)).length;
    document.getElementById("stats").innerHTML = [
      ["Revenue", money(revenue), "incl. tax, excl. refunds"],
      ["Orders", all.length, `${open} need attention`],
      ["Items sold", items, `${live.length ? (items / live.length).toFixed(1) : 0} per order`],
      ["Avg. order", money(live.length ? revenue / live.length : 0), "CAD"],
    ].map(([label, value, hint]) => `<div class="stat"><div class="label">${label}</div><div class="value">${value}</div><div class="hint">${hint}</div></div>`).join("");
  }

  function renderTable(all) {
    const q = state.q.trim().toLowerCase();
    const list = all.filter((o) =>
      (!state.status || o.status === state.status) &&
      (!q || [o.id, o.customer.name, o.customer.email, o.customer.phone, ...o.items.map((i) => i.name)].join(" ").toLowerCase().includes(q)));
    const tbody = document.getElementById("orders");

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty" style="border:0">
        <div class="big">🧾</div>
        <p>${all.length ? "No orders match your filters." : "No purchases yet this session."}</p>
        ${all.length ? "" : `<p style="margin:0"><a class="link-arrow" href="shop.html">Place an order in the shop</a> or generate sample orders above.</p>`}
      </div></td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((o) => `
      <tr class="order-row" data-id="${o.id}">
        <td class="mono">${o.id}</td>
        <td style="white-space:nowrap">${fmtDate(o.createdAt)}</td>
        <td><strong>${esc(o.customer.name)}</strong><br><span class="muted" style="font-size:.82rem">${esc(o.customer.email)}</span></td>
        <td>${itemCount(o)} <span class="muted">· ${o.items.map((i) => i.emoji).join("")}</span></td>
        <td>${o.fulfilment === "pickup" ? "🏬 Pickup" : "📦 " + esc(o.address.city)}</td>
        <td><span class="pill ${o.status}">${o.status}</span></td>
        <td class="num"><strong>${money(o.totals.total)}</strong></td>
      </tr>
      ${state.open === o.id ? detailRow(o) : ""}`).join("");

    tbody.querySelectorAll(".order-row").forEach((tr) => (tr.onclick = () => {
      state.open = state.open === tr.dataset.id ? null : tr.dataset.id;
      render();
    }));
    tbody.querySelectorAll("[data-status]").forEach((sel) => {
      sel.onclick = (e) => e.stopPropagation();
      sel.onchange = () => { Orders.update(sel.dataset.status, { status: sel.value }); toast(`Order ${sel.dataset.status} → ${sel.value}`); render(); };
    });
  }

  function detailRow(o) {
    const t = o.totals;
    return `<tr class="detail"><td colspan="7"><div class="detail-inner">
      <div>
        <h4>Items</h4>
        <table>${o.items.map((i) => `<tr><td>${i.emoji} ${esc(i.name)}</td><td class="muted">${money(i.price)} × ${i.qty}</td><td class="num">${money(i.price * i.qty)}</td></tr>`).join("")}
          <tr><td colspan="3"><hr style="border:0;border-top:1px solid var(--line);margin:4px 0"></td></tr>
          <tr><td class="muted">Subtotal</td><td></td><td class="num">${money(t.subtotal)}</td></tr>
          <tr><td class="muted">Shipping</td><td></td><td class="num">${t.shipping ? money(t.shipping) : "Free"}</td></tr>
          <tr><td class="muted">GST + PST</td><td></td><td class="num">${money(t.gst + t.pst)}</td></tr>
          <tr><td><strong>Total</strong></td><td></td><td class="num"><strong>${money(t.total)}</strong></td></tr>
        </table>
      </div>
      <div>
        <h4>Customer</h4>
        <p style="margin:0 0 14px">${esc(o.customer.name)}<br>${esc(o.customer.email)}<br>${esc(o.customer.phone)}</p>
        <h4>${o.fulfilment === "pickup" ? "Pickup" : "Ship to"}</h4>
        <p style="margin:0 0 14px">${o.fulfilment === "pickup" ? "In store — 6647 Main St" : `${esc(o.address.street)}<br>${esc(o.address.city)}, ${o.address.province} ${esc(o.address.postal)}`}</p>
        <h4>Payment</h4>
        <p style="margin:0 0 14px">${o.payment.method}${o.payment.last4 ? " ending " + o.payment.last4 : ""}</p>
        ${o.notes ? `<h4>Notes</h4><p style="margin:0 0 14px">${esc(o.notes)}</p>` : ""}
        <h4>Update status</h4>
        <select class="status-select" data-status="${o.id}">${STATUSES.map((s) => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}</select>
      </div>
    </div></td></tr>`;
  }

  function renderSide(all) {
    const live = all.filter((o) => o.status !== "Refunded");
    const byProduct = {}, byCat = {};
    live.forEach((o) => o.items.forEach((i) => {
      byProduct[i.name] = byProduct[i.name] || { qty: 0, emoji: i.emoji };
      byProduct[i.name].qty += i.qty;
      byCat[i.cat] = (byCat[i.cat] || 0) + i.price * i.qty;
    }));
    const top = Object.entries(byProduct).sort((a, b) => b[1].qty - a[1].qty).slice(0, 5);
    const maxQ = top[0]?.[1].qty || 1;
    document.getElementById("top-products").innerHTML = top.length
      ? top.map(([name, v]) => `<div class="bar-row"><span>${v.emoji} ${esc(name)}</span><strong>${v.qty}</strong><div class="bar"><span style="width:${(v.qty / maxQ) * 100}%"></span></div></div>`).join("")
      : `<p class="muted" style="margin:0">No sales yet.</p>`;
    const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    const maxC = cats[0]?.[1] || 1;
    document.getElementById("by-category").innerHTML = cats.length
      ? cats.map(([c, v]) => `<div class="bar-row"><span>${categoryName(c)}</span><strong>${money(v)}</strong><div class="bar"><span style="width:${(v / maxC) * 100}%"></span></div></div>`).join("")
      : `<p class="muted" style="margin:0">No sales yet.</p>`;
  }

  // ---------- actions ----------
  document.getElementById("q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  statusFilter.addEventListener("change", (e) => { state.status = e.target.value; render(); });

  document.getElementById("clear").onclick = () => {
    if (!Orders.all().length) return;
    if (confirm("Clear all orders from this session?")) { Orders.clear(); state.open = null; render(); toast("All orders cleared"); }
  };

  document.getElementById("seed").onclick = () => {
    const names = [["Harpreet Sandhu", "Surrey"], ["Priya Sharma", "Burnaby"], ["Arjun Patel", "Richmond"], ["Manjit Gill", "Abbotsford"],
      ["Neha Verma", "Vancouver"], ["Rajinder Dhillon", "Delta"], ["Anita Desai", "Coquitlam"], ["Vikram Rao", "Victoria"]];
    const now = Date.now();
    for (let n = 0; n < 6; n++) {
      const [name, city] = names[Math.floor(Math.random() * names.length)];
      const pickup = Math.random() < 0.35;
      const picks = [...PRODUCTS].sort(() => Math.random() - 0.5).slice(0, 1 + Math.floor(Math.random() * 4));
      const items = picks.map((p) => ({ id: p.id, name: p.name, emoji: p.emoji, cat: p.cat, price: p.price, qty: 1 + Math.floor(Math.random() * 3) }));
      const subtotal = Math.round(items.reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100;
      const shipping = pickup || subtotal >= MI.FREE_SHIP_MIN ? 0 : MI.SHIP_FEE;
      const gst = Math.round((subtotal + shipping) * 5) / 100, pst = Math.round(subtotal * 7) / 100;
      Orders.add({
        id: Orders.newId(),
        createdAt: new Date(now - Math.random() * 3 * 864e5).toISOString(),
        status: STATUSES[Math.floor(Math.random() * 5)],
        customer: { name, email: name.toLowerCase().replace(" ", ".") + "@example.com", phone: "604-555-0" + (100 + Math.floor(Math.random() * 899)) },
        fulfilment: pickup ? "pickup" : "ship",
        address: pickup ? null : { street: (100 + Math.floor(Math.random() * 9000)) + " Example Ave", city, province: "BC", postal: "V5X 3H3" },
        payment: { method: "Test card", last4: "4242" },
        notes: "",
        items,
        totals: { subtotal, shipping, gst, pst, total: Math.round((subtotal + shipping + gst + pst) * 100) / 100 },
        sample: true,
      });
    }
    // keep newest first
    Orders.save(Orders.all().sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    toast("Added 6 sample orders");
    render();
  };

  document.getElementById("export").onclick = () => {
    const all = Orders.all();
    if (!all.length) return toast("Nothing to export yet");
    const rows = [["order_id", "date", "status", "customer", "email", "phone", "delivery", "items", "subtotal", "shipping", "gst", "pst", "total"]];
    all.forEach((o) => rows.push([o.id, o.createdAt, o.status, o.customer.name, o.customer.email, o.customer.phone, o.fulfilment,
      o.items.map((i) => `${i.name} x${i.qty}`).join("; "), o.totals.subtotal, o.totals.shipping, o.totals.gst, o.totals.pst, o.totals.total]));
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `mother-india-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  render();
});
