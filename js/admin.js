/* =====================================================================
   LUMISQIN — Admin panel (orders, products & prices, promo settings)
   ===================================================================== */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const peso = n => "₱" + Number(n || 0).toLocaleString("en-PH");
  const DB = window.LUMI_DB || {};
  const STATUSES = [
    ["new", "New"], ["confirmed", "Confirmed"], ["shipped", "Shipped"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]
  ];
  const label = s => (STATUSES.find(x => x[0] === s) || [s, s])[1];
  const imgOf = id => (LUMI.find(id) || {}).img || "assets/favicon.png";

  if (!DB.key || /PASTE_/.test(DB.key) || !window.supabase) { $("#setup").hidden = false; return; }
  const sb = window.supabase.createClient(DB.url, DB.key);

  let toastT;
  function toast(msg, bad) {
    const t = $("#toast"); t.textContent = msg; t.className = "toast show" + (bad ? " bad" : "");
    clearTimeout(toastT); toastT = setTimeout(() => t.className = "toast", 2800);
  }

  /* ---------------- Auth ---------------- */
  async function boot() {
    const { data } = await sb.auth.getSession();
    if (!data.session) return showLogin();
    const { data: me, error } = await sb.from("admins").select("email").limit(1);
    if (error || !me || !me.length) {
      await sb.auth.signOut();
      return showLogin("This account isn't an admin. Ask the owner to add your email.");
    }
    $("#who").textContent = data.session.user.email;
    $("#login").hidden = true; $("#app").hidden = false;
    loadOrders(); loadProducts(); loadReviews(); loadPromo(); loadContacts(); loadGcash();
  }
  function showLogin(msg) { $("#app").hidden = true; $("#login").hidden = false; $("#loginMsg").textContent = msg || ""; }

  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target, btn = $("button", f);
    btn.disabled = true; btn.textContent = "Signing in…"; $("#loginMsg").textContent = "";
    const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
    btn.disabled = false; btn.textContent = "Sign in";
    if (error) return $("#loginMsg").textContent = "Wrong email or password.";
    f.password.value = ""; boot();
  });
  $("#logout").onclick = async () => { await sb.auth.signOut(); showLogin(); };

  /* ---------------- Change password ---------------- */
  $("#changePw").onclick = () => {
    $("#drawerBody").innerHTML = `
      <div class="dh"><div><small>Account</small><h3>Change password</h3></div><button class="x" data-close aria-label="Close">×</button></div>
      <form id="pwForm" class="pform" novalidate>
        <p class="hint" style="margin:0 0 14px">Use at least 8 characters. Mixing letters, numbers and a symbol makes it stronger.</p>
        <div class="dsec">
          <label>Current password<input name="current" type="password" autocomplete="current-password" required></label>
          <label>New password<input name="pw" type="password" autocomplete="new-password" minlength="8" required></label>
          <label>Type the new password again<input name="pw2" type="password" autocomplete="new-password" minlength="8" required></label>
          <label class="check"><input type="checkbox" id="pwShow"> Show passwords</label>
        </div>
        <div class="pform__foot"><span class="grow"></span><button type="button" class="btn btn--ghost btn--sm" data-close>Cancel</button><button class="btn btn--pink btn--sm" type="submit">Save new password</button></div>
        <p class="msg" id="pwMsg" role="status"></p>
      </form>`;
    $("#drawer").hidden = false;
    const f = $("#pwForm"), msg = $("#pwMsg");
    $("#pwShow").onchange = e => $$("input[type=password], input[data-pw]", f).forEach(i => { i.dataset.pw = 1; i.type = e.target.checked ? "text" : "password"; });
    f.onsubmit = async e => {
      e.preventDefault(); msg.textContent = "";
      const cur = f.current.value, pw = f.pw.value, pw2 = f.pw2.value;
      if (!cur) return msg.textContent = "Please enter your current password.";
      if (pw.length < 8) return msg.textContent = "The new password needs at least 8 characters.";
      if (pw !== pw2) return msg.textContent = "The new passwords don't match.";
      if (pw === cur) return msg.textContent = "The new password is the same as the current one.";
      const btn = $("button[type=submit]", f); btn.disabled = true; btn.textContent = "Saving…";
      const { data: s } = await sb.auth.getSession();
      const email = s && s.session && s.session.user.email;
      const { error: e1 } = await sb.auth.signInWithPassword({ email, password: cur });
      if (e1) { btn.disabled = false; btn.textContent = "Save new password"; return msg.textContent = "Your current password is wrong."; }
      const { error } = await sb.auth.updateUser({ password: pw });
      btn.disabled = false; btn.textContent = "Save new password";
      if (error) return msg.textContent = "Couldn't change the password. " + error.message;
      $("#drawer").hidden = true; toast("Password changed. Use the new one next time you sign in.");
    };
  };

  /* ---------------- Tabs ---------------- */
  $$(".side__nav button").forEach(b => b.onclick = () => {
    $$(".side__nav button").forEach(x => x.classList.toggle("is-active", x === b));
    $$(".tab").forEach(t => t.hidden = t.id !== "tab-" + b.dataset.tab);
  });

  /* ---------------- Orders ---------------- */
  let orders = [], filter = "new", query = "";
  async function loadOrders() {
    const { data, error } = await sb.from("orders").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) return toast("Couldn't load orders. Check your connection.", true);
    orders = data || []; renderOrders();
  }
  $("#refresh").onclick = () => { loadOrders(); toast("Orders refreshed"); };
  setInterval(() => { if (!$("#app").hidden && document.visibilityState === "visible") loadOrders(); }, 60000);
  $("#orderSearch").addEventListener("input", e => { query = e.target.value.trim().toLowerCase(); renderOrders(); });

  function renderOrders() {
    const count = s => orders.filter(o => o.status === s).length;
    const active = orders.filter(o => o.status !== "cancelled");
    const nNew = count("new");
    $("#newCount").hidden = !nNew; $("#newCount").textContent = nNew;
    const today = new Date().toDateString();
    $("#stats").innerHTML = [
      ["New orders", nNew, "pink"],
      ["To ship", count("confirmed"), ""],
      ["Today", orders.filter(o => new Date(o.created_at).toDateString() === today).length, ""],
      ["Sales (not cancelled)", peso(active.reduce((a, o) => a + o.subtotal, 0)), "green"]
    ].map(([l, v, c]) => `<div class="stat ${c}"><span>${l}</span><strong>${v}</strong></div>`).join("");

    $("#statusChips").innerHTML = [["all", "All", orders.length], ...STATUSES.map(([k, l]) => [k, l, count(k)])]
      .map(([k, l, n]) => `<button class="chip ${filter === k ? "is-active" : ""}" data-f="${k}">${l} <i>${n}</i></button>`).join("");
    $$("#statusChips .chip").forEach(c => c.onclick = () => { filter = c.dataset.f; renderOrders(); });

    const list = orders.filter(o => (filter === "all" || o.status === filter) &&
      (!query || [o.name, o.phone, o.ref, o.facebook].join(" ").toLowerCase().includes(query)));
    $("#ordersEmpty").hidden = !!list.length;
    $("#orderRows").innerHTML = list.map(o => {
      const d = new Date(o.created_at);
      const items = (o.items || []).map(i => `${i.qty}× ${esc(i.name)}`).join(", ");
      return `<tr data-id="${o.id}">
        <td><b>${esc(o.ref)}</b><small>${d.toLocaleDateString("en-PH", { month: "short", day: "numeric" })} · ${d.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })}</small></td>
        <td><b>${esc(o.name)}</b><small>${esc(o.phone)}</small></td>
        <td class="items">${items}</td>
        <td><b>${peso(o.subtotal)}</b></td>
        <td>${esc(o.payment)}</td>
        <td><span class="st st--${o.status}">${label(o.status)}</span></td>
      </tr>`;
    }).join("");
    $$("#orderRows tr").forEach(r => r.onclick = () => openOrder(r.dataset.id));
  }

  function openOrder(id) {
    const o = orders.find(x => x.id === id); if (!o) return;
    const d = new Date(o.created_at);
    const phone = String(o.phone).replace(/[^\d+]/g, "");
    const summary = `Hi ${o.name.split(" ")[0]}! This is LUMISQIN confirming your order ${o.ref}:\n` +
      (o.items || []).map(i => `• ${i.qty}× ${i.name} — ${peso(i.price * i.qty)}`).join("\n") +
      `\nSubtotal: ${peso(o.subtotal)} + shipping fee\nPayment: ${o.payment}\nDeliver to: ${o.address}`;
    $("#drawerBody").innerHTML = `
      <div class="dh"><div><small>Order</small><h3>${esc(o.ref)}</h3><span>${d.toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })}</span></div>
        <button class="x" data-close aria-label="Close">×</button></div>
      <div class="dsec"><h4>Status</h4>
        <div class="stbtns">${STATUSES.map(([k, l]) => `<button class="st st--${k} ${o.status === k ? "is-on" : ""}" data-st="${k}">${l}</button>`).join("")}</div></div>
      <div class="dsec"><h4>Items</h4>
        ${(o.items || []).map(i => `<div class="li"><img src="${imgOf(i.id)}" alt=""><span>${i.qty}× ${esc(i.name)}</span><b>${peso(i.price * i.qty)}</b></div>`).join("")}
        <div class="li total"><span>Subtotal</span><b>${peso(o.subtotal)}</b></div>
        <p class="hint">Shipping fee not included — add it when you confirm with the customer.</p></div>
      <div class="dsec"><h4>Customer</h4>
        <dl>
          <dt>Name</dt><dd>${esc(o.name)}</dd>
          <dt>Mobile</dt><dd>${esc(o.phone)}</dd>
          <dt>Contact via</dt><dd>${esc(o.contact)}</dd>
          ${o.facebook ? `<dt>Facebook</dt><dd>${esc(o.facebook)}</dd>` : ""}
          ${o.email ? `<dt>Email</dt><dd>${esc(o.email)}</dd>` : ""}
          <dt>Address</dt><dd>${esc(o.address)}</dd>
          ${o.landmark ? `<dt>Landmark</dt><dd>${esc(o.landmark)}</dd>` : ""}
          <dt>Payment</dt><dd>${esc(o.payment)}</dd>
          ${o.notes ? `<dt>Notes</dt><dd>${esc(o.notes)}</dd>` : ""}
        </dl>
        <div class="actions">
          <a class="btn btn--pink btn--sm" href="sms:${esc(phone)}?body=${encodeURIComponent(summary)}">Text customer</a>
          <a class="btn btn--ghost btn--sm" href="tel:${esc(phone)}">Call</a>
          <button class="btn btn--ghost btn--sm" id="copySum">Copy confirmation</button>
        </div></div>
      <div class="dsec"><h4>Private note</h4>
        <textarea id="adminNote" maxlength="1000" placeholder="e.g. Paid via GCash, tracking no. …">${esc(o.admin_note || "")}</textarea>
        <button class="btn btn--ghost btn--sm" id="saveNote">Save note</button></div>`;
    $("#drawer").hidden = false;
    $$("[data-st]").forEach(b => b.onclick = () => update(o, { status: b.dataset.st }, "Status updated to " + label(b.dataset.st)));
    $("#saveNote").onclick = () => update(o, { admin_note: $("#adminNote").value.trim() || null }, "Note saved");
    $("#copySum").onclick = () => navigator.clipboard.writeText(summary).then(() => toast("Confirmation message copied — paste it in Messenger"));
  }
  async function update(o, patch, msg) {
    const { error } = await sb.from("orders").update(patch).eq("id", o.id);
    if (error) return toast("Couldn't save. Please try again.", true);
    Object.assign(o, patch); renderOrders(); openOrder(o.id); toast(msg);
  }
  document.addEventListener("click", e => { if (e.target.closest("[data-close]")) $("#drawer").hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") $("#drawer").hidden = true; });

  /* ---------------- Products ---------------- */
  let plist = [];
  const STORE = DB.url + "/storage/v1/object/public/product-images/";
  const catName = c => c === "bundle" ? "Bundle" : c === "wellness" ? "Wellness" : "Skincare";
  const imgSrc = p => p.img || imgOf(p.id);
  async function loadProducts() {
    const { data, error } = await sb.from("products").select("*").order("sort");
    if (error) return toast("Couldn't load products.", true);
    plist = data || []; renderProducts();
  }
  function renderProducts() {
    const groups = [["skincare", "Skincare"], ["wellness", "Wellness"], ["bundle", "Bundles & Sets"]];
    $("#productGrid").innerHTML = groups.map(([c, l]) => {
      const items = plist.filter(p => p.cat === c);
      return `<div class="pgroup"><h3>${l} <span>${items.length}</span></h3><div class="plist">${items.map(p => `
        <div class="prow ${p.visible ? "" : "is-off"}" data-id="${esc(p.id)}">
          <img src="${esc(imgSrc(p))}" alt="">
          <div class="prow__info"><strong>${esc(p.name)}</strong><span>${peso(p.price)}${p.srp > p.price ? ` <s>${peso(p.srp)}</s>` : ""}${p.size ? " · " + esc(p.size) : ""}</span></div>
          <label class="switch" title="Show on website"><input type="checkbox" data-vis ${p.visible ? "checked" : ""}><i></i><em>${p.visible ? "Shown" : "Hidden"}</em></label>
          <button class="btn btn--ghost btn--sm" data-edit>Edit</button>
        </div>`).join("") || `<p class="empty">No ${l.toLowerCase()} yet.</p>`}</div></div>`;
    }).join("");
    $$(".prow").forEach(r => {
      const p = plist.find(x => x.id === r.dataset.id);
      $("[data-edit]", r).onclick = () => openEditor(p);
      $("[data-vis]", r).onchange = async e => {
        const { error } = await sb.from("products").update({ visible: e.target.checked }).eq("id", p.id);
        if (error) { e.target.checked = !e.target.checked; return toast("Couldn't update.", true); }
        p.visible = e.target.checked; renderProducts(); toast(p.name + (p.visible ? " is now shown" : " is now hidden"));
      };
    });
  }
  $("#addProduct").onclick = () => openEditor(null);

  /* resize photos in the browser so the website stays fast */
  function shrink(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1400, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); c.toBlob(b => b ? res(b) : rej(), "image/jpeg", 0.88);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(); };
      img.src = url;
    });
  }
  async function upload(file, id) {
    const blob = await shrink(file);
    const path = `${id}-${Date.now()}.jpg`;
    const { error } = await sb.storage.from("product-images").upload(path, blob, { contentType: "image/jpeg", upsert: false });
    if (error) throw error;
    return STORE + path;
  }
  const storagePath = u => typeof u === "string" && u.startsWith(STORE) ? u.slice(STORE.length) : null;
  const slug = t => t.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 50);

  function openEditor(p) {
    const isNew = !p;
    const d = p ? JSON.parse(JSON.stringify(p)) : { id: "", cat: "skincare", name: "", description: "", tags: "", badge: "", price: 0, srp: 0, visible: true, size: "", short: "", how: "", specs: [], contains: [], img: "", gallery: [] };
    const specs = [0, 1, 2, 3].map(i => { const s = (d.specs || [])[i]; return Array.isArray(s) ? { value: s[0], label: s[1] } : (s || { value: "", label: "" }); });
    const singles = plist.filter(x => x.cat !== "bundle" && x.id !== d.id);
    const qtyOf = id => ((d.contains || []).find(c => c.id === id) || {}).qty || 0;
    let newPhoto = null;
    $("#drawerBody").innerHTML = `
      <div class="dh"><div><small>${isNew ? "New product" : "Edit product"}</small><h3>${isNew ? "Add a product" : esc(d.name)}</h3></div>
        <button class="x" data-close aria-label="Close">×</button></div>
      <form id="pForm" class="pform" novalidate>
        <div class="dsec photo">
          <div class="photo__img"><img id="pPhoto" src="${esc(d.img || imgOf(d.id) || "")}" alt="" ${d.img || !isNew ? "" : "hidden"}><span id="pPhotoEmpty" ${d.img || !isNew ? "hidden" : ""}>No photo yet</span></div>
          <div><label class="btn btn--ghost btn--sm upl">${isNew ? "Upload photo" : "Replace photo"}<input type="file" id="pFile" accept="image/jpeg,image/png,image/webp" hidden></label>
          <p class="hint">Square photos look best (e.g. 1080 × 1080). JPG, PNG or WEBP, up to 5 MB.</p></div>
        </div>
        <div class="dsec grid2">
          <label class="full">Product name<input name="name" value="${esc(d.name)}" maxlength="120" required></label>
          <label>Category<select name="cat" ${isNew ? "" : "disabled"}>
            <option value="skincare" ${d.cat === "skincare" ? "selected" : ""}>Skincare</option>
            <option value="wellness" ${d.cat === "wellness" ? "selected" : ""}>Wellness</option>
            <option value="bundle" ${d.cat === "bundle" ? "selected" : ""}>Bundle / Set</option></select></label>
          <label>Size<input name="size" value="${esc(d.size || "")}" maxlength="40" placeholder="e.g. 30 mL"></label>
          <label>Price (₱)<input name="price" type="number" min="0" max="100000" value="${d.price || ""}" required></label>
          <label>SRP (₱) <small>crossed-out price</small><input name="srp" type="number" min="0" max="100000" value="${d.srp || ""}"></label>
          <label>Badge <small>optional</small><input name="badge" value="${esc(d.badge || "")}" maxlength="40" placeholder="e.g. New"></label>
          <label class="switch sw2"><input type="checkbox" name="visible" ${d.visible ? "checked" : ""}><i></i>Show on website</label>
        </div>
        <div class="dsec bundlebox" ${d.cat === "bundle" ? "" : "hidden"}>
          <h4>What's inside this set</h4>
          ${singles.map(s => `<label class="inrow"><input type="checkbox" data-in="${esc(s.id)}" ${qtyOf(s.id) ? "checked" : ""}><span>${esc(s.name)}</span>
            <input type="number" min="1" max="20" value="${qtyOf(s.id) || 1}" data-q="${esc(s.id)}" aria-label="Quantity"></label>`).join("")}
        </div>
        <div class="dsec">
          <label>Description<textarea name="description" maxlength="1000">${esc(d.description || "")}</textarea></label>
          <label>Highlights <small>separate with “ · ”, e.g. Brighten · Hydrate · Glow</small><input name="tags" value="${esc(d.tags || "")}" maxlength="200"></label>
          <label class="notbundle" ${d.cat === "bundle" ? "hidden" : ""}>How to use<textarea name="how" maxlength="1000">${esc(d.how || "")}</textarea></label>
        </div>
        <div class="dsec notbundle" ${d.cat === "bundle" ? "hidden" : ""}>
          <h4>4 info boxes <small>shown on the product page</small></h4>
          <div class="specgrid">${specs.map((s, i) => `<div><input name="sv${i}" value="${esc(s.value)}" maxlength="14" placeholder="${["30 mL", "10%", "AM + PM", "Daily"][i]}"><input name="sl${i}" value="${esc(s.label)}" maxlength="14" placeholder="${["Size", "Active", "Use", "Routine"][i]}"></div>`).join("")}</div>
        </div>
        <div class="pform__foot">
          ${isNew ? "" : `<button type="button" class="btn btn--danger btn--sm" id="pDelete">Delete</button>`}
          <span class="grow"></span>
          <button type="button" class="btn btn--ghost btn--sm" data-close>Cancel</button>
          <button type="submit" class="btn btn--pink btn--sm" id="pSave">${isNew ? "Add product" : "Save changes"}</button>
        </div>
      </form>`;
    $("#drawer").hidden = false;
    const f = $("#pForm");
    f.cat.onchange = () => { const b = f.cat.value === "bundle"; $(".bundlebox", f).hidden = !b; $$(".notbundle", f).forEach(x => x.hidden = b); };
    $("#pFile").onchange = e => {
      const file = e.target.files[0]; if (!file) return;
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return toast("Please choose a JPG, PNG or WEBP photo.", true);
      if (file.size > 10 * 1024 * 1024) return toast("That photo is too big (max 10 MB).", true);
      newPhoto = file; $("#pPhoto").src = URL.createObjectURL(file); $("#pPhoto").hidden = false; $("#pPhotoEmpty").hidden = true;
    };
    if (!isNew) $("#pDelete").onclick = () => confirmDelete(d);

    f.onsubmit = async e => {
      e.preventDefault();
      const v = k => (f[k] && f[k].value || "").trim();
      const name = v("name"), price = Math.round(+v("price")), srp = Math.round(+(v("srp") || v("price")));
      if (!name) return toast("Please enter a product name.", true);
      if (!(price > 0)) return toast("Please enter a price.", true);
      if (srp < price) return toast("SRP can't be lower than the price.", true);
      const cat = isNew ? f.cat.value : d.cat;
      const contains = cat === "bundle" ? $$("[data-in]", f).filter(c => c.checked).map(c => ({ id: c.dataset.in, qty: Math.max(1, Math.min(20, +$(`[data-q="${c.dataset.in}"]`, f).value || 1)) })) : [];
      if (cat === "bundle" && !contains.length) return toast("Tick at least one product inside this set.", true);
      if (isNew && !newPhoto) return toast("Please upload a product photo.", true);
      let id = d.id;
      if (isNew) { id = slug(name) || "product"; let n = 2, base = id; while (plist.some(x => x.id === id)) id = `${base}-${n++}`; }
      const specs = cat === "bundle" ? [] : [0, 1, 2, 3].map(i => ({ value: v("sv" + i), label: v("sl" + i) })).filter(s => s.value && s.label);
      const btn = $("#pSave"); btn.disabled = true; btn.textContent = "Saving…";
      try {
        let img = d.img, gallery = Array.isArray(d.gallery) ? d.gallery.slice() : [];
        if (newPhoto) {
          const url = await upload(newPhoto, id);
          const old = d.img;
          gallery = gallery.filter(g => g !== old); gallery.unshift(url); img = url;
          if (storagePath(old)) sb.storage.from("product-images").remove([storagePath(old)]);
        }
        const row = { name, price, srp, badge: v("badge") || null, size: v("size"), description: v("description"), tags: v("tags"),
          how: cat === "bundle" ? "" : v("how"), specs, contains, img, gallery: gallery.slice(0, 8), visible: f.visible.checked,
          short: name.length > 26 ? name.replace(/^Hypoallergenic\s+/i, "") : name, updated_at: new Date().toISOString() };
        let error;
        if (isNew) {
          const sort = Math.max(0, ...plist.map(x => x.sort || 0)) + 1;
          ({ error } = await sb.from("products").insert(Object.assign(row, { id, cat, sort })));
        } else ({ error } = await sb.from("products").update(row).eq("id", id));
        if (error) throw error;
        $("#drawer").hidden = true; toast(isNew ? name + " added" : name + " saved"); loadProducts();
      } catch (err) {
        toast("Couldn't save. " + (err && err.message ? err.message : "Please try again."), true);
      } finally { btn.disabled = false; btn.textContent = isNew ? "Add product" : "Save changes"; }
    };
  }

  function confirmDelete(p) {
    const inSets = plist.filter(b => b.cat === "bundle" && (b.contains || []).some(c => c.id === p.id)).map(b => b.name);
    $("#confirmTitle").textContent = "Delete this product?";
    $("#confirmText").innerHTML = `<b>${esc(p.name)}</b> will be removed from the website. This can't be undone.` +
      (inSets.length ? `<br><br>It's also inside: ${inSets.map(esc).join(", ")}. Those sets will no longer include it.` : "") +
      `<br><br>Tip: if you only want to hide it for now, use the “Shown / Hidden” switch instead.`;
    $("#confirm").hidden = false;
    $("#confirmYes").onclick = async () => {
      $("#confirmYes").disabled = true;
      const { error } = await sb.from("products").delete().eq("id", p.id);
      $("#confirmYes").disabled = false;
      if (error) return toast("Couldn't delete.", true);
      const files = [p.img, ...(p.gallery || [])].map(storagePath).filter(Boolean);
      if (files.length) sb.storage.from("product-images").remove([...new Set(files)]);
      $("#confirm").hidden = true; $("#drawer").hidden = true; toast(p.name + " deleted"); loadProducts();
    };
  }
  $("#confirmNo").onclick = () => $("#confirm").hidden = true;

  /* ---------------- Reviews ---------------- */
  let reviews = [], rvFilter = "pending";
  const RV = [["pending", "Waiting"], ["approved", "Shown"], ["hidden", "Hidden"]];
  const stars = n => "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
  async function loadReviews() {
    const { data, error } = await sb.from("reviews").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) { $("#rvList").innerHTML = ""; $("#rvEmpty").hidden = false; $("#rvEmpty").textContent = "Reviews aren't set up yet."; return; }
    reviews = data || []; renderReviews();
  }
  function renderReviews() {
    const count = k => reviews.filter(r => r.status === k).length;
    const nP = count("pending"); $("#rvPending").hidden = !nP; $("#rvPending").textContent = nP;
    $("#rvChips").innerHTML = [...RV.map(([k, l]) => [k, l, count(k)]), ["all", "All", reviews.length]]
      .map(([k, l, n]) => `<button class="chip ${rvFilter === k ? "is-active" : ""}" data-f="${k}">${l} <i>${n}</i></button>`).join("");
    $$("#rvChips .chip").forEach(c => c.onclick = () => { rvFilter = c.dataset.f; renderReviews(); });
    const list = reviews.filter(r => rvFilter === "all" || r.status === rvFilter);
    $("#rvEmpty").hidden = !!list.length; $("#rvEmpty").textContent = rvFilter === "pending" ? "No reviews waiting for approval." : "No reviews here yet.";
    $("#rvList").innerHTML = list.map(r => {
      const p = r.product_id && LUMI.find(r.product_id);
      const date = new Date(r.created_at).toLocaleString("en-PH", { timeZone: "Asia/Manila", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
      return `<div class="rvrow is-${r.status}" data-id="${r.id}">
        <div class="rvrow__top"><span class="rvrow__stars">${stars(r.rating)}</span>
          <span class="tag tag--${r.status}">${(RV.find(x => x[0] === r.status) || [, r.status])[1]}</span>
          ${r.featured ? `<span class="tag tag--feat">Pinned</span>` : ""}</div>
        <p class="rvrow__msg">${esc(r.message)}</p>
        <p class="rvrow__meta"><b>${esc(r.name)}</b>${p ? " · " + esc(p.name) : ""} · ${date}${r.source === "admin" ? " · added by admin" : ""}</p>
        <div class="rvrow__btns">
          ${r.status !== "approved" ? `<button class="btn btn--pink btn--sm" data-act="approved">Approve &amp; show</button>` : `<button class="btn btn--ghost btn--sm" data-act="hidden">Hide</button>`}
          ${r.status === "approved" ? `<button class="btn btn--ghost btn--sm" data-act="pin">${r.featured ? "Unpin" : "Pin to top"}</button>` : ""}
          ${r.status === "pending" ? `<button class="btn btn--ghost btn--sm" data-act="hidden">Don't show</button>` : ""}
          <button class="btn btn--ghost btn--sm" data-act="edit">Edit</button>
          <button class="link danger" data-act="delete">Delete</button>
        </div></div>`;
    }).join("");
    $$("#rvList [data-act]").forEach(b => b.onclick = () => {
      const r = reviews.find(x => x.id === b.closest(".rvrow").dataset.id), act = b.dataset.act;
      if (act === "delete") return confirmReviewDelete(r);
      if (act === "edit") return openReviewForm(r);
      const patch = act === "pin" ? { featured: !r.featured } : { status: act, featured: act === "approved" ? r.featured : false };
      updateReview(r, patch, act === "approved" ? "Approved — now on the website" : act === "pin" ? (r.featured ? "Unpinned" : "Pinned to top") : "Hidden from the website");
    });
  }
  async function updateReview(r, patch, msg) {
    const { error } = await sb.from("reviews").update(patch).eq("id", r.id);
    if (error) return toast("Couldn't update the review.", true);
    Object.assign(r, patch); renderReviews(); toast(msg);
  }
  function confirmReviewDelete(r) {
    $("#confirmTitle").textContent = "Delete this review?";
    $("#confirmText").innerHTML = `The review from <b>${esc(r.name)}</b> will be deleted for good. If you only want to remove it from the website, use “Hide” instead.`;
    $("#confirm").hidden = false;
    $("#confirmYes").onclick = async () => {
      const { error } = await sb.from("reviews").delete().eq("id", r.id);
      $("#confirm").hidden = true; $("#confirmTitle").textContent = "Delete this product?";
      if (error) return toast("Couldn't delete.", true);
      reviews = reviews.filter(x => x.id !== r.id); renderReviews(); toast("Review deleted");
    };
  }
  function openReviewForm(r) {
    const isNew = !r; r = r || { name: "", place: "", rating: 5, product_id: "", message: "", status: "approved" };
    const opts = LUMI.everything || LUMI.all || [];
    $("#drawerBody").innerHTML = `
      <div class="dh"><div><small>Reviews</small><h3>${isNew ? "Add a customer review" : "Edit review"}</h3></div><button class="x" data-close aria-label="Close">×</button></div>
      <form id="rvForm" class="pform" novalidate>
        <p class="hint" style="margin:0 0 14px">${isNew ? "Use this for real feedback you received on Facebook, Messenger or text." : "Fix the name, product or wording."} Use the customer's real first name, with their permission.</p>
        <div class="dsec grid2">
          <label class="full">Customer name<input name="name" maxlength="40" value="${esc(r.name)}" placeholder="e.g. Joy or Joy R." required></label>
          <label>Rating<select name="rating">${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${+r.rating === n ? "selected" : ""}>${stars(n)} (${n})</option>`).join("")}</select></label>
          <label>Product<select name="product_id"><option value="">General</option>${opts.map(p => `<option value="${p.id}" ${r.product_id === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>
          <label class="full">Review<textarea name="message" rows="5" maxlength="600" required>${esc(r.message)}</textarea></label>
          ${isNew ? `<label class="full check"><input type="checkbox" name="show" checked> Show on the website right away</label>` : ""}
        </div>
        <div class="pform__foot"><span class="grow"></span><button type="button" class="btn btn--ghost btn--sm" data-close>Cancel</button><button class="btn btn--pink btn--sm" type="submit">${isNew ? "Add review" : "Save changes"}</button></div>
        <p class="msg" id="rvFormMsg" role="status"></p>
      </form>`;
    $("#drawer").hidden = false;
    $("#rvForm").onsubmit = async e => {
      e.preventDefault();
      const f = e.target, name = f.name.value.trim(), message = f.message.value.trim();
      if (!name) return $("#rvFormMsg").textContent = "Please add the customer's name.";
      if (message.length < 10) return $("#rvFormMsg").textContent = "The review needs at least 10 characters.";
      const row = { name, rating: +f.rating.value, product_id: f.product_id.value || null, message };
      const btn = $("button[type=submit]", f); btn.disabled = true;
      const { error } = isNew
        ? await sb.from("reviews").insert(Object.assign(row, { status: f.show.checked ? "approved" : "pending", source: "admin" }))
        : await sb.from("reviews").update(row).eq("id", r.id);
      btn.disabled = false;
      if (error) return $("#rvFormMsg").textContent = "Couldn't save. " + error.message;
      $("#drawer").hidden = true; toast(isNew ? "Review added" : "Review saved — updated on the website");
      if (isNew) rvFilter = f.show.checked ? "approved" : "pending";
      loadReviews();
    };
  }
  $("#addReview").onclick = () => openReviewForm();

  /* ---------------- Promo ---------------- */
  const pf = $("#promoForm");
  const toLocal = iso => { const d = new Date(iso); if (isNaN(d)) return "";
    const ph = new Date(d.getTime() + 8 * 3600e3); return ph.toISOString().slice(0, 16); };
  const fromLocal = v => v + ":00+08:00";
  const preview = () => $("#annPreview").textContent = pf.announce.value;
  pf.announce.addEventListener("input", preview);
  async function loadPromo() {
    const { data } = await sb.from("settings").select("key,value");
    (data || []).forEach(s => { if (s.key === "announce") pf.announce.value = s.value; if (s.key === "promo_ends") pf.promo_ends.value = toLocal(s.value); });
    preview();
  }
  pf.addEventListener("submit", async e => {
    e.preventDefault();
    const rows = [["announce", pf.announce.value.trim()], ["promo_ends", fromLocal(pf.promo_ends.value)]];
    for (const [key, value] of rows) {
      const { error } = await sb.from("settings").update({ value, updated_at: new Date().toISOString() }).eq("key", key);
      if (error) { $("#promoMsg").textContent = ""; return toast("Couldn't save promo settings.", true); }
    }
    $("#promoMsg").textContent = "Saved ✓ — live on the website now."; toast("Promo settings saved");
  });

  /* ---------------- Contacts ---------------- */
  const cf = $("#contactForm");
  const RULES = {
    phone: [v => /^(\+?63|0)9\d{2}[\s-]?\d{3}[\s-]?\d{4}$/.test(v), "Enter a valid PH mobile number, e.g. 0998-543-1942."],
    email: [v => /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v), "Enter a valid email address."],
    facebook: [v => /^https:\/\/(www\.|m\.)?facebook\.com\/[^\s"<>]+$/i.test(v), "Facebook link must start with https://www.facebook.com/"],
    messenger: [v => /^https:\/\/(m\.me|www\.messenger\.com)\/[^\s"<>]+$/i.test(v), "Messenger link must start with https://m.me/"]
  };
  function testLinks() {
    const v = k => cf[k].value.trim(), d = v("phone").replace(/\D/g, "");
    $("#testLinks").innerHTML = `<span>Test:</span>
      <a href="tel:${esc(d)}">Call</a><a href="mailto:${esc(v("email"))}">Email</a>
      <a href="${RULES.facebook[0](v("facebook")) ? esc(v("facebook")) : "#"}" target="_blank" rel="noopener">Facebook</a>
      <a href="${RULES.messenger[0](v("messenger")) ? esc(v("messenger")) : "#"}" target="_blank" rel="noopener">Messenger</a>`;
  }
  cf.addEventListener("input", testLinks);
  async function loadContacts() {
    const { data } = await sb.from("settings").select("key,value").in("key", Object.keys(RULES));
    (data || []).forEach(s => { if (cf[s.key]) cf[s.key].value = s.value; });
    testLinks();
  }
  cf.addEventListener("submit", async e => {
    e.preventDefault();
    for (const [k, [ok, msg]] of Object.entries(RULES)) {
      if (!ok(cf[k].value.trim())) { cf[k].focus(); $("#contactMsg").textContent = msg; return; }
    }
    for (const k of Object.keys(RULES)) {
      const { error } = await sb.from("settings").update({ value: cf[k].value.trim(), updated_at: new Date().toISOString() }).eq("key", k);
      if (error) { $("#contactMsg").textContent = ""; return toast("Couldn't save contacts.", true); }
    }
    $("#contactMsg").textContent = "Saved ✓ — live on the website now."; toast("Contacts saved");
  });

  /* ---------------- GCash ---------------- */
  const gf = $("#gcashForm"); let gQr = "", gNewFile = null;
  async function loadGcash() {
    const { data } = await sb.from("settings").select("key,value").in("key", ["gcash_qr", "gcash_name", "gcash_number"]);
    const m = Object.fromEntries((data || []).map(s => [s.key, s.value]));
    gQr = m.gcash_qr || "assets/gcash-qr.png"; $("#gQrPrev").src = gQr;
    gf.gcash_name.value = m.gcash_name || ""; gf.gcash_number.value = m.gcash_number || "";
  }
  $("#gQrFile").onchange = e => { const f = e.target.files[0]; if (!f) return;
    if (f.size > 8 * 1024 * 1024) return toast("That image is too big (max 8 MB).", true);
    gNewFile = f; $("#gQrPrev").src = URL.createObjectURL(f); $("#gcashMsg").textContent = "New QR selected. Click Save to put it on the website."; };
  gf.addEventListener("submit", async e => {
    e.preventDefault();
    const name = gf.gcash_name.value.trim(), num = gf.gcash_number.value.trim();
    if (!name) { gf.gcash_name.focus(); return $("#gcashMsg").textContent = "Please add the account name."; }
    if (!/^(\+?63|0)9\d{2}[\s-]?\d{3}[\s-]?\d{4}$/.test(num)) { gf.gcash_number.focus(); return $("#gcashMsg").textContent = "Enter a valid GCash number, e.g. 0998-543-1942."; }
    const btn = $("button[type=submit]", gf); btn.disabled = true; $("#gcashMsg").textContent = "Saving…";
    try {
      let qr = gQr;
      if (gNewFile) { qr = await upload(gNewFile, "gcash-qr"); const old = storagePath(gQr); if (old) await sb.storage.from("product-images").remove([old]); }
      for (const [key, value] of [["gcash_qr", qr], ["gcash_name", name], ["gcash_number", num]]) {
        const { error } = await sb.from("settings").update({ value, updated_at: new Date().toISOString() }).eq("key", key);
        if (error) throw error;
      }
      gQr = qr; gNewFile = null; $("#gcashMsg").textContent = "Saved ✓ — live on the website now."; toast("GCash details saved");
    } catch (err) { $("#gcashMsg").textContent = "Couldn't save. " + (err.message || ""); }
    btn.disabled = false;
  });

  boot();
})();
