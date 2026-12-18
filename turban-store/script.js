document.addEventListener("DOMContentLoaded", () => {
  const TURBAN_QUALITIES = [
    {
      id: "nilla-ghoda",
      name: "Nilla Ghoda",
      badge: "Classic Heritage",
      desc: "Renowned for its crisp texture, durability, and traditional elegance. Ideal for daily wear and grand occasions.",
      retailPer7m: 380,
      wholesalePer7m: 260,
    },
    {
      id: "full-voil",
      name: "Full Voil",
      badge: "Ultra-Light & Soft",
      desc: "Breathable, feather-light cotton voil that offers effortless tying and all-day comfort in every season.",
      retailPer7m: 420,
      wholesalePer7m: 290,
    },
    {
      id: "rubia",
      name: "Rubia",
      badge: "Rich Grip & Texture",
      desc: "Dense, smooth weave with superior grip and vibrant color retention for a neat, well-settled turban.",
      retailPer7m: 450,
      wholesalePer7m: 310,
    },
    {
      id: "rubia-chemical",
      name: "Rubia with Chemical",
      badge: "Firm & Structured",
      desc: "Specially chemical-treated Rubia fabric for extra stiffness, sharp creases, and long-lasting shape.",
      retailPer7m: 490,
      wholesalePer7m: 340,
    },
    {
      id: "full-voil-chemical",
      name: "Full Voil with Chemical",
      badge: "Light + Crisp Finish",
      desc: "Combines the airy comfort of Full Voil with a crisp chemical finish for a clean, structured look.",
      retailPer7m: 470,
      wholesalePer7m: 325,
    },
  ];

  let currentMode = "retail";
  let cart = [];

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav toggle
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const open = navMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Render Turban Quality Cards
  const qualitiesGrid = document.getElementById("qualitiesGrid");
  const renderQualities = () => {
    if (!qualitiesGrid) return;
    qualitiesGrid.innerHTML = TURBAN_QUALITIES.map((q) => {
      const price = currentMode === "retail" ? q.retailPer7m : q.wholesalePer7m;
      const note = currentMode === "retail" ? "Retail (7m Std)" : "Wholesale (10+ pcs)";
      return `
        <article class="card">
          <span class="card-badge">${q.badge}</span>
          <h3>${q.name}</h3>
          <p>${q.desc}</p>
          <div class="card-price-row">
            <span class="price-val">₹${price}</span>
            <span class="price-note">${note}</span>
          </div>
          <button type="button" class="btn btn-primary btn-full select-quality-btn" data-id="${q.id}">
            Select &amp; Calculate
          </button>
        </article>
      `;
    }).join("");

    document.querySelectorAll(".select-quality-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const calcQuality = document.getElementById("calcQuality");
        if (calcQuality) {
          calcQuality.value = btn.dataset.id;
          updateCalculator();
          document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  };

  // Mode switch buttons
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentMode = btn.dataset.mode;
      renderQualities();
    });
  });

  // Populate Calculator Dropdown
  const calcQuality = document.getElementById("calcQuality");
  const calcLength = document.getElementById("calcLength");
  const calcQty = document.getElementById("calcQty");
  const calcColor = document.getElementById("calcColor");
  const resTier = document.getElementById("resTier");
  const resRate = document.getElementById("resRate");
  const resTotal = document.getElementById("resTotal");

  if (calcQuality) {
    calcQuality.innerHTML = TURBAN_QUALITIES.map(
      (q) => `<option value="${q.id}">${q.name}</option>`
    ).join("");
  }

  const getCalculatedItem = () => {
    const quality = TURBAN_QUALITIES.find((q) => q.id === calcQuality.value) || TURBAN_QUALITIES[0];
    const length = parseFloat(calcLength.value) || 7;
    const qty = Math.max(1, parseInt(calcQty.value, 10) || 1);
    const isWholesale = qty >= 10;
    const base7m = isWholesale ? quality.wholesalePer7m : quality.retailPer7m;
    const rate = Math.round((base7m / 7) * length);
    const total = rate * qty;
    return {
      id: quality.id,
      name: quality.name,
      length,
      qty,
      color: (calcColor.value || "Assorted").trim(),
      tier: isWholesale ? "Wholesale" : "Retail",
      rate,
      total,
    };
  };

  const updateCalculator = () => {
    if (!calcQuality) return;
    const item = getCalculatedItem();
    resTier.textContent = item.tier;
    resRate.textContent = `₹${item.rate.toLocaleString("en-IN")}`;
    resTotal.textContent = `₹${item.total.toLocaleString("en-IN")}`;
  };

  [calcQuality, calcLength, calcQty].forEach((el) => {
    if (el) {
      el.addEventListener("input", updateCalculator);
      el.addEventListener("change", updateCalculator);
    }
  });

  // Cart Drawer Logic
  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsEl = document.getElementById("cartItems");
  const cartCountEl = document.getElementById("cartCount");
  const cartTotalEl = document.getElementById("cartTotal");
  const addToCartBtn = document.getElementById("addToCartBtn");
  const proceedOrderBtn = document.getElementById("proceedOrderBtn");

  const toggleCart = (open) => {
    cartDrawer.classList.toggle("open", open);
    cartBackdrop.classList.toggle("open", open);
    cartDrawer.setAttribute("aria-hidden", String(!open));
  };

  if (openCartBtn) openCartBtn.addEventListener("click", () => toggleCart(true));
  if (closeCartBtn) closeCartBtn.addEventListener("click", () => toggleCart(false));
  if (cartBackdrop) cartBackdrop.addEventListener("click", () => toggleCart(false));

  const renderCart = () => {
    cartCountEl.textContent = cart.length;
    if (cart.length === 0) {
      cartItemsEl.innerHTML = `<p class="empty-cart">Your order list is empty. Add turbans from the collection or calculator.</p>`;
      cartTotalEl.textContent = "₹0";
      return;
    }

    let grandTotal = 0;
    cartItemsEl.innerHTML = cart
      .map((item, idx) => {
        grandTotal += item.total;
        return `
          <div class="cart-item">
            <div class="cart-item-top">
              <span>${item.name} (${item.length}m)</span>
              <span>₹${item.total.toLocaleString("en-IN")}</span>
            </div>
            <div class="cart-item-meta">
              ${item.qty} pcs &bull; ${item.tier} (₹${item.rate}/pc) &bull; Color: ${item.color}
            </div>
            <button type="button" class="remove-item-btn" data-index="${idx}">Remove</button>
          </div>
        `;
      })
      .join("");

    cartTotalEl.textContent = `₹${grandTotal.toLocaleString("en-IN")}`;

    document.querySelectorAll(".remove-item-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        cart.splice(Number(btn.dataset.index), 1);
        renderCart();
      });
    });
  };

  if (addToCartBtn) {
    addToCartBtn.addEventListener("click", () => {
      cart.push(getCalculatedItem());
      renderCart();
      toggleCart(true);
    });
  }

  if (proceedOrderBtn) {
    proceedOrderBtn.addEventListener("click", () => {
      toggleCart(false);
      const orderNotes = document.getElementById("orderNotes");
      const orderType = document.getElementById("orderType");
      if (cart.length > 0 && orderNotes) {
        const summary = cart
          .map((i) => `${i.name} (${i.length}m) x ${i.qty} pcs [${i.color}] - ₹${i.total}`)
          .join("\n");
        orderNotes.value = `Order List:\n${summary}`;
        const hasWholesale = cart.some((i) => i.tier === "Wholesale");
        if (orderType) orderType.value = hasWholesale ? "Wholesale" : "Retail";
      }
      document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
    });
  }

  // Order Form Validation
  const orderForm = document.getElementById("orderForm");
  const formFeedback = document.getElementById("formFeedback");

  if (orderForm) {
    orderForm.addEventListener("submit", (e) => {
      e.preventDefault();
      formFeedback.className = "form-feedback";
      const name = document.getElementById("custName").value.trim();
      const phone = document.getElementById("custPhone").value.trim();
      const city = document.getElementById("custCity").value.trim();

      if (!name || phone.replace(/\D/g, "").length < 10 || !city) {
        formFeedback.classList.add("error");
        formFeedback.textContent = "Please fill in your name, a valid 10-digit mobile number, and city.";
        return;
      }

      formFeedback.classList.add("success");
      formFeedback.textContent = `Thank you, ${name}! Your ${document.getElementById("orderType").value} inquiry has been received.`;
      orderForm.reset();
    });
  }

  renderQualities();
  updateCalculator();
});
