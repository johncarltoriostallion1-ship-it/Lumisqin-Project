/* =====================================================================
   LUMISQIN — page-specific rendering (home, shop, product, bundles, order)
   ===================================================================== */
LUMI.ready.then(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const peso = LUMI.peso, I = window.LUMI_ICONS, card = window.LUMI_card;
  const qs = new URLSearchParams(location.search + "&" + (location.hash.includes("=") ? location.hash.slice(1) : ""));
  addEventListener("hashchange", () => { if (location.hash.includes("=")) location.reload(); });
  const C = LUMI.contact;
  const vis = id => LUMI.all.find(p => p.id === id);
  const nameOf = id => (LUMI.find(id) || { short: "" }).short;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Home: wellness list + duos ---------- */
  const wl = $("#wlList");
  if (wl) {
    wl.innerHTML = ["slimming-coffee", "slimming-starter", "ultimate-glow-slim"].filter(vis).map(id => {
      const p = vis(id);
      return `<div class="wl__item"><a href="product.html#id=${p.id}"><img src="${p.img}" alt=""></a>
        <div><a href="product.html#id=${p.id}"><strong>${p.name}</strong></a><span>${p.tags}</span></div>
        <div class="price"><strong>${peso(p.price)}</strong>${p.srp > p.price ? `<s>${peso(p.srp)}</s>` : ""}</div>
        <button class="wl__add" data-add="${p.id}" aria-label="Add ${p.name} to bag">${I.plus}</button></div>`;
    }).join("");
  }
  const duo = $("#duoGrid");
  if (duo) duo.innerHTML = ["ultimate-glow-duo", "radiance-duo", "daily-glow-duo"].filter(vis).map(id => card(vis(id))).join("");

  /* ---------- Shop ---------- */
  const grid = $("#shopGrid");
  if (grid) {
    let cat = qs.get("cat") || "all", sort = qs.get("sort") || "featured";
    const sel = $("#sortSel"); sel.value = sort;
    function render() {
      let list = LUMI.all.filter(p => cat === "all" || p.cat === cat);
      if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
      if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
      if (sort === "save") list = [...list].sort((a, b) => (b.srp - b.price) - (a.srp - a.price));
      grid.innerHTML = list.map(card).join("");
      $("#shopCount").textContent = `${list.length} product${list.length > 1 ? "s" : ""}`;
      $$(".chipf").forEach(c => c.classList.toggle("is-active", c.dataset.cat === cat));
      const titles = { all: "Shop All", skincare: "Skincare", wellness: "Wellness", bundle: "Bundles & Sets" };
      $("#shopTitle").textContent = titles[cat];
      $("#crumbCur").textContent = titles[cat];
    }
    $$(".chipf").forEach(c => c.onclick = () => { cat = c.dataset.cat; history.replaceState(null, "", cat === "all" ? "shop.html" : "shop.html#cat=" + cat); render(); });
    sel.onchange = () => { sort = sel.value; render(); };
    render();
  }

  /* ---------- Product ---------- */
  const pd = $("#pd");
  if (pd) {
    const p = LUMI.all.find(x => x.id === qs.get("id")) || LUMI.products[0];
    const isB = p.cat === "bundle";
    document.title = `${p.name} | Keit's LUMISQIN Beauty and Wellness`;
    const catLabel = isB ? "Bundle & Save" : p.cat === "wellness" ? "Wellness" : "Skincare";
    $("#crumbCat").innerHTML = `<a href="${isB ? "bundles.html" : "shop.html#cat=" + p.cat}">${isB ? "Bundles" : catLabel}</a>`;
    $("#crumbCur").textContent = p.name;

    // gallery: own images, plus images of what's inside (for bundles)
    let imgs = [...(p.imgs || [p.img])];
    if (isB) p.contains.forEach(([id]) => { const x = LUMI.find(id); if (x && !imgs.includes(x.img)) imgs.push(x.img); });
    imgs = imgs.slice(0, 5);

    // title: last word highlighted
    const words = p.name.split(" "), last = words.pop();
    const title = `${words.join(" ")} <em>${last}</em>`;

    // options: single product + bundles that include it
    const opts = isB ? [p] : [p, ...LUMI.bundles.filter(b => b.contains.some(c => c[0] === p.id)).sort((a, b) => a.price - b.price).slice(0, 3)];
    const bestSave = Math.max(...opts.map(o => o.srp - o.price));
    const chips = isB ? ["Save " + peso(p.srp - p.price), p.contains.reduce((a, c) => a + c[1], 0) + " items", "Cash on delivery"]
                      : p.tags.split(" · ").slice(0, 4);

    const optHTML = opts.map((o, i) => {
      const single = o.id === p.id && !isB;
      const sub = single ? (i === 0 ? "Try it out · " + p.size : "") : o.contains.map(([id, n]) => (n > 1 ? n + "× " : "") + nameOf(id)).join(" + ");
      const tag = !single && o.srp - o.price === bestSave && opts.length > 2 ? `<span class="opt__tag">Best value</span>` : "";
      return `<label class="opt">
        <input type="radio" name="opt" value="${o.id}" ${i === 0 ? "checked" : ""}>
        <span class="opt__radio"></span>
        <span class="opt__body"><strong>${single ? "1 " + (p.cat === "wellness" ? "Pouch" : "Piece") : o.name}</strong><small>${sub}</small></span>
        <span class="opt__price"><b>${peso(o.price)}</b>${o.srp > o.price ? `<s>${peso(o.srp)}</s>` : ""}</span>
        ${tag}
      </label>`;
    }).join("");
    const words2 = p.name.split(" ");
    const sizeRow = isB ? "" : `<div class="pdx__step"><div class="pdx__label"><span>1</span>${p.cat === "wellness" ? "Blend" : "Size"}</div>
        <div class="fixedopt"><span class="opt__radio is-on"></span><strong>${p.short}</strong><small>${p.tags.split(" · ")[0]} · ${p.size}</small></div></div>`;

    const specs = isB ? [[String(p.contains.reduce((a, c) => a + c[1], 0)), "Items"], [peso(p.srp - p.price), "You save"], ["COD", "Available"], ["Gift", "Ready"]] : p.specs;
    pd.innerHTML = `
      <div class="pdx__gallery">
        <div class="pdx__thumbs">${imgs.map((s, i) => `<button class="${i ? "" : "is-active"}" data-i="${i}" aria-label="View image ${i + 1}"><img src="${s}" alt=""></button>`).join("")}</div>
        <div class="pdx__stage">
          <div class="pdx__main">
            ${p.badge ? `<span class="card__badge ${isB ? "card__badge--pink" : ""}">${p.badge}</span>` : ""}
            <div class="pdx__track" id="pdTrack">${imgs.map((s, i) => `<img src="${s}" alt="${p.name} image ${i + 1}" ${i ? 'loading="lazy"' : ""}>`).join("")}</div>
            ${imgs.length > 1 ? `<div class="pdx__dots">${imgs.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>` : ""}
          </div>
        </div>
      </div>
      <div class="pdx__buy">
        <span class="pd__cat">${catLabel}</span>
        <h1 class="pdx__title">${title}</h1>
        <div class="pdx__price"><strong id="pdPrice">${peso(p.price)}</strong><s id="pdSrp">${p.srp > p.price ? peso(p.srp) : ""}</s><em id="pdSave">${p.srp > p.price ? "Save " + peso(p.srp - p.price) : ""}</em></div>
        <p class="pdx__desc">${p.desc.split(". ")[0].replace(/\.$/, "")}.</p>
        <div class="specs">${specs.map(([v, l]) => `<div><strong>${v}</strong><span>${l}</span></div>`).join("")}</div>

        <div class="pdx__step" id="pdOpts">
          <div class="pdx__label">${isB ? "What's inside" : "Choose your set"}</div>
          ${isB ? `<div class="fixedlist">${p.contains.filter(([id]) => LUMI.find(id)).map(([id, n]) => { const x = LUMI.find(id); return `<a href="product.html#id=${id}" class="fixedopt"><img src="${x.img}" alt=""><strong>${n > 1 ? n + " × " : ""}${x.name}</strong><small>${x.size}</small></a>`; }).join("")}</div>`
                : `<div class="opts">${optHTML}</div>`}
        </div>

        <div class="pdx__label">Quantity</div>
        <div class="buybar" id="buyBar">
          <div class="qty buybar__qty"><button id="qMinus" aria-label="Less">−</button><span id="qVal">1</span><button id="qPlus" aria-label="More">+</button></div>
          <button class="btn btn--primary buybar__btn" id="pdAdd">${I.bag} Add to Bag · <span id="pdTotal">${peso(p.price)}</span></button>
        </div>
        <div class="pdx__trust"><span>COD available</span><span>Nationwide shipping</span><span>GCash &amp; bank transfer</span></div>

        <div class="tabs tabs--quiet">
          ${!isB ? `<details><summary>How to use</summary><div>${p.how}</div></details>` : `<details><summary>About this set</summary><div>${p.desc}</div></details>`}
          <details><summary>Shipping &amp; payment</summary><div>We ship nationwide. Pay by Cash on Delivery, GCash or bank transfer. After you order, we'll message you to confirm your total and shipping fee.</div></details>
          ${p.note ? `<details><summary>Reminder</summary><div>${p.note}</div></details>` : ""}
        </div>
      </div>`;

    let sel = p, q = 1;
    const track = $("#pdTrack"), dots = $$(".pdx__dots i"), thumbs = $$(".pdx__thumbs button");
    const go = i => track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
    const mark = i => { dots.forEach((d, k) => d.classList.toggle("on", k === i)); thumbs.forEach((t, k) => t.classList.toggle("is-active", k === i)); };
    track.addEventListener("scroll", () => mark(Math.round(track.scrollLeft / track.clientWidth)), { passive: true });
    thumbs.forEach(b => b.onclick = () => go(+b.dataset.i));
    dots.forEach((d, i) => d.onclick = () => go(i));
    const upd = () => {
      $("#qVal").textContent = q; $("#pdTotal").textContent = peso(sel.price * q);
      $("#pdPrice").textContent = peso(sel.price); $("#pdSrp").textContent = sel.srp > sel.price ? peso(sel.srp) : "";
      $("#pdSave").textContent = sel.srp > sel.price ? "Save " + peso(sel.srp - sel.price) : "";
    };
    $("#qMinus").onclick = () => { q = Math.max(1, q - 1); upd(); };
    $("#qPlus").onclick = () => { q++; upd(); };
    $$(".opts input").forEach(r => r.onchange = () => {
      sel = LUMI.find(r.value); upd();
      const i = imgs.indexOf(sel.img);
      if (i >= 0) go(i); else { track.firstElementChild.src = sel.img; go(0); }
    });
    $("#pdAdd").onclick = () => LumiBag.add(sel.id, q);

    const rel = isB ? LUMI.bundles.filter(b => b.id !== p.id).slice(0, 4)
      : [...LUMI.products.filter(x => x.id !== p.id), ...LUMI.bundles].slice(0, 4);
    $("#relTitle").textContent = isB ? "More ways to save" : "Complete your routine";
    $("#relGrid").innerHTML = rel.map(card).join("");
  }

  /* ---------- Bundles table ---------- */
  const bt = $("#bundleRows");
  if (bt) {
    bt.innerHTML = LUMI.bundles.map(b => `<tr class="${b.id === "ultimate-glow-slim" ? "is-best" : ""}">
      <td data-l="Set"><a class="nm" href="product.html#id=${b.id}">${esc(b.name)}</a></td>
      <td data-l="What's inside">${b.contains.map(([id, n]) => (n > 1 ? n + "× " : "") + esc(nameOf(id))).join(", ")}</td>
      <td data-l="Best for">${esc(b.best || b.tags || "—")}</td><td data-l="Price" class="pr">${peso(b.price)}</td><td data-l="You save" class="sv">${b.srp > b.price ? peso(b.srp - b.price) : "—"}</td>
      <td><button class="btn btn--dark btn--sm" data-add="${b.id}">Add</button></td></tr>`).join("");
  }

  /* ---------- Order page ---------- */
  const form = $("#orderForm");
  if (form) {
    const box = $("#orderBox"), status = $("#orderStatus"), btn = $("#orderBtn"), sms = $("#smsLink"), qa = $("#quickAdd");
    const summary = ls => ls.map(x => `${x.q} x ${x.p.name} @ ${peso(x.p.price)} = ${peso(x.p.price * x.q)}`).join("\n") + `\nTOTAL: ${peso(LumiBag.totals(ls).sub)} (+ shipping fee)`;
    const KEY = "lumisqin-order-form";

    // restore typed details (if the customer leaves and comes back)
    try { const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      Object.entries(saved).forEach(([k, v]) => { const el = form.elements[k]; if (!el) return;
        if (el instanceof RadioNodeList) { [...el].forEach(r => r.checked = r.value === v); } else if (el.type !== "checkbox") el.value = v; });
    } catch (e) {}
    form.addEventListener("input", () => {
      const d = {}; new FormData(form).forEach((v, k) => { if (k !== "agree") d[k] = v; });
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
    });

    function render() {
      const ls = LumiBag.lines(), t = LumiBag.totals(ls);
      if (!ls.length) {
        box.innerHTML = `<div class="empty" style="padding:18px 0 8px"><div class="ico">${I.bag}</div><p>Your bag is empty — add products below or from the <a href="shop.html" style="color:var(--pink);font-weight:700">Shop</a>.</p></div>`;
        sms.href = "sms:" + C.phoneRaw;
      } else {
        box.innerHTML = ls.map(window.LUMI_lineHTML).join("") + `<div class="summary">
          <div><span>Subtotal (${t.n} item${t.n > 1 ? "s" : ""})</span><span>${peso(t.sub)}</span></div>
          ${t.srp > t.sub ? `<div style="color:var(--green);font-weight:700"><span>You save</span><span>${peso(t.srp - t.sub)}</span></div>` : ""}
          <div><span>Shipping fee</span><span style="color:var(--muted)">We'll confirm</span></div>
          <div class="total"><span>Total</span><strong>${peso(t.sub)}</strong></div></div>`;
        sms.href = "sms:" + C.phoneRaw + "?body=" + encodeURIComponent(`Hi LUMISQIN! I'd like to order:\n${summary(ls)}\nName: \nAddress: `);
      }
      // quick add: suggest items not yet in the bag
      const have = LumiBag.get();
      const sug = [...["complete-glow", "ultimate-glow-slim"].filter(vis), ...LUMI.products.map(x => x.id)].filter((id, i, a) => vis(id) && !have[id] && a.indexOf(id) === i).slice(0, 3);
      qa.innerHTML = sug.length ? `<p class="quickadd__t">${ls.length ? "Add more & save" : "Popular picks"}</p>` + sug.map(id => { const p = vis(id);
        return `<div class="qa"><img src="${p.img}" alt=""><div><strong>${p.short}</strong><span>${peso(p.price)}${p.srp > p.price ? ` <s>${peso(p.srp)}</s>` : ""}</span></div><button type="button" class="wl__add" data-add="${p.id}" aria-label="Add ${p.name}">${I.plus}</button></div>`; }).join("") : "";
    }
    document.addEventListener("bag:change", render); render();

    const show = (m, ok) => { status.className = "status " + (ok ? "ok" : "err"); status.innerHTML = m; status.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
    const mark = (el, bad) => { el.closest(".field")?.classList.toggle("is-bad", bad); };
    $$("input,textarea", form).forEach(el => el.addEventListener("input", () => mark(el, false)));

    const G = LUMI.gcash || {};
    const gcashHTML = (withSteps, ref, total) => `
      <div class="gpay__card">
        <div class="gpay__brand"><span class="gpay__logo">G</span>GCash</div>
        <img class="gpay__qr" src="${esc(G.qr)}" alt="LUMISQIN GCash QR code" width="292" height="401">
        <div class="gpay__info">
          <div><span>Account name</span><b>${esc(G.name || "")}</b></div>
          <div><span>GCash number</span><b>${esc(G.number || "")}</b></div>
          ${total ? `<div><span>Items total</span><b>${total} <small>+ shipping fee</small></b></div>` : ""}
        </div>
      </div>
      <div class="gpay__btns">
        <a class="btn btn--ghost btn--sm" href="${esc(G.qr)}" download="LUMISQIN-GCash-QR.png">Save QR</a>
        <button type="button" class="btn btn--ghost btn--sm" data-copy="${esc((G.number || "").replace(/\D/g, ""))}">Copy number</button>
      </div>
      ${withSteps ? `<ol class="gpay__steps">
        <li>Wait for our text or message confirming your <b>total + shipping fee</b>.</li>
        <li>Open GCash, tap <b>QR</b> and scan this code (or upload the saved QR), or send to the number above.</li>
        <li>Send the payment screenshot to our <a href="${esc(C.messenger)}" target="_blank" rel="noopener">Facebook page</a> with your reference${ref ? ` <b>${esc(ref)}</b>` : ""}.</li>
      </ol>` : ""}`;
    $$("[data-gcash]").forEach(el => el.innerHTML = gcashHTML(false));
    document.addEventListener("click", async e => {
      const b = e.target.closest("[data-copy]"); if (!b) return;
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied ✓"; setTimeout(() => b.textContent = "Copy number", 1800); } catch (err) {}
    });

    const ref = () => { const d = new Date(); const p = n => String(n).padStart(2, "0");
      return `LMQ-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`; };

    form.addEventListener("submit", async e => {
      e.preventDefault();
      const ls = LumiBag.lines();
      if (!ls.length) return show(`Your bag is empty. Add a product from <b>Popular picks</b> or the <a href="shop.html">Shop</a> first.`, false);
      const fd = new FormData(form), v = k => (fd.get(k) || "").toString().trim();
      const req = ["name", "phone", "street", "barangay", "city", "province"];
      let firstBad = null;
      req.forEach(k => { const el = form.elements[k], bad = !v(k); mark(el, bad); if (bad && !firstBad) firstBad = el; });
      const phoneOk = /^(\+?63|0)9\d{9}$/.test(v("phone").replace(/[\s-]/g, ""));
      if (v("phone") && !phoneOk) { mark(form.elements.phone, true); firstBad = firstBad || form.elements.phone; }
      if (firstBad) { firstBad.focus(); return show(!phoneOk && v("phone") ? "Please enter a valid PH mobile number (e.g. 0917 123 4567)." : "Please fill in all required fields marked *.", false); }
      if (!form.elements.agree.checked) return show("Please tick the confirmation box before sending your order.", false);

      btn.disabled = true; btn.textContent = "Sending your order…";
      const t = LumiBag.totals(ls), r = ref();
      const address = [v("street"), "Brgy. " + v("barangay"), v("city"), v("province"), v("zip")].filter(Boolean).join(", ");
      const payload = { _subject: `New LUMISQIN order ${r} — ${v("name")} (${peso(t.sub)})`, _template: "table", _captcha: "false",
        "Order Ref": r, Name: v("name"), Mobile: v("phone"), "Contact via": v("contact"), Facebook: v("facebook") || "—", Email: v("email") || "—",
        Address: address, Landmark: v("landmark") || "—", Payment: v("payment"), Notes: v("notes") || "—", Order: summary(ls) };
      if (v("email")) payload._replyto = v("email");
      try {
        const dbSave = LUMI.saveOrder({ ref: r, name: v("name"), phone: v("phone"), contact: v("contact"), facebook: v("facebook") || null,
          email: v("email") || null, address, landmark: v("landmark") || null, payment: v("payment"), notes: v("notes") || null,
          items: ls.map(x => ({ id: x.p.id, qty: x.q })) });
        const withTimeout = (p, ms) => Promise.race([p, new Promise(res => setTimeout(() => res(false), ms))]);
        const viaFormSubmit = () => withTimeout(fetch("https://formsubmit.co/ajax/" + C.email, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) })
          .then(async res => { const j = await res.json().catch(() => ({})); return res.ok && String(j.success) !== "false"; }).catch(() => false), 12000);
        const viaWeb3 = () => withTimeout(fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(Object.assign({ access_key: LUMI.web3key, subject: payload._subject, from_name: "LUMISQIN Website" }, payload, { _subject: undefined, _template: undefined, _captcha: undefined, _replyto: undefined }, v("email") ? { replyto: v("email") } : {})) })
          .then(async res => { const j = await res.json().catch(() => ({})); return res.ok && j.success === true; }).catch(() => false), 12000);
        const mail = LUMI.web3key ? viaWeb3().then(ok => ok || viaFormSubmit()) : viaFormSubmit();
        const [savedDb, sentMail] = await Promise.all([dbSave, mail]);
        if (!savedDb && !sentMail) throw 0;
        status.className = "status";
        $("#doneRef").textContent = r;
        $("#doneText").innerHTML = `Thank you, <b>${esc(v("name").split(" ")[0])}</b>! We'll contact you via <b>${esc(v("contact"))}</b> at <b>${esc(v("phone"))}</b> to confirm your total and delivery. Please keep your order reference.`;
        const gBox = $("#doneGcash");
        if (gBox) { const isG = v("payment") === "GCash"; gBox.hidden = !isG; gBox.innerHTML = isG ? `<h4>Pay via GCash</h4>` + gcashHTML(true, r, peso(t.sub)) : ""; }
        $("#orderDone").classList.add("open"); $("#toast") && $("#toast").classList.remove("show");
        LumiBag.clear(); form.reset(); try { localStorage.removeItem(KEY); } catch (e) {}
      } catch (err) {
        show(`We couldn't send your order online right now. Please <a href="${sms.href}">text it to us</a>, <a href="https://m.me/61596970002006" target="_blank" rel="noopener">message us on Facebook</a> or call <a href="tel:${C.phoneIntl}">${C.phone}</a> — your bag and details are still saved.`, false);
      } finally { btn.disabled = false; btn.textContent = "Send My Order"; }
    });
    document.addEventListener("click", e => { if (e.target.closest("[data-close-done]")) $("#orderDone").classList.remove("open"); });
  }

  /* ---------- Newsletter ---------- */
  $$("[data-newsletter]").forEach(f => f.addEventListener("submit", async e => {
    e.preventDefault();
    const msg = $("[data-news-msg]", f), email = f.email.value.trim();
    msg.textContent = "Subscribing…";
    try {
      const r = await fetch("https://formsubmit.co/ajax/" + C.email, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _subject: "New LUMISQIN subscriber", _captcha: "false", Email: email }) });
      if (!r.ok) throw 0;
      msg.textContent = "You're on the list. Thank you!"; f.reset();
    } catch (err) { msg.textContent = "Couldn't subscribe right now — please try again later."; }
  }));

  // hide homepage/feature blocks that point to a product that was deleted or hidden
  $$('a.concern[href*="product.html#id="]').forEach(a => { if (!vis(new URLSearchParams(new URL(a.href).hash.slice(1)).get("id"))) a.remove(); });
  $$('[data-add]').forEach(b => { if (!vis(b.dataset.add) && !b.closest("#quickAdd")) { const sec = b.closest("#ritual,#offer"); if (sec) sec.remove(); else b.remove(); } });
  /* ---------- Reviews ---------- */
  const starsTxt = n => "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
  const rvDate = d => new Date(d).toLocaleDateString("en-US", { timeZone: "Asia/Manila", month: "short", year: "numeric" });
  const rvCard = r => {
    const p = r.product_id && LUMI.find(r.product_id);
    return `<article class="rv-card reveal${r.featured ? " is-featured" : ""}">
      <div class="rv-card__stars" aria-label="${r.rating} out of 5 stars">${starsTxt(r.rating)}</div>
      <p class="rv-card__msg">“${esc(r.message)}”</p>
      <footer class="rv-card__foot"><span class="rv-card__av">${esc((r.name || "?").trim().charAt(0).toUpperCase())}</span>
        <span><strong>${esc(r.name)}</strong><small>${esc(rvDate(r.created_at))}</small></span>
        ${p ? `<a class="rv-card__prod" href="product.html#id=${p.id}">${esc(p.short || p.name)}</a>` : ""}</footer>
    </article>`;
  };
  const homeRv = $("#homeReviews"), rvGrid = $("#rvGrid");
  if (homeRv || rvGrid) LUMI.getReviews().then(list => {
    if (homeRv && list.length) {
      homeRv.innerHTML = list.slice(0, 3).map(rvCard).join("");
      $("#reviews").hidden = false; if (window.LUMI_reveal) LUMI_reveal();
    }
    if (!rvGrid) return;
    const sum = $("#rvSummary"), filt = $("#rvFilters");
    if (!list.length) { $("#rvEmpty").hidden = false; if (window.LUMI_reveal) LUMI_reveal(); return; }
    const avg = list.reduce((a, r) => a + r.rating, 0) / list.length;
    const bars = [5, 4, 3, 2, 1].map(n => { const c = list.filter(r => r.rating === n).length;
      return `<div class="rv-bar"><span>${n}★</span><i><b style="width:${(c / list.length * 100).toFixed(0)}%"></b></i><em>${c}</em></div>`; }).join("");
    sum.innerHTML = `<div class="rv-avg"><strong>${avg.toFixed(1)}</strong><div class="rv-card__stars">${starsTxt(Math.round(avg))}</div><span>Based on ${list.length} review${list.length > 1 ? "s" : ""}</span></div><div class="rv-bars">${bars}</div><a href="#write" class="btn btn--primary">Write a review</a>`;
    sum.hidden = false;
    const prods = [...new Set(list.map(r => r.product_id).filter(id => id && LUMI.find(id)))];
    if (prods.length > 1) {
      filt.innerHTML = `<button class="chipf is-active" data-f="">All</button>` + prods.map(id => `<button class="chipf" data-f="${id}">${esc(LUMI.find(id).short || LUMI.find(id).name)}</button>`).join("");
      filt.hidden = false;
      filt.onclick = e => { const b = e.target.closest("[data-f]"); if (!b) return;
        $$(".chipf", filt).forEach(x => x.classList.toggle("is-active", x === b));
        rvGrid.innerHTML = list.filter(r => !b.dataset.f || r.product_id === b.dataset.f).map(rvCard).join(""); if (window.LUMI_reveal) LUMI_reveal(); };
    }
    rvGrid.innerHTML = list.map(rvCard).join(""); if (window.LUMI_reveal) LUMI_reveal();
  });
  const rf = $("#reviewForm");
  if (rf) {
    const sel = rf.product; LUMI.all.forEach(p => sel.insertAdjacentHTML("beforeend", `<option value="${p.id}">${esc(p.name)}</option>`));
    const pre = qs.get("product"); if (pre && LUMI.find(pre)) sel.value = pre;
    const stars = $$("#starsIn button");
    const setStars = v => { rf.rating.value = v; stars.forEach(b => b.classList.toggle("is-on", +b.dataset.v <= v)); };
    stars.forEach(b => { b.onclick = () => setStars(+b.dataset.v); }); setStars(5);
    rf.message.addEventListener("input", () => $("#rvCount").textContent = rf.message.value.length);
    rf.addEventListener("submit", async e => {
      e.preventDefault();
      const out = $("#rvMsgOut"), btn = $("button[type=submit]", rf);
      $$(".field", rf).forEach(f => f.classList.remove("is-bad"));
      if (rf.website.value) return;
      const name = rf.name.value.trim(), message = rf.message.value.trim();
      if (!name) { rf.name.closest(".field").classList.add("is-bad"); rf.name.focus(); out.textContent = "Please add your first name."; return; }
      if (message.length < 10) { rf.message.closest(".field").classList.add("is-bad"); rf.message.focus(); out.textContent = "Please write at least a short sentence (10 characters)."; return; }
      btn.disabled = true; btn.textContent = "Sending…"; out.textContent = "";
      const ok = await LUMI.saveReview({ name, product_id: sel.value || null, rating: +rf.rating.value, message });
      btn.disabled = false; btn.textContent = "Submit review";
      if (!ok) { out.textContent = "Sorry, we couldn't send your review. Please try again or message us on Facebook."; return; }
      rf.reset(); setStars(5); $("#rvCount").textContent = "0";
      out.innerHTML = "<strong>Thank you! 💗</strong> Your review was sent. It will appear here once we've checked it.";
    });
  }

  /* ---------- Keep fixed sections in sync with the admin panel ---------- */
  const shown = LUMI.all;
  $$("[data-price-of]").forEach(el => {
    const p = vis(el.dataset.priceOf); if (!p) return;
    const save = p.srp > p.price ? p.srp - p.price : 0;
    el.innerHTML = `<strong>${peso(p.price)}</strong>` + (save ? `<s>${peso(p.srp)}</s>` : "") + (save && el.hasAttribute("data-save") ? `<em>Save ${peso(save)}</em>` : "");
  });
  $$("[data-img-of]").forEach(el => { const p = vis(el.dataset.imgOf); if (p && p.img) el.src = p.img; });
  $$("[data-name-of]").forEach(el => { const p = vis(el.dataset.nameOf); if (p) el.textContent = p.name; });
  $$("[data-contains-of]").forEach(el => {
    const p = vis(el.dataset.containsOf); if (!p || !(p.contains || []).length) return;
    el.innerHTML = p.contains.filter(([id]) => LUMI.find(id)).map(([id, n]) => `<li>${n > 1 ? n + " × " : ""}${esc(LUMI.find(id).name)}</li>`).join("");
  });
  const prices = shown.map(p => p.price).filter(n => n > 0);
  if (prices.length) $$("[data-min-price]").forEach(el => el.textContent = peso(Math.min(...prices)));
  const saves = shown.filter(p => p.cat === "bundle").map(p => (p.srp || 0) - p.price).filter(n => n > 0);
  if (saves.length) $$("[data-max-save]").forEach(el => el.textContent = peso(Math.max(...saves)));
  $$("[data-count]").forEach(el => { el.textContent = shown.filter(p => (el.dataset.count === "bundles") === (p.cat === "bundle")).length; });
  const endD = new Date(LUMI.promoEnds);
  if (!isNaN(endD)) $$("[data-promo-date]").forEach(el => {
    el.textContent = endD.toLocaleDateString("en-US", { timeZone: "Asia/Manila", month: el.dataset.promoDate === "long" ? "long" : "short", day: "numeric", year: "numeric" });
  });

  if (LUMI.applyContacts) LUMI.applyContacts();
  if (window.LUMI_reveal) LUMI_reveal();
});
