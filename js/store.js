/* =====================================================================
   LUMISQIN — loads live prices / visibility / promo settings from the
   admin panel (Supabase). Falls back to js/data.js if offline or not set up.
   ===================================================================== */
(function () {
  const DB = window.LUMI_DB || {};
  const ok = DB.url && DB.key && !/PASTE_/.test(DB.key);
  LUMI.dbReady = ok;
  const H = ok ? { apikey: DB.key, Authorization: "Bearer " + DB.key } : {};
  const get = path => fetch(DB.url + "/rest/v1/" + path, { headers: H }).then(r => { if (!r.ok) throw r.status; return r.json(); });

  function apply(products, settings) {
    if (products && products.length) {
      const base = Object.fromEntries(LUMI.all.map(p => [p.id, p]));
      const safeImg = u => typeof u === "string" && (/^assets\/[\w.\/-]+$/.test(u) || u.startsWith(DB.url + "/storage/v1/object/public/")) ? u : null;
      const built = products.slice().sort((a, b) => a.sort - b.sort).map(d => {
        const o = Object.assign({}, base[d.id] || {});
        const img = safeImg(d.img) || o.img || "assets/favicon.png";
        const gal = (Array.isArray(d.gallery) ? d.gallery : []).map(safeImg).filter(Boolean);
        Object.assign(o, {
          id: d.id, cat: d.cat, name: d.name, short: d.short || o.short || d.name,
          desc: d.description || o.desc || "", tags: d.tags || o.tags || "", badge: d.badge || undefined,
          price: d.price, srp: d.srp, size: d.size || o.size || "", img,
          imgs: gal.length ? (gal[0] === img ? gal : [img, ...gal.filter(x => x !== img)]) : (o.imgs && o.imgs[0] === img ? o.imgs : [img]),
          how: d.how || o.how || "", hidden: !d.visible
        });
        if (Array.isArray(d.specs) && d.specs.length) o.specs = d.specs.map(x => [String(x.value || x[0] || ""), String(x.label || x[1] || "")]);
        if (!o.specs || !o.specs.length) o.specs = [[o.size || "—", "Size"], ["AM + PM", "Use"], ["GCash", "Payment"], ["PH", "Nationwide"]];
        if (d.cat === "bundle") o.contains = (Array.isArray(d.contains) && d.contains.length ? d.contains.map(c => [c.id, c.qty || 1]) : (o.contains || []));
        return o;
      });
      const byId = Object.fromEntries(built.map(p => [p.id, p]));
      built.forEach(p => { if (p.contains) p.contains = p.contains.filter(([id]) => byId[id] && byId[id].cat !== "bundle"); });
      const ok = p => !p.hidden && (p.cat !== "bundle" || (p.contains && p.contains.length));
      LUMI.everything = built;
      LUMI.products = built.filter(p => p.cat !== "bundle" && ok(p));
      LUMI.bundles = built.filter(p => p.cat === "bundle" && ok(p));
      LUMI.all = [...LUMI.products, ...LUMI.bundles];
      LUMI.find = id => LUMI.all.find(p => p.id === id) || built.find(p => p.id === id);
    }
    (settings || []).forEach(s => {
      if (s.key === "promo_ends") LUMI.promoEnds = s.value;
      if (s.key === "announce") LUMI.announce = s.value;
      const C = LUMI.contact, v = String(s.value || "").trim();
      if (s.key === "phone" && /^(\+?63|0)9\d{2}[\s-]?\d{3}[\s-]?\d{4}$/.test(v)) {
        const d = v.replace(/\D/g, ""), local = d.startsWith("63") ? "0" + d.slice(2) : d;
        LUMI.contactOld = LUMI.contactOld || Object.assign({}, C);
        C.phone = v; C.phoneRaw = local; C.phoneIntl = "+63" + local.slice(1);
      }
      if (s.key === "email" && /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v)) { LUMI.contactOld = LUMI.contactOld || Object.assign({}, C); C.email = v; }
      if (s.key === "facebook" && /^https:\/\/(www\.|m\.)?facebook\.com\/[^\s"<>]+$/i.test(v)) { LUMI.contactOld = LUMI.contactOld || Object.assign({}, C); C.facebook = v; }
      if (s.key === "gcash_qr" && (/^assets\/[\w.\/-]+$/.test(v) || v.startsWith(DB.url + "/storage/v1/object/public/"))) LUMI.gcash.qr = v;
      if (s.key === "gcash_name" && v && v.length <= 60) LUMI.gcash.name = v;
      if (s.key === "gcash_number" && /^(\+?63|0)9\d{2}[\s-]?\d{3}[\s-]?\d{4}$/.test(v)) LUMI.gcash.number = v;
      if (s.key === "web3forms_key" && /^[0-9a-f-]{30,40}$/i.test(v)) LUMI.web3key = v;
      if (s.key === "messenger" && /^https:\/\/(m\.me|www\.messenger\.com)\/[^\s"<>]+$/i.test(v)) { LUMI.contactOld = LUMI.contactOld || Object.assign({}, C); C.messenger = v; }
    });
  }

  const timeout = new Promise(res => setTimeout(res, 2500));
  LUMI.ready = !ok ? Promise.resolve() : Promise.race([
    Promise.all([get("products?select=*"), get("settings?select=key,value")])
      .then(([p, s]) => apply(p, s)).catch(() => {}),
    timeout
  ]);

  /* Swap old contact details written in the page HTML for the live ones. */
  LUMI.applyContacts = function () {
    const O = LUMI.contactOld, C = LUMI.contact; if (!O) return;
    const pairs = [[O.phoneIntl, C.phoneIntl], [O.phoneRaw, C.phoneRaw], [O.phone, C.phone], [O.email, C.email], [O.messenger, C.messenger], [O.facebook, C.facebook]]
      .filter(([a, b]) => a && b && a !== b);
    if (!pairs.length) return;
    const swap = t => pairs.reduce((s, [a, b]) => s.split(a).join(b), t);
    document.querySelectorAll("a[href]").forEach(a => { const h = a.getAttribute("href"), n = swap(h); if (n !== h) a.setAttribute("href", n); });
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const t = w.currentNode.nodeValue, n = swap(t); if (n !== t) w.currentNode.nodeValue = n; }
  };

  /* Save an order to the admin panel. Resolves true/false, never throws. */
  LUMI.getReviews = async function () {
    if (!DB.url) return [];
    try {
      const r = await fetch(DB.url + "/rest/v1/reviews?select=id,name,place,product_id,rating,message,featured,created_at&status=eq.approved&order=featured.desc,created_at.desc&limit=200", { headers: H });
      return r.ok ? await r.json() : [];
    } catch (e) { return []; }
  };
  LUMI.saveReview = async function (row) {
    if (!DB.url) return false;
    try {
      const r = await fetch(DB.url + "/rest/v1/reviews", { method: "POST", headers: Object.assign({ "Content-Type": "application/json", Prefer: "return=minimal" }, H), body: JSON.stringify(row) });
      return r.ok;
    } catch (e) { return false; }
  };
  LUMI.saveOrder = function (order) {
    if (!ok) return Promise.resolve(false);
    return fetch(DB.url + "/rest/v1/orders", {
      method: "POST",
      headers: Object.assign({ "Content-Type": "application/json", Prefer: "return=minimal" }, H),
      body: JSON.stringify(order)
    }).then(r => r.ok).catch(() => false);
  };
})();
