/* ==========================================================================
   Hale & Loom — V2 Interactive Storefront Engine
   Cart Drawer, Trade Delivery Notice, Live Swatches/Packs,
   Ritual Bundle Builder, Search Modal, PDP Gallery & Forms
   ========================================================================== */
(function () {
  const STORAGE_KEY = "hale_loom_bag_v2";
  
  const CATALOG = [
    {
      id: "pilates-socks",
      title: "Studio Grip Pilates Socks",
      category: "move",
      url: "product-pilates-socks.html",
      img: "assets/product-socks.png",
      price: 35,
      subtitle: "Combed cotton crew · Outer-sole silicone grip",
    },
    {
      id: "book-sleeve",
      title: "Quilted Cotton Book Sleeve",
      category: "read",
      url: "product-book-sleeve.html",
      img: "assets/product-sleeve.png",
      price: 30,
      subtitle: "Diamond-quilted cotton · Walnut button closure",
    },
    {
      id: "silk-mask",
      title: "22-Momme Mulberry Silk Sleep Mask",
      category: "rest",
      url: "product-silk-mask.html",
      img: "assets/product-mask.png",
      price: 35,
      subtitle: "6A Grade flat mulberry silk · Silk-wrapped strap",
    },
    {
      id: "ritual-trio",
      title: "The Complete Quiet-Day Trio",
      category: "bundle",
      url: "index.html#ritual-builder",
      img: "assets/bundle-ritual.png",
      price: 85,
      subtitle: "3-Pair Socks + Book Sleeve + Silk Mask (indicative set price)",
    },
    {
      id: "wholesale-uk",
      title: "UK Studio & Bookshop Wholesale",
      category: "b2b",
      url: "wholesale.html",
      img: "assets/bundle-ritual.png",
      price: 0,
      subtitle: "MOQ & lead times per formal quote · EXW & UK DDP",
    },
  ];

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveCart(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {}
  }

  let cart = loadCart();

  function formatGBP(amount) {
    return "£" + Number(amount).toFixed(2).replace(/\.00$/, "");
  }

  function addItem(item) {
    const key = [item.id, item.variant || ""].join("::");
    const existing = cart.find((c) => c.key === key);
    if (existing) {
      existing.qty += Number(item.qty || 1);
    } else {
      cart.push({
        key,
        id: item.id,
        title: item.title,
        variant: item.variant || "",
        price: Number(item.price),
        img: item.img || "assets/bundle-ritual.png",
        qty: Number(item.qty || 1),
      });
    }
    saveCart(cart);
    renderCart();
    openCart();
  }

  function updateQty(key, delta) {
    const item = cart.find((c) => c.key === key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((c) => c.key !== key);
    }
    saveCart(cart);
    renderCart();
  }

  function removeItem(key) {
    cart = cart.filter((c) => c.key !== key);
    saveCart(cart);
    renderCart();
  }

  function renderCart() {
    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

    document.querySelectorAll("[data-bag-count]").forEach((el) => {
      el.textContent = String(totalQty);
    });

    const itemsWrap = document.getElementById("cart-items");
    const subtotalEl = document.getElementById("cart-subtotal");
    const meterText = document.getElementById("shipping-meter-text");
    const meterFill = document.getElementById("shipping-meter-fill");
    const upsellWrap = document.getElementById("cart-upsell");

    if (subtotalEl) subtotalEl.textContent = formatGBP(subtotal);

    if (meterText) {
      meterText.textContent = "Delivery is quoted for each trade order.";
    }

    if (itemsWrap) {
      if (cart.length === 0) {
        itemsWrap.innerHTML =
          '<div style="text-align:center;padding:42px 12px;color:var(--ink-muted);">' +
          '<p style="margin:0 0 8px;font-weight:700;color:var(--ink);">Your bag is empty</p>' +
          '<p style="margin:0;font-size:13px;">Explore our tactile essentials or build a 3-piece Quiet-Day Trio to save £15.</p>' +
          "</div>";
      } else {
        itemsWrap.innerHTML = cart
          .map(
            (item) =>
              '<div class="cart-item">' +
              '<img src="' + item.img + '" alt="' + item.title + '">' +
              '<div class="cart-item-body">' +
              '<div style="display:flex;justify-content:space-between;gap:8px;">' +
              '<p class="cart-item-title">' + item.title + "</p>" +
              '<button type="button" data-remove="' + encodeURIComponent(item.key) + '" aria-label="Remove" style="color:var(--ink-subtle);font-size:12px;">Remove</button>' +
              "</div>" +
              '<p class="cart-item-variant">' + (item.variant || "Standard") + "</p>" +
              '<div class="cart-item-controls">' +
              '<div class="cart-mini-qty">' +
              '<button type="button" data-qty-minus="' + encodeURIComponent(item.key) + '" aria-label="Decrease">−</button>' +
              "<span>" + item.qty + "</span>" +
              '<button type="button" data-qty-plus="' + encodeURIComponent(item.key) + '" aria-label="Increase">+</button>' +
              "</div>" +
              "<strong>" + formatGBP(item.price * item.qty) + "</strong>" +
              "</div></div></div>"
          )
          .join("");
      }
    }

    if (upsellWrap) {
      const inIds = new Set(cart.map((c) => c.id));
      const suggestion = CATALOG.find((p) => p.price > 0 && p.id !== "ritual-trio" && !inIds.has(p.id));
      if (suggestion) {
        upsellWrap.style.display = "flex";
        upsellWrap.innerHTML =
          '<img src="' + suggestion.img + '" alt="' + suggestion.title + '">' +
          '<div style="flex:1;min-width:0;">' +
          '<div style="font-size:11px;font-weight:700;color:var(--accent);">Pair it with</div>' +
          '<div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + suggestion.title + "</div>" +
          '<div style="font-size:12px;color:var(--ink-muted);">' + formatGBP(suggestion.price) + "</div>" +
          "</div>" +
          '<button type="button" class="btn btn-primary btn-sm" data-quick-add ' +
          'data-id="' + suggestion.id + '" data-title="' + suggestion.title + '" data-variant="Standard" data-price="' + suggestion.price + '" data-img="' + suggestion.img + '">+ Add</button>';
      } else {
        upsellWrap.style.display = "none";
      }
    }
  }

  function openCart() {
    document.getElementById("cart-drawer")?.classList.add("open");
    document.getElementById("drawer-backdrop")?.classList.add("open");
  }

  function closeCart() {
    document.getElementById("cart-drawer")?.classList.remove("open");
    document.getElementById("drawer-backdrop")?.classList.remove("open");
  }

  function openSearch() {
    document.getElementById("search-modal")?.classList.add("open");
    document.getElementById("modal-backdrop")?.classList.add("open");
    renderSearch("");
    setTimeout(() => document.getElementById("search-input")?.focus(), 50);
  }

  function closeSearch() {
    document.getElementById("search-modal")?.classList.remove("open");
    document.getElementById("modal-backdrop")?.classList.remove("open");
  }

  function renderSearch(query) {
    const wrap = document.getElementById("search-results");
    if (!wrap) return;
    const q = (query || "").trim().toLowerCase();
    const matches = CATALOG.filter(
      (p) => !q || p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q) || p.category.includes(q)
    );
    if (!matches.length) {
      wrap.innerHTML = '<div style="padding:20px;text-align:center;color:var(--ink-muted);font-size:13.5px;">No matching objects found.</div>';
      return;
    }
    wrap.innerHTML = matches
      .map(
        (p) =>
          '<a class="search-result-row" href="' + p.url + '">' +
          '<img src="' + p.img + '" alt="' + p.title + '">' +
          '<div style="flex:1;min-width:0;">' +
          '<div style="font-weight:700;font-size:14px;">' + p.title + "</div>" +
          '<div style="font-size:12.5px;color:var(--ink-muted);">' + p.subtitle + "</div>" +
          "</div>" +
          '<strong style="font-size:13.5px;">' + (p.price ? formatGBP(p.price) : "Quote") + "</strong>" +
          "</a>"
      )
      .join("");
  }

  // Event delegation for cart, swatches, packs, filters, FAQ, search
  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;

    if (t.closest("[data-open-cart]")) { openCart(); return; }
    if (t.closest("[data-close-cart]") || t.id === "drawer-backdrop") { closeCart(); return; }
    if (t.closest("[data-open-search]")) { openSearch(); return; }
    if (t.closest("[data-close-search]") || t.id === "modal-backdrop") { closeSearch(); return; }

    const minus = t.closest("[data-qty-minus]");
    if (minus) { updateQty(decodeURIComponent(minus.getAttribute("data-qty-minus") || ""), -1); return; }
    const plus = t.closest("[data-qty-plus]");
    if (plus) { updateQty(decodeURIComponent(plus.getAttribute("data-qty-plus") || ""), 1); return; }
    const rem = t.closest("[data-remove]");
    if (rem) { removeItem(decodeURIComponent(rem.getAttribute("data-remove") || "")); return; }

    // Quick Add button
    const qa = t.closest("[data-quick-add]");
    if (qa) {
      addItem({
        id: qa.getAttribute("data-id") || "item",
        title: qa.getAttribute("data-title") || "Hale & Loom Item",
        variant: qa.getAttribute("data-variant") || "",
        price: Number(qa.getAttribute("data-price") || 0),
        img: qa.getAttribute("data-img") || "assets/bundle-ritual.png",
        qty: Number(qa.getAttribute("data-qty") || 1),
      });
      return;
    }

    // Swatch button inside product card or PDP
    const sw = t.closest("[data-swatch]");
    if (sw) {
      const container = sw.closest("[data-product-card], [data-pdp-buybox]");
      if (container) {
        container.querySelectorAll("[data-swatch]").forEach((b) => b.classList.remove("active"));
        sw.classList.add("active");
        const colorName = sw.getAttribute("data-swatch") || "";
        const label = container.querySelector("[data-swatch-label]");
        if (label) label.textContent = colorName;
        syncCardAddButton(container);
      }
      return;
    }

    // Pack button inside product card or PDP
    const pk = t.closest("[data-pack]");
    if (pk) {
      const container = pk.closest("[data-product-card], [data-pdp-buybox]");
      if (container) {
        container.querySelectorAll("[data-pack]").forEach((b) => b.classList.remove("active"));
        pk.classList.add("active");
        const price = pk.getAttribute("data-pack-price");
        const compare = pk.getAttribute("data-pack-compare");
        const saveText = pk.getAttribute("data-pack-save");
        const priceEl = container.querySelector("[data-display-price]");
        const compareEl = container.querySelector("[data-display-compare]");
        const saveEl = container.querySelector("[data-display-save]");
        if (priceEl && price) priceEl.textContent = formatGBP(price);
        if (compareEl) compareEl.textContent = compare ? formatGBP(compare) : "";
        if (saveEl) {
          if (saveText) {
            saveEl.textContent = saveText;
            saveEl.style.display = "inline-flex";
          } else {
            saveEl.style.display = "none";
          }
        }
        syncCardAddButton(container);
      }
      return;
    }

    // Category filter pill
    const fp = t.closest("[data-filter]");
    if (fp) {
      const val = fp.getAttribute("data-filter") || "all";
      document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
      fp.classList.add("active");
      document.querySelectorAll("[data-product-card]").forEach((card) => {
        const cat = card.getAttribute("data-category") || "";
        card.style.display = val === "all" || cat === val ? "flex" : "none";
      });
      return;
    }

    // FAQ accordion
    const fq = t.closest(".faq-trigger");
    if (fq) {
      const item = fq.closest(".faq-item");
      if (item) {
        const isOpen = item.classList.contains("open");
        item.classList.toggle("open", !isOpen);
        fq.setAttribute("aria-expanded", String(!isOpen));
      }
      return;
    }

    // PDP gallery thumbnails
    const th = t.closest("[data-pdp-thumb]");
    if (th) {
      const src = th.getAttribute("data-pdp-thumb");
      const mainImg = document.getElementById("pdp-main-img");
      if (mainImg && src) mainImg.setAttribute("src", src);
      document.querySelectorAll("[data-pdp-thumb]").forEach((b) => b.classList.remove("active"));
      th.classList.add("active");
      return;
    }

    // PDP quantity stepper
    const pdpMinus = t.closest("[data-pdp-minus]");
    const pdpPlus = t.closest("[data-pdp-plus]");
    if (pdpMinus || pdpPlus) {
      const qtyEl = document.getElementById("pdp-qty-val");
      const buybox = document.querySelector("[data-pdp-buybox]");
      if (qtyEl && buybox) {
        let q = Number(qtyEl.textContent || 1) + (pdpPlus ? 1 : -1);
        q = Math.max(1, Math.min(20, q));
        qtyEl.textContent = String(q);
        const btn = buybox.querySelector("[data-quick-add]");
        if (btn) btn.setAttribute("data-qty", String(q));
      }
      return;
    }

    // Selection -> trade quote (B2B-first; retail checkout disabled)
    if (t.closest("[data-checkout-preview]")) {
      const lines = cart.map((i) => i.qty + " x " + i.title + " (" + (i.variant || "Standard") + ")");
      try { localStorage.setItem("hl-quote-prefill", lines.join("\n")); } catch (err) {}
      window.location.href = "wholesale.html#b2b-form";
      return;
    }
  });

  function syncCardAddButton(container) {
    const btn = container.querySelector("[data-quick-add]");
    if (!btn) return;
    const activePack = container.querySelector("[data-pack].active");
    const activeSwatch = container.querySelector("[data-swatch].active");
    const packLabel = activePack ? activePack.getAttribute("data-pack") : "";
    const packPrice = activePack ? activePack.getAttribute("data-pack-price") : btn.getAttribute("data-price");
    const swatchLabel = activeSwatch ? activeSwatch.getAttribute("data-swatch") : "";
    const variant = [packLabel, swatchLabel].filter(Boolean).join(" · ");
    if (variant) btn.setAttribute("data-variant", variant);
    if (packPrice) btn.setAttribute("data-price", packPrice);
  }

  // Ritual Bundle Configurator
  function updateBundleBuilder() {
    const wrap = document.getElementById("ritual-builder");
    if (!wrap) return;
    const rows = Array.from(wrap.querySelectorAll("[data-bundle-row]"));
    const selected = [];
    rows.forEach((row) => {
      const cb = row.querySelector("input[type='checkbox']");
      const isChecked = cb && cb.checked;
      row.classList.toggle("selected", Boolean(isChecked));
      if (isChecked) {
        const sel = row.querySelector("select");
        selected.push({
          title: row.getAttribute("data-title") || "",
          price: Number(row.getAttribute("data-price") || 0),
          color: sel ? sel.value : "",
        });
      }
    });

    const retail = selected.reduce((s, i) => s + i.price, 0);
    let discount = 0;
    if (selected.length === 3) discount = 15;
    else if (selected.length === 2) discount = 8;
    const finalPrice = Math.max(0, retail - discount);

    const countEl = document.getElementById("bundle-count");
    const retailEl = document.getElementById("bundle-retail");
    const saveEl = document.getElementById("bundle-savings");
    const totalEl = document.getElementById("bundle-total");
    const pillEl = document.getElementById("bundle-pill");
    const addBtn = document.getElementById("bundle-add-btn");

    if (countEl) countEl.textContent = selected.length + " of 3 objects selected";
    if (retailEl) retailEl.textContent = formatGBP(retail);
    if (saveEl) saveEl.textContent = discount > 0 ? "−" + formatGBP(discount) : "£0";
    if (totalEl) totalEl.textContent = formatGBP(finalPrice);
    if (pillEl) {
      pillEl.textContent =
        selected.length === 3
          ? "Full Trio · indicative"
          : selected.length === 2
          ? "Duo set · indicative"
          : "Select 2 or more objects";
    }
    if (addBtn) {
      addBtn.disabled = selected.length === 0;
      addBtn.textContent =
        selected.length === 0
          ? "Select at least 1 item"
          : "Add Ritual Set to Selection · " + formatGBP(finalPrice);
      addBtn.setAttribute("data-price", String(finalPrice));
      addBtn.setAttribute(
        "data-variant",
        selected.map((s) => s.title.split(" ")[0] + " (" + s.color + ")").join(" + ")
      );
    }
  }

  document.addEventListener("change", (e) => {
    if (e.target instanceof Element && e.target.closest("#ritual-builder")) {
      updateBundleBuilder();
    }
  });

  document.getElementById("search-input")?.addEventListener("input", (e) => {
    renderSearch(e.target.value);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCart();
      closeSearch();
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    }
  });

  // Newsletter & Wholesale Forms
  document.getElementById("newsletter-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("newsletter-email");
    const status = document.getElementById("newsletter-status");
    if (!input || !status) return;
    const val = input.value.trim();
    if (!val || !val.includes("@")) {
      status.style.color = "#9A3412";
      status.textContent = "Please enter a valid email address.";
      return;
    }
    status.style.color = "var(--accent)";
    status.textContent = "Subscribed (preview). Launch code QUIET10 will activate once samples ship.";
    input.value = "";
  });

  document.getElementById("wholesale-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const status = document.getElementById("wholesale-status");
    if (!form.reportValidity()) return;
    const fields = Array.from(form.querySelectorAll('input[type="text"], input[type="email"]'));
    const labels = ["Name & role", "Company", "Work email", "UK VAT number"];
    for (const field of fields.slice(0, 3)) {
      if (!field.value.trim()) {
        field.focus();
        if (status) {
          status.style.color = "#9A3412";
          status.textContent = "Please enter your name, company and work email.";
        }
        return;
      }
    }
    const lines = fields.map((field, i) => labels[i] + ": " + (field.value.trim() || "Not provided"));
    lines.push("Estimated order volume: " + form.querySelector("select").value);
    const samples = document.getElementById("wholesale-sample")?.checked;
    lines.push("Samples requested: " + (samples ? "Yes" : "No"));
    lines.push("", "Notes:", document.getElementById("wholesale-notes")?.value.trim() || "None");
    const recipient = "lynn.xiang.funny@gmail.com";
    const subject = samples ? "Hale & Loom wholesale and sample inquiry" : "Hale & Loom wholesale inquiry";
    const normalizedBody = lines.join("\n").replace(/\r\n/g, "\n").replace(/\n/g, "\r\n");
    const mailto = "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(normalizedBody);
    const gmail = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(recipient) + "&su=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
    if (status) {
      status.style.color = "var(--accent)";
      status.textContent = "Your inquiry has not been sent yet. Review the email and press Send in your email app. ";
      const link = document.createElement("a");
      link.href = mailto;
      link.textContent = "Open email draft";
      link.style.textDecoration = "underline";
      const gmailLink = document.createElement("a");
      gmailLink.href = gmail;
      gmailLink.target = "_blank";
      gmailLink.rel = "noopener noreferrer";
      gmailLink.textContent = "Open in Gmail";
      gmailLink.style.textDecoration = "underline";
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "btn btn-sm";
      copy.textContent = "Copy inquiry";
      copy.addEventListener("click", async () => {
        const text = "To: " + recipient + "\nSubject: " + subject + "\n\n" + lines.join("\n");
        try {
          await navigator.clipboard.writeText(text);
          copy.textContent = "Copied";
        } catch (_) {
          const area = document.createElement("textarea");
          area.value = text;
          area.readOnly = true;
          area.rows = 8;
          area.style.width = "100%";
          status.appendChild(area);
          area.focus();
          area.select();
        }
      });
      status.append(link, " · ", gmailLink, " ", copy, " Or email " + recipient + " directly.");
      if (mailto.length <= 1800) window.location.href = mailto;
      else status.prepend("This inquiry is long. Copy it into a new email to avoid losing any details. ");
    }
  });

  (function prefillQuote() {
    const notes = document.getElementById("wholesale-notes");
    if (!notes) return;
    let pre = "";
    try { pre = localStorage.getItem("hl-quote-prefill") || ""; } catch (err) {}
    if (pre && !notes.value) notes.value = "Selection from site:\n" + pre + "\n\n";
  })();
  document.addEventListener("click", (e) => {
    const a = e.target instanceof Element && e.target.closest("[data-sample-link]");
    if (a) { try { localStorage.setItem("hl-sample-intent", "1"); } catch (err) {} }
  });
  if (document.getElementById("wholesale-sample")) {
    try { if (localStorage.getItem("hl-sample-intent") === "1") document.getElementById("wholesale-sample").checked = true; } catch (err) {}
  }

  renderCart();
  updateBundleBuilder();
})();

/* V3: mobile navigation */
(function () {
  var btn = document.querySelector("[data-menu-toggle]");
  var nav = document.getElementById("mobile-nav");
  if (!btn || !nav) return;
  function setOpen(open) {
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  btn.addEventListener("click", function () { setOpen(!nav.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); btn.focus(); } });
})();
