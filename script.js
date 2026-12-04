/* =========================================================
   KOMEA — storefront behaviour
   Vanilla JS, no dependencies. Cart persists in localStorage.
   ========================================================= */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var money = function (n) {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency", currency: "CNY", maximumFractionDigits: 0
    }).format(n);
  };

  var PRODUCT = { name: "The Cream №01", img: "assets/hero.jpg" };
  var FREE_SHIPPING = 99;
  var STORE_KEY = "komea-cart-v2";

  /* ---------------- header ---------------- */
  var head = $("#siteHead");
  var onScroll = function () {
    if (head) head.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------- mobile nav ---------------- */
  var nav = $("#nav");
  var navToggle = $("#navToggle");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", nav).forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && nav.classList.contains("open")) {
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------------- reveal on scroll ---------------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------------- count up ---------------- */
  var counters = $$("[data-count]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var runCount = function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduce) { el.textContent = target; return; }
    var start = null;
    var dur = 1400;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { runCount(entry.target); cio.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------------- FAQ ---------------- */
  $$(".faq-q").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      var open = btn.getAttribute("aria-expanded") === "true";
      // close siblings
      $$(".faq-q").forEach(function (other) {
        if (other !== btn) {
          other.setAttribute("aria-expanded", "false");
          var p = document.getElementById(other.getAttribute("aria-controls"));
          if (p) p.style.maxHeight = "0px";
        }
      });
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      if (panel) panel.style.maxHeight = open ? "0px" : panel.scrollHeight + "px";
    });
  });
  window.addEventListener("resize", function () {
    $$('.faq-q[aria-expanded="true"]').forEach(function (btn) {
      var p = document.getElementById(btn.getAttribute("aria-controls"));
      if (p) p.style.maxHeight = p.scrollHeight + "px";
    });
  });

  /* ---------------- buy box ---------------- */
  var sizeInputs = $$('input[name="size"]');
  var addBtn = $("#addBtn");
  var addPrice = $("#addPrice");
  var qtyValue = $("#qtyValue");
  var qtyMinus = $("#qtyMinus");
  var qtyPlus = $("#qtyPlus");
  var qty = 1;

  var selectedSize = function () {
    var checked = sizeInputs.filter(function (i) { return i.checked; })[0];
    if (!checked) checked = sizeInputs[1] || sizeInputs[0];
    return checked;
  };
  var syncPrice = function () {
    var s = selectedSize();
    if (!s) return;
    if (addPrice) addPrice.textContent = money(parseInt(s.dataset.price, 10));
  };
  syncPrice();
  sizeInputs.forEach(function (i) { i.addEventListener("change", syncPrice); });

  var setQty = function (n) {
    qty = Math.max(1, Math.min(9, n));
    if (qtyValue) qtyValue.textContent = qty;
  };
  if (qtyMinus) qtyMinus.addEventListener("click", function () { setQty(qty - 1); });
  if (qtyPlus) qtyPlus.addEventListener("click", function () { setQty(qty + 1); });

  /* ---------------- cart state ---------------- */
  var cart = [];
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) cart = parsed.filter(function (it) { return it && it.id && it.price > 0; });
    }
  } catch (e) { cart = []; }

  var save = function () {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) {}
  };

  var cartEl = $("#cart");
  var scrim = $("#scrim");
  var cartBody = $("#cartItems");
  var emptyEl = $("#cartEmpty");
  var footEl = $("#cartFoot");
  var shipEl = $("#cartShip");
  var subtotalEl = $("#cartSubtotal");
  var badge = $("#bagCount");
  var shipText = $("#shipText");
  var shipBar = $("#shipBar");
  var lastFocus = null;

  var totals = function () {
    return cart.reduce(function (acc, it) {
      acc.qty += it.qty;
      acc.sum += it.qty * it.price;
      return acc;
    }, { qty: 0, sum: 0 });
  };

  var render = function () {
    var t = totals();
    if (badge) {
      badge.textContent = t.qty;
      badge.setAttribute("data-empty", t.qty === 0 ? "true" : "false");
    }
    if (subtotalEl) subtotalEl.textContent = money(t.sum);

    if (cartBody) {
      cartBody.innerHTML = cart.map(function (it) {
        return '' +
          '<li class="cart-item" data-id="' + it.id + '">' +
            '<img src="' + it.img + '" alt="' + PRODUCT.name + '" width="72" height="82" />' +
            '<div>' +
              '<h4>' + PRODUCT.name + '</h4>' +
              '<p class="ci-meta">' + it.size + ' · ' + money(it.price) + '</p>' +
              '<div class="ci-foot">' +
                '<div class="ci-qty" role="group" aria-label="Quantity for ' + it.size + '">' +
                  '<button type="button" data-act="dec" aria-label="Decrease quantity">−</button>' +
                  '<span>' + it.qty + '</span>' +
                  '<button type="button" data-act="inc" aria-label="Increase quantity">+</button>' +
                '</div>' +
                '<button type="button" class="ci-remove" data-act="remove">Remove</button>' +
              '</div>' +
            '</div>' +
            '<span class="ci-price">' + money(it.price * it.qty) + '</span>' +
          '</li>';
      }).join("");
    }

    var empty = t.qty === 0;
    if (emptyEl) emptyEl.style.display = empty ? "flex" : "none";
    if (footEl) footEl.style.display = empty ? "none" : "block";
    if (shipEl) shipEl.style.display = empty ? "none" : "block";

    if (shipText) {
      var left = Math.max(0, FREE_SHIPPING - t.sum);
      shipText.textContent = left === 0
        ? "Free shipping unlocked. Nice."
        : "You’re " + money(left) + " away from free shipping.";
    }
    if (shipBar) shipBar.style.width = Math.min(100, (t.sum / FREE_SHIPPING) * 100) + "%";
  };

  /* ---------------- drawer ---------------- */
  var openCart = function () {
    if (!cartEl) return;
    lastFocus = document.activeElement;
    cartEl.classList.add("open");
    cartEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("lock");
    if (scrim) {
      scrim.hidden = false;
      requestAnimationFrame(function () { scrim.classList.add("show"); });
    }
    var closeBtn = $("#cartClose");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  };

  var closeCart = function () {
    if (!cartEl) return;
    cartEl.classList.remove("open");
    cartEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lock");
    if (scrim) {
      scrim.classList.remove("show");
      window.setTimeout(function () {
        if (!cartEl.classList.contains("open")) scrim.hidden = true;
      }, 360);
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };

  var bagBtn = $("#bagBtn");
  if (bagBtn) bagBtn.addEventListener("click", openCart);
  var cartClose = $("#cartClose");
  if (cartClose) cartClose.addEventListener("click", closeCart);
  if (scrim) scrim.addEventListener("click", closeCart);
  var emptyShop = $("#emptyShop");
  if (emptyShop) emptyShop.addEventListener("click", closeCart);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && cartEl && cartEl.classList.contains("open")) closeCart();
    if (e.key === "Tab" && cartEl && cartEl.classList.contains("open")) {
      var f = $$('button, [href], input, [tabindex]:not([tabindex="-1"])', cartEl)
        .filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------- cart item actions ---------------- */
  if (cartBody) {
    cartBody.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-act]");
      if (!btn) return;
      var row = btn.closest(".cart-item");
      if (!row) return;
      var id = row.getAttribute("data-id");
      var item = cart.filter(function (it) { return it.id === id; })[0];
      if (!item) return;
      var act = btn.getAttribute("data-act");
      if (act === "inc") item.qty = Math.min(9, item.qty + 1);
      if (act === "dec") item.qty = Math.max(0, item.qty - 1);
      if (act === "remove") item.qty = 0;
      if (item.qty === 0) cart = cart.filter(function (it) { return it.id !== id; });
      save();
      render();
    });
  }

  /* ---------------- add to bag ---------------- */
  var toastEl = $("#toast");
  var toastTimer = null;
  var toast = function (msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  };

  if (addBtn) {
    addBtn.addEventListener("click", function () {
      var s = selectedSize();
      if (!s) return;
      var size = s.dataset.label;
      var price = parseInt(s.dataset.price, 10);
      var id = "cream-" + size;
      var existing = cart.filter(function (it) { return it.id === id; })[0];
      if (existing) {
        existing.qty = Math.min(9, existing.qty + qty);
      } else {
        cart.push({ id: id, size: size, price: price, qty: qty, img: PRODUCT.img });
      }
      save();
      render();
      openCart();
      toast("Added to your bag");
      setQty(1);
    });
  }

  /* ---------------- checkout (demo) ---------------- */
  var checkoutBtn = $("#checkoutBtn");
  var checkoutNote = $("#checkoutNote");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function () {
      if (!checkoutNote) return;
      checkoutNote.textContent = "This is a demo store — checkout isn’t connected yet.";
      window.setTimeout(function () {
        if (checkoutNote) checkoutNote.textContent = "";
      }, 4200);
    });
  }

  /* ---------------- newsletter ---------------- */
  var form = $("#lettersForm");
  var input = $("#email");
  var msg = $("#formMsg");
  if (form && input && msg) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = input.value.trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      if (!valid) {
        msg.textContent = "Please enter a valid email address.";
        msg.classList.add("err");
        input.focus();
        return;
      }
      msg.classList.remove("err");
      msg.textContent = "You’re on the list — the next letter goes out with batch №015.";
      input.value = "";
    });
  }

  /* ---------------- year ---------------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  render();
})();
