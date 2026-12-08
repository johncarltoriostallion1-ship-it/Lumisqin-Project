/* =====================================================================
   LUMISQIN — shared layout, bag, search, page renderers
   ===================================================================== */
LUMI.ready.then(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const page = document.body.dataset.page || "home";
  const C = LUMI.contact, peso = LUMI.peso;

  const I = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h12"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    up: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    phone: '<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg>',
    fb: '<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6z"/></svg>',
    msgr: '<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M12 2C6.4 2 2 6.1 2 11.6c0 2.9 1.2 5.4 3.2 7.1V22l3-1.6c1.2.3 2.4.5 3.8.5 5.6 0 10-4.1 10-9.6S17.6 2 12 2zm1 12.9-2.6-2.7-5 2.7 5.5-5.8 2.6 2.7 4.9-2.7-5.4 5.8z"/></svg>',
    gem: '<svg viewBox="0 0 24 24"><path d="M6 3h12l3 6-9 12L3 9z"/><path d="M3 9h18M9 3l3 6 3-6M12 9v12"/></svg>'
  };
  window.LUMI_ICONS = I;

  /* ---------------- Layout ---------------- */
  const navItems = [
    ["home", "index.html", "Home"],
    ["shop", "shop.html", "Shop", true],
    ["bundles", "bundles.html", "Bundles & Sets"],
    ["about", "about.html", "Our Story"],
    ["reviews", "reviews.html", "Reviews"],
    ["order", "order.html", "How to Order"]
  ];
  const mega = `<div class="mega"><div class="container mega__inner">
    <div class="mega__col"><h6>Shop by Category</h6>
      <a href="shop.html">All Products</a><a href="shop.html#cat=skincare">Skincare</a>
      <a href="shop.html#cat=wellness">Wellness</a><a href="bundles.html">Bundles &amp; Sets</a></div>
    <div class="mega__col"><h6>Our Essentials</h6>
      ${LUMI.products.map(p => `<a href="product.html#id=${p.id}">${p.name}</a>`).join("")}</div>
    <a class="mega__promo" href="product.html#id=ultimate-glow-slim"><img src="${(LUMI.find("ultimate-glow-slim") || {}).img || "assets/bundle-ultimate-glow-slim.jpg"}" alt="">
      <div><strong>${(LUMI.find("ultimate-glow-slim") || {}).name || "Ultimate Glow &amp; Slim Set"}</strong><p>Everything LUMISQIN in one set.${(() => { const b = LUMI.find("ultimate-glow-slim"); return b && b.srp > b.price ? " Save " + LUMI.peso(b.srp - b.price) + "." : ""; })()}</p><span class="link-arrow">Shop the set ${I.arrow}</span></div></a>
  </div></div>`;

  const top = document.createElement("div");
  top.innerHTML = `
  <div class="announce">${LUMI.announce ? LUMI.announce.replace(/[<>]/g, "") : '<b>Introductory prices</b> on all LUMISQIN favorites until Jan 31, 2027 · Cash on delivery nationwide'}</div>
  <header class="header" id="header">
    <div class="container header__row">
      <div class="header__left">
        <button class="icon-btn header__burger" id="menuOpen" aria-label="Open menu">${I.menu}</button>
        <button class="search-trigger" id="searchOpen" aria-label="Search products">${I.search}<span>Search products</span></button>
      </div>
      <a href="index.html" class="logo" aria-label="Keit's LUMISQIN home"><img src="assets/logo.jpg" alt="Keit's LUMISQIN Beauty and Wellness"></a>
      <div class="header__right">
        <a href="index.html#faq" class="header__help">${I.help}<span>Help</span></a>
        <button class="icon-btn" id="searchOpen2" aria-label="Search">${I.search}</button>
        <button class="icon-btn" id="cartOpen" aria-label="Open bag">${I.bag}<span class="badge" id="cartCount">0</span></button>
      </div>
    </div>
    <nav class="nav" aria-label="Main"><div class="container nav__inner">
      ${navItems.map(([k, h, t, m]) => m
        ? `<div class="nav__item has-mega"><a href="${h}" class="nav__link ${k === page ? "is-active" : ""}">${t}${I.chev}</a>${mega}</div>`
        : `<a href="${h}" class="nav__link ${k === page ? "is-active" : ""}">${t}</a>`).join("")}
    </div></nav>
  </header>`;
  document.body.prepend(...top.children);
  $("#searchOpen2").style.display = "none";
  if (matchMedia("(max-width:600px)").matches) $("#searchOpen2").style.display = "";

  const extras = document.createElement("div");
  extras.innerHTML = `
  <div class="search" id="search"><div class="search__box">
    <div class="search__field">${I.search}<input id="searchInput" placeholder="Search Cleansing Milk, serums, coffee, bundles…" autocomplete="off"><button class="icon-btn" data-close-search aria-label="Close">${I.close}</button></div>
    <div class="search__results" id="searchResults"></div></div></div>
  <div class="mmenu" id="mmenu"><div class="mmenu__bg" data-close-menu></div><div class="mmenu__panel">
    <button class="mmenu__close" data-close-menu aria-label="Close menu">${I.close}</button>
    ${navItems.map(([, h, t]) => `<a href="${h}">${t}</a>`).join("")}
    ${LUMI.products.map(p => `<a href="product.html#id=${p.id}" style="font-weight:500;font-size:14px;padding-left:14px">${p.name}</a>`).join("")}
    <a href="${C.messenger}" target="_blank" rel="noopener" class="btn btn--primary" style="margin-top:18px;color:#fff;border:0">${I.msgr} Message Us</a>
    <a href="${C.facebook}" target="_blank" rel="noopener" class="btn btn--ghost" style="margin-top:8px">${I.fb} Facebook Page</a>
  </div></div>
  <div class="drawer" id="drawer"><div class="drawer__bg" data-close-cart></div><aside class="drawer__panel" aria-label="Your bag">
    <div class="drawer__head"><h3>Your Bag <span id="drawerCount" style="color:var(--muted);font-weight:500"></span></h3><button class="icon-btn" data-close-cart aria-label="Close">${I.close}</button></div>
    <div class="drawer__progress" id="drawerPromo">Introductory prices applied automatically.</div>
    <div class="drawer__body" id="drawerBody"></div>
    <div class="drawer__foot" id="drawerFoot"></div>
  </aside></div>
  <div class="toast" id="toast"></div>
  <button class="totop" id="totop" aria-label="Back to top">${I.up}</button>
  <a class="fab-msgr" href="${C.messenger}" target="_blank" rel="noopener" aria-label="Chat with LUMISQIN on Messenger">${I.msgr}<span>Chat with us</span></a>`;
  document.body.append(...extras.children);

  const footer = document.createElement("footer");
  footer.className = "footer";
  footer.innerHTML = `<div class="container">
    <div class="footer__grid">
      <div class="footer__brand">
        <div class="wm">LUMISQIN<small>KEIT'S BEAUTY AND WELLNESS</small></div>
        <p>Look Good • Feel Good • Live Healthy. Gentle skincare and everyday wellness for the woman who deserves a little luxury every day.</p>
        <ul class="footer__contact">
          <li>${I.phone}<a href="tel:${C.phoneIntl}">${C.phone}</a></li>
          <li>${I.mail}<a href="mailto:${C.email}">${C.email}</a></li>
          <li>${I.chat}<a href="sms:${C.phoneRaw}">Text us to order anytime</a></li>
        </ul>
        <div class="socials">
          <a href="${C.facebook}" target="_blank" rel="noopener" aria-label="LUMISQIN on Facebook">${I.fb}</a>
          <a href="${C.messenger}" target="_blank" rel="noopener" aria-label="Message LUMISQIN on Messenger">${I.msgr}</a>
          <span>Follow us on Facebook for new launches &amp; promos</span>
        </div>
      </div>
      <div><h4>Shop</h4><ul class="links">
        <li><a href="shop.html">All Products</a></li>
        ${LUMI.products.map(p => `<li><a href="product.html#id=${p.id}">${p.short}</a></li>`).join("")}
      </ul></div>
      <div><h4>Bundles</h4><ul class="links">
        ${LUMI.bundles.slice(0, 5).map(b => `<li><a href="product.html#id=${b.id}">${b.short}</a></li>`).join("")}
      </ul></div>
      <div><h4>Help</h4><ul class="links">
        <li><a href="about.html">Our Story</a></li><li><a href="reviews.html">Reviews</a></li><li><a href="order.html#how-to-order">How to Order</a></li><li><a href="order.html#order-form">Order Form</a></li>
        <li><a href="index.html#faq">FAQs</a></li><li><a href="order.html">Contact Us</a></li>
      </ul></div>
    </div>
    <div class="footer__mid"><div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px"><span class="lbl">We Accept</span>
      <div class="paytags"><span>Cash on Delivery</span><span>GCash</span><span>Bank Transfer</span></div></div>
      <span style="font-size:13px">Illuminate Your Natural Beauty</span></div>
    <div class="footer__bottom"><span>© ${new Date().getFullYear()} Keit's LUMISQIN Beauty and Wellness. All rights reserved.</span><span>Designed &amp; developed by Stallion Graphics &amp; Web Designs</span></div>
  </div>`;
  document.body.append(footer);

  /* header shadow + to top */
  const header = $("#header"), totop = $("#totop");
  let ticking = false, lastS = -1, lastT = -1;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, s = y > 10, t = y > 700;
      if (s !== lastS) { header.classList.toggle("is-scrolled", s); lastS = s; }
      if (t !== lastT) { totop.classList.toggle("show", t); lastT = t; }
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  totop.onclick = () => scrollTo({ top: 0, behavior: "smooth" });

  /* mobile menu */
  const mm = $("#mmenu");
  $("#menuOpen").onclick = () => mm.classList.add("open");
  mm.addEventListener("click", e => { if (e.target.closest("[data-close-menu]") || e.target.closest("a")) mm.classList.remove("open"); });

  /* search */
  const sr = $("#search"), si = $("#searchInput"), res = $("#searchResults");
  const openSearch = () => { sr.classList.add("open"); si.value = ""; renderSearch(""); setTimeout(() => si.focus(), 50); };
  $("#searchOpen").onclick = openSearch; $("#searchOpen2").onclick = openSearch;
  sr.addEventListener("click", e => { if (e.target === sr || e.target.closest("[data-close-search]")) sr.classList.remove("open"); });
  function renderSearch(q) {
    q = q.trim().toLowerCase();
    const list = LUMI.all.filter(p => !q || (p.name + " " + p.tags + " " + p.cat).toLowerCase().includes(q));
    res.innerHTML = list.length ? list.map(p => `<a class="search__item" href="product.html#id=${p.id}"><img src="${p.img}" alt=""><div><strong>${p.name}</strong><span>${peso(p.price)}</span></div></a>`).join("")
      : `<div class="search__empty">No products match “${q}”.</div>`;
  }
  si.addEventListener("input", () => renderSearch(si.value));

  /* ---------------- Bag ---------------- */
  const KEY = "lumisqin-bag";
  let bag = {};
  try { bag = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch (e) {} paintBag(); document.dispatchEvent(new Event("bag:change")); };
  const lines = () => Object.keys(bag).map(id => ({ p: LUMI.all.find(p => p.id === id), q: bag[id] })).filter(x => x.p);
  const totals = ls => ({ sub: ls.reduce((a, x) => a + x.p.price * x.q, 0), srp: ls.reduce((a, x) => a + x.p.srp * x.q, 0), n: ls.reduce((a, x) => a + x.q, 0) });
  const Bag = {
    get: () => bag, lines, totals,
    add(id, q = 1, open = true) { bag[id] = (bag[id] || 0) + q; save(); const p = LUMI.find(id); toast(`<span>${p.short} added to your bag</span><button data-open-cart>View Bag</button>`); },
    set(id, q) { if (q <= 0) delete bag[id]; else bag[id] = q; save(); },
    clear() { bag = {}; save(); }
  };
  window.LumiBag = Bag;

  const drawer = $("#drawer");
  const openCart = () => { drawer.classList.add("open"); document.body.style.overflow = "hidden"; };
  const closeCart = () => { drawer.classList.remove("open"); document.body.style.overflow = ""; };
  $("#cartOpen").onclick = openCart;

  function lineHTML(x) {
    return `<div class="line"><a href="product.html#id=${x.p.id}"><img src="${x.p.img}" alt=""></a>
      <div><div class="line__name">${x.p.name}</div><div class="line__price">${peso(x.p.price)} each</div>
      <div class="qty"><button data-q="${x.p.id}" data-d="-1" aria-label="Less">−</button><span>${x.q}</span><button data-q="${x.p.id}" data-d="1" aria-label="More">+</button></div></div>
      <div><div class="line__total">${peso(x.p.price * x.q)}</div><button class="line__rm" data-rm="${x.p.id}">Remove</button></div></div>`;
  }
  window.LUMI_lineHTML = lineHTML;
  function paintBag() {
    const ls = lines(), t = totals(ls);
    const b = $("#cartCount"); b.textContent = t.n; b.classList.toggle("show", t.n > 0);
    $("#drawerCount").textContent = t.n ? `(${t.n})` : "";
    if (!ls.length) {
      $("#drawerBody").innerHTML = `<div class="empty"><div class="ico">${I.bag}</div><p>Your bag is empty.</p><a href="shop.html" class="btn btn--primary btn--sm">Start Shopping</a></div>`;
      $("#drawerFoot").innerHTML = ""; return;
    }
    $("#drawerBody").innerHTML = ls.map(lineHTML).join("");
    $("#drawerFoot").innerHTML = `
      <div class="drawer__row"><span>Subtotal</span><span>${peso(t.sub)}</span></div>
      ${t.srp > t.sub ? `<div class="drawer__row drawer__save"><span>You save</span><span>${peso(t.srp - t.sub)}</span></div>` : ""}
      <div class="drawer__row"><span>Shipping</span><span style="color:var(--muted)">Confirmed after order</span></div>
      <div class="drawer__row total"><span>Total</span><strong>${peso(t.sub)}</strong></div>
      <a href="order.html" class="btn btn--primary btn--block">Checkout ${I.arrow}</a>
      <button class="btn btn--ghost btn--block btn--sm" data-close-cart>Continue Shopping</button>`;
  }
  paintBag();

  document.addEventListener("click", e => {
    const t = e.target;
    const add = t.closest("[data-add]");
    if (add) { e.preventDefault(); Bag.add(add.dataset.add, Number(add.dataset.qty || 1)); return; }
    if (t.closest("[data-open-cart]")) { openCart(); return; }
    if (t.closest("[data-close-cart]")) { closeCart(); return; }
    const q = t.closest("[data-q]");
    if (q) { Bag.set(q.dataset.q, (bag[q.dataset.q] || 0) + Number(q.dataset.d)); return; }
    const rm = t.closest("[data-rm]");
    if (rm) Bag.set(rm.dataset.rm, 0);
  });
  addEventListener("keydown", e => { if (e.key === "Escape") { closeCart(); sr.classList.remove("open"); mm.classList.remove("open"); } });

  let tt;
  function toast(html) {
    const el = $("#toast"); el.innerHTML = html; el.classList.add("show");
    clearTimeout(tt); tt = setTimeout(() => el.classList.remove("show"), 3400);
  }

  /* ---------------- Cards ---------------- */
  function card(p) {
    const isB = p.cat === "bundle", save = p.srp - p.price;
    const catLabel = isB ? `Bundle · ${p.contains.reduce((a, c) => a + c[1], 0)} items` : p.cat === "wellness" ? "Wellness" : "Skincare";
    return `<article class="card">
      <div class="card__media">
        ${p.badge ? `<span class="card__badge ${isB ? "card__badge--pink" : ""}">${p.badge}</span>` : ""}
        <a href="product.html#id=${p.id}" class="card__img"><img src="${p.img}" alt="${p.name}" loading="lazy" decoding="async"></a>
      </div>
      <div class="card__body">
        <h3 class="card__title"><a href="product.html#id=${p.id}">${p.name}</a></h3>
        <p class="card__tag">${p.tags}</p>
        <div class="card__foot"><div class="price"><strong>${peso(p.price)}</strong>${p.srp > p.price ? `<s>${peso(p.srp)}</s>` : ""}</div>${save > 0 ? `<span class="card__size card__size--save">Save ${peso(save)}</span>` : ""}</div>
        <button class="card__add" data-add="${p.id}">${I.bag}<span>Add to Bag</span></button>
      </div></article>`;
  }
  window.LUMI_card = card;
  $$("[data-render]").forEach(el => {
    const w = el.dataset.render;
    const list = w === "products" ? LUMI.products : w === "bundles" ? LUMI.bundles : w === "bundles-3" ? LUMI.bundles.slice(0, 3) : LUMI.all;
    el.innerHTML = list.map(card).join("");
  });

  /* ---------------- Countdown ---------------- */
  const end = new Date(LUMI.promoEnds).getTime();
  function tick() {
    const d = Math.max(0, end - Date.now());
    const v = { d: Math.floor(d / 864e5), h: Math.floor(d / 36e5) % 24, m: Math.floor(d / 6e4) % 60, s: Math.floor(d / 1e3) % 60 };
    $$("[data-cd]").forEach(el => el.textContent = String(v[el.dataset.cd]).padStart(2, "0"));
    $$("[data-cd-inline]").forEach(el => el.textContent = d > 0 ? ` · ${v.d}d ${v.h}h ${v.m}m left` : "");
  }
  tick(); setInterval(tick, 1000);

  /* ---------------- Reveal ---------------- */
  window.LUMI_reveal = function () {
    $$(".products,.concerns,.values,.steps,.faq__list,.wl__list").forEach(g => [...g.children].forEach((ch, i) => {
      if (!ch.classList.contains("reveal")) ch.classList.add("reveal");
      ch.style.transitionDelay = Math.min(i, 6) * 70 + "ms";
    }));
    const els = $$(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: .08, rootMargin: "0px 0px -8% 0px" });
    els.forEach(e => io.observe(e));
  };
  LUMI_reveal();
});
