/* Kiomi Scentsation demo storefront. No backend: the bag lives in localStorage. */
(() => {
  "use strict";
  const PRODUCT = { id: "signature", name: "Kiomi Signature Eau de Parfum", price: 35000, image: "assets/product.jpg", meta: "Eau de Parfum · 100ml · Unisex" };
  const MAX = 10, KEY = "kiomi-bag";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = n => "₦" + n.toLocaleString("en-NG");
  const page = document.body.dataset.page;

  /* ---------- bag ---------- */
  let memory = 0;
  const getQty = () => {
    try { const n = parseInt(localStorage.getItem(KEY), 10); return n > 0 ? Math.min(n, MAX) : 0; }
    catch { return memory; }
  };
  const setQty = n => {
    memory = Math.max(0, Math.min(MAX, n));
    try { localStorage.setItem(KEY, memory); } catch {}
    render();
  };

  /* ---------- shared header, footer, dialogs ---------- */
  const icons = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21c.8-4.300 3.7-6.5 7.5-6.500s6.700 2.2 7.500 6.500"/>',
    bag: '<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M8.5 10V6.500a3.500 3.500 0 0 1 7 0V10"/>',
    menu: '<path d="M3 7h18M3 12h18M3 17h18"/>'
  };
  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n]}</svg>`;
  const logo = '<a class="logo" href="index.html" aria-label="Kiomi Scentsation home"><b>KIOMI</b><span>SCENTSATION</span></a>';
  const links = [["home","index.html","Home"],["shop","shop.html","Shop"],["collections","collections.html","Collections"],["about","about.html","About Us"],["contact","contact.html","Contact"]];
  const newsletter = id => `<form class="subscribe" data-demo="subscribe" novalidate>
      <div class="field"><label class="sr" for="${id}">Email address</label><input id="${id}" name="email" type="email" placeholder="Your email address" autocomplete="email" required></div>
      <button class="btn">Subscribe</button><p class="msg" role="status"></p></form>`;

  $("#header").outerHTML = `<header class="header"><div class="wrap">
    <button class="icon burger" aria-label="Menu" aria-expanded="false" aria-controls="nav">${svg("menu")}</button>
    ${logo}
    <nav class="nav" id="nav" aria-label="Main">${links.map(([k,u,t]) => `<a href="${u}"${k === page ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>
    <div class="tools">
      <button class="icon" data-open="search" aria-label="Search">${svg("search")}</button>
      <button class="icon" data-open="account" aria-label="Account">${svg("user")}</button>
      <a class="icon" href="bag.html" id="bag-link">${svg("bag")}<span class="count">0</span></a>
    </div></div></header>`;

  $("#footer").outerHTML = `<footer class="footer"><div class="wrap">
    <div class="cols4">
      <div>${logo}<p>Fragrance as an expression of personality, and a signature that stays long after you've left the room.</p></div>
      <div><h4>Quick links</h4><ul>${links.map(([,u,t]) => `<li><a href="${u}">${t}</a></li>`).join("")}</ul></div>
      <div><h4>Shopping</h4><ul><li><a href="shop.html">Shop all</a></li><li><a href="product.html">Signature Eau de Parfum</a></li><li><a href="bag.html">Shopping bag</a></li><li><a href="checkout.html">Checkout</a></li></ul></div>
      <div><h4>Customer support</h4><ul><li><a href="contact.html">Contact us</a></li><li><button data-open="account">My account</button></li></ul>
        <h4 style="margin-top:24px">Follow</h4><ul><li><button data-toast="Social links will be added at launch.">Instagram (coming soon)</button></li></ul></div>
      <div><h4>Newsletter</h4><p>New arrivals and special announcements.</p>${newsletter("news-footer")}</div>
    </div>
    <p class="copyright">© 2026 Kiomi Scentsation. All Rights Reserved.</p></div></footer>`;

  $$("[data-newsletter]").forEach(el => el.innerHTML = newsletter("news-main"));

  document.body.insertAdjacentHTML("beforeend", `
    <dialog id="search" aria-labelledby="search-title"><button class="link close" data-close>Close</button>
      <h3 id="search-title">Search</h3><label class="sr" for="q">Search the boutique</label><input id="q" type="search" placeholder="Try “parfum” or “bag”" autocomplete="off">
      <ul class="results" aria-live="polite"></ul></dialog>
    <dialog id="account" aria-labelledby="account-title"><button class="link close" data-close>Close</button>
      <h3 id="account-title">Your account</h3><p>Customer accounts will open when the store launches. You can shop and check out as a guest.</p>
      <div class="actions"><a class="btn" href="shop.html">Continue shopping</a><a class="btn ghost" href="bag.html">View bag</a></div></dialog>
    <div class="toast" role="status"></div>`);

  const index = [
    [PRODUCT.name, "product.html", "perfume fragrance parfum signature unisex 100ml"],
    ["Shop all fragrances", "shop.html", "shop products store"],
    ["Collections", "collections.html", "collections kiomi edit coming soon"],
    ["Our story", "about.html", "about brand story"],
    ["Contact us", "contact.html", "contact help support email phone location"],
    ["Shopping bag", "bag.html", "bag cart basket"],
    ["Checkout", "checkout.html", "checkout payment paystack delivery"]
  ];
  const search = () => {
    const q = $("#q").value.trim().toLowerCase();
    const hits = index.filter(([t,, k]) => (t + " " + k).toLowerCase().includes(q));
    $(".results").innerHTML = hits.length ? hits.map(([t,u]) => `<li><a href="${u}">${t}</a></li>`).join("") : "<li>No matches. Try “parfum”.</li>";
  };
  $("#q").addEventListener("input", search);
  search();

  let timer;
  const toast = html => {
    const t = $(".toast"); t.innerHTML = html; t.classList.add("show");
    clearTimeout(timer); timer = setTimeout(() => t.classList.remove("show"), 4000);
  };

  const nav = $("#nav"), burger = $(".burger");
  const menu = open => { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); };
  burger.addEventListener("click", () => menu(!nav.classList.contains("open")));
  addEventListener("keydown", e => e.key === "Escape" && menu(false));

  document.addEventListener("click", e => {
    const t = e.target.closest("button, a, dialog");
    if (!t) return;
    if (t.closest("#nav")) menu(false);
    if (t.dataset.open) { const d = $("#" + t.dataset.open); d.showModal(); }
    if (t.hasAttribute("data-close") || (t.tagName === "DIALOG" && e.target === t)) t.closest("dialog").close();
    if (t.dataset.toast) toast(t.dataset.toast);
    if (t.hasAttribute("data-add")) {
      const want = +($("#pqty")?.textContent || 1), have = getQty();
      const added = Math.min(want, MAX - have);
      setQty(have + added);
      toast(added ? `Added ${added} to your bag.<a href="bag.html">View bag</a>` : `The demo bag holds up to ${MAX}.<a href="bag.html">View bag</a>`);
    }
    if (t.dataset.step) setQty(getQty() + +t.dataset.step);
    if (t.hasAttribute("data-remove")) setQty(0);
    if (t.dataset.pstep) {
      const o = $("#pqty"); o.textContent = Math.max(1, Math.min(MAX, +o.textContent + +t.dataset.pstep));
    }
    if (t.dataset.src) {
      $("#main-image").src = t.dataset.src; $("#main-image").alt = $("img", t).alt;
      $$(".thumbs button").forEach(b => b.setAttribute("aria-pressed", b === t));
    }
  });

  /* ---------- bag + checkout views ---------- */
  function render() {
    const n = getQty(), total = money(n * PRODUCT.price);
    $(".count").textContent = n;
    $("#bag-link").setAttribute("aria-label", `Shopping bag, ${n} item${n === 1 ? "" : "s"}`);
    $$("[data-subtotal]").forEach(el => el.textContent = total);
    $$("[data-has-items]").forEach(el => el.hidden = !n);
    $$("[data-no-items]").forEach(el => el.hidden = !!n);
    const lines = $("#lines");
    if (lines) lines.innerHTML = n ? `<div class="line">
      <a href="product.html"><img src="${PRODUCT.image}" alt="${PRODUCT.name}"></a>
      <div><h3><a href="product.html">${PRODUCT.name}</a></h3><p>${PRODUCT.meta}<br>${money(PRODUCT.price)} each</p>
        <div class="qty"><button data-step="-1" aria-label="Decrease quantity"${n <= 1 ? " disabled" : ""}>−</button><output>${n}</output><button data-step="1" aria-label="Increase quantity"${n >= MAX ? " disabled" : ""}>+</button></div>
        &nbsp; <button class="link" data-remove>Remove</button></div>
      <strong>${total}</strong></div>` : "";
    const mini = $("#mini");
    if (mini) mini.innerHTML = `<div class="mini"><img src="${PRODUCT.image}" alt=""><div>${PRODUCT.name}<br><small>Quantity ${n}</small></div></div>`;
  }
  addEventListener("storage", render);
  addEventListener("pageshow", render);

  /* ---------- demo forms ---------- */
  const problem = f => {
    const v = f.value.trim();
    if (!v) return "Please fill in this field.";
    if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter an email address like name@example.com.";
    if (f.type === "tel" && (!/^\+?[\d\s()-]+$/.test(v) || v.replace(/\D/g, "").length < 10)) return "Enter a phone number with at least 10 digits.";
    return "";
  };
  const check = f => {
    const text = f.required ? problem(f) : "";
    const box = f.closest(".field");
    $(".err", box)?.remove();
    f.setAttribute("aria-invalid", !!text);
    if (text) box.insertAdjacentHTML("beforeend", `<span class="err" id="${f.id}-err">${text}</span>`);
    text ? f.setAttribute("aria-describedby", f.id + "-err") : f.removeAttribute("aria-describedby");
    return !text;
  };
  document.addEventListener("input", e => e.target.getAttribute("aria-invalid") === "true" && check(e.target));
  document.addEventListener("submit", e => {
    const form = e.target;
    if (!form.dataset.demo) return;
    e.preventDefault();
    const bad = $$("input,select,textarea", form).filter(f => !check(f));
    if (bad.length) return bad[0].focus();
    const kind = form.dataset.demo;
    if (kind === "subscribe") { $(".msg", form).textContent = "Thank you. This is a demo, so your address was not saved or sent."; form.reset(); }
    if (kind === "contact") { $(".msg", form).textContent = "Thank you. Your form is complete. This is a demo, so no message was delivered."; form.reset(); }
    if (kind === "checkout") {
      if (!getQty()) return render();
      $("#done").showModal();
    }
  });

  /* ---------- gentle reveal for content below the fold ---------- */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.remove("pre"), io.unobserve(e.target))));
    $$(".fade").forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("pre"); io.observe(el); } });
  }
  render();
})();
