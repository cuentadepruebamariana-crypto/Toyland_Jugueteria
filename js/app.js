/* =========================================================
   Toyland - js/app.js
   Logica principal: busqueda, carrito (localStorage), auth, modal con zoom, WhatsApp.
   Cargar despues de js/productos.js con defer.
   ========================================================= */
(function () {
  "use strict";

  // ----- Claves localStorage -----
  var KEY_CART = "toyland_carrito";
  var KEY_USERS = "toyland_usuarios";
  var KEY_SESSION = "toyland_sesion";
  var KEY_ORDERS = "toyland_pedidos";

  // ----- Helpers -----
  function normalizarTexto(s) {
    if (!s) return "";
    return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  }

  function getCart() {
    try {
      var raw = localStorage.getItem(KEY_CART);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr;
    } catch (e) { return []; }
  }
  function saveCart(cart) {
    localStorage.setItem(KEY_CART, JSON.stringify(cart));
    updateCartUI();
    // refresh stock-dependent UI if on tienda
    if (typeof renderTienda === "function") {
      var params = new URLSearchParams(window.location.search);
      var q = params.get("q") || "";
      var cat = getActiveCatFilter();
      renderTienda(cat, q);
    }
    if (document.getElementById("cart-page-list")) renderCartPage();
    if (document.getElementById("pago-resumen")) renderPagoPage();
  }

  function getUsers() {
    try {
      var raw = localStorage.getItem(KEY_USERS);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveUsers(users) {
    localStorage.setItem(KEY_USERS, JSON.stringify(users));
  }
  function getOrders() {
    try {
      var raw = localStorage.getItem(KEY_ORDERS);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveOrders(orders) {
    localStorage.setItem(KEY_ORDERS, JSON.stringify(orders));
  }
  function getSession() {
    try {
      var raw = localStorage.getItem(KEY_SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function setSession(sess) {
    if (sess) localStorage.setItem(KEY_SESSION, JSON.stringify(sess));
    else localStorage.removeItem(KEY_SESSION);
    updateHeaderAuthUI();
  }

  function getProductoByIdSafe(id) {
    if (window.getProductoById) {
      var p = window.getProductoById(id);
      if (p) return p;
    }
    if (window.PRODUCTOS) {
      for (var i = 0; i < window.PRODUCTOS.length; i++) {
        if (window.PRODUCTOS[i].id === id) return window.PRODUCTOS[i];
      }
    }
    return null;
  }

  function formatPrice(n) {
    return "S/ " + (Number(n) || 0).toFixed(2);
  }

  // ----- Stock helpers -----
  function getAvailableStock(prodId) {
    var prod = getProductoByIdSafe(prodId);
    if (!prod) return 0;
    var cart = getCart();
    var inCart = 0;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === prodId) { inCart = cart[i].cantidad || 0; break; }
    }
    var stock = (prod.stock != null ? Number(prod.stock) : 0) - inCart;
    return stock < 0 ? 0 : stock;
  }

  // ----- Cart UI (header) -----
  function updateCartUI() {
    var cart = getCart();
    var count = 0;
    var total = 0;
    cart.forEach(function (item) {
      var qty = Number(item.cantidad) || 0;
      var prod = getProductoByIdSafe(item.id);
      var price = prod ? Number(prod.precio) : 0;
      count += qty;
      total += price * qty;
    });
    var elCount = document.getElementById("contador-carrito");
    var elTotal = document.getElementById("total-carrito");
    if (elCount) elCount.textContent = String(count);
    if (elTotal) elTotal.textContent = formatPrice(total);
  }

  // ----- Add to cart -----
  function addToCart(productId) {
    var prod = getProductoByIdSafe(productId);
    if (!prod) return;
    var stockTotal = (prod.stock != null ? Number(prod.stock) : 0);
    var cart = getCart();
    var found = null;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === productId) { found = cart[i]; break; }
    }
    var currentQty = found ? (Number(found.cantidad) || 0) : 0;
    if (currentQty + 1 > stockTotal) {
      alert("No hay stock suficiente para este producto.");
      return;
    }
    if (found) {
      found.cantidad = currentQty + 1;
    } else {
      cart.push({ id: productId, cantidad: 1 });
    }
    saveCart(cart);
  }

  // ----- Header auth UI -----
  function updateHeaderAuthUI() {
    var sess = getSession();
    var container = document.getElementById("header-auth-area");
    if (!container) return;
    if (sess && sess.nombre) {
      container.innerHTML = '<span class="texto-pequeno" style="margin-right:8px;">Hola, ' + escapeHtml(sess.nombre) + '</span> <button type="button" class="btn" id="btn-logout" style="padding:6px 10px; font-size:14px; min-height:44px;">Cerrar sesion</button>';
      var btn = document.getElementById("btn-logout");
      if (btn) {
        btn.addEventListener("click", function () {
          setSession(null);
          window.location.href = "index.html";
        });
      }
    } else {
      container.innerHTML = '<a class="enlace-ingreso" href="login.html"><svg class="icon-user" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><circle cx="12" cy="8.2" r="4.1" fill="#FFF7E8" stroke="#A995D5" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.8 20.2c0-3.6 3.2-6.1 7.2-6.1s7.2 2.5 7.2 6.1" fill="#A995D5" stroke="#A995D5" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.2 9.2c.8.8 2.8.8 3.6 0" fill="none" stroke="#4A3B5C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Ingresar</span></a>';
    }
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  // ----- Search (tienda) -----
  function getActiveCatFilter() {
    var active = document.querySelector(".filtro-cat-btn.activo");
    if (active && active.dataset.cat) return active.dataset.cat;
    return "todos";
  }

  var currentZoom = 1;
  var zoomEnabled = false;

  function renderTienda(catFilter, qText) {
    var container = document.getElementById("tienda-grid");
    if (!container || !window.PRODUCTOS) return;
    var list = window.PRODUCTOS.slice();
    var cat = catFilter || "todos";
    var q = (qText || "").trim();

    // Apply category
    if (cat && cat !== "todos") {
      list = list.filter(function (p) { return p.categoria === cat; });
    }
    // Apply search q
    if (q) {
      var nq = normalizarTexto(q);
      list = list.filter(function (p) {
        var hay = normalizarTexto(p.nombre) + " " + normalizarTexto(p.categoria) + " " + normalizarTexto(p.descripcion);
        return hay.indexOf(nq) >= 0;
      });
    }

    // Header results info
    var tituloEl = document.getElementById("tienda-titulo");
    var infoEl = document.getElementById("tienda-info");
    if (tituloEl) {
      if (q) tituloEl.textContent = "Resultados para: \"" + q + "\"";
      else tituloEl.textContent = "Todos los juguetes";
    }
    if (infoEl) {
      if (q) infoEl.textContent = list.length + (list.length === 1 ? " resultado" : " resultados");
      else infoEl.textContent = "";
    }

    container.innerHTML = "";
    if (list.length === 0) {
      var msg = q ? ("No encontramos juguetes para \"" + q + "\".") : "No hay productos en esta categoria.";
      container.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:24px;">' +
        '<p style="font-size:18px; margin-bottom:12px;">' + escapeHtml(msg) + '</p>' +
        '<a class="btn" href="tienda.html">Ver todos los juguetes</a>' +
        '</div>';
      return;
    }

    list.forEach(function (p) {
      var avail = getAvailableStock(p.id);
      var agotado = avail <= 0;
      var article = document.createElement("article");
      article.className = "tarjeta-producto";
      var btnHtml = agotado
        ? '<button class="btn" type="button" disabled style="opacity:0.6; cursor:not-allowed;">Agotado</button>'
        : '<button class="btn btn-add-cart" type="button" data-id="' + p.id + '">Anadir al carrito</button>';
      article.innerHTML =
        '<img class="tarjeta-producto__img" src="' + p.imagen + '" alt="' + escapeHtml(p.nombre) + '" data-id="' + p.id + '" style="cursor:pointer;">' +
        '<div class="tarjeta-producto__body">' +
          '<h3 class="tarjeta-producto__nombre">' + escapeHtml(p.nombre) + '</h3>' +
          '<p class="tarjeta-producto__spec">Edad: ' + escapeHtml(p.edad || "") + '</p>' +
          '<p class="tarjeta-producto__precio">' + formatPrice(p.precio) + '</p>' +
          '<p class="tarjeta-producto__stock">Stock: ' + avail + '</p>' +
          btnHtml +
        '</div>';
      container.appendChild(article);
    });

    // Show/hide clear search button
    var clearBtn = document.getElementById("btn-limpiar-busqueda");
    if (clearBtn) clearBtn.style.display = q ? "inline-block" : "none";
  }

  // ----- Modal with zoom -----
  function openModal(productId) {
    var prod = getProductoByIdSafe(productId);
    if (!prod) return;
    var modal = document.getElementById("modal-producto");
    if (!modal) return;
    var img = document.getElementById("modal-img");
    var nombre = document.getElementById("modal-nombre");
    var precio = document.getElementById("modal-precio");
    var desc = document.getElementById("modal-descripcion");
    var btnAdd = document.getElementById("modal-agregar");
    if (img) { img.src = prod.imagen; img.alt = prod.nombre; img.style.transform = "scale(1)"; img.style.transformOrigin = "center center"; }
    if (nombre) nombre.textContent = prod.nombre || "";
    if (precio) precio.textContent = formatPrice(prod.precio);
    if (desc) desc.textContent = prod.descripcion || "Descripcion no disponible.";
    if (btnAdd) {
      btnAdd.setAttribute("data-id", prod.id);
      var avail = getAvailableStock(prod.id);
      if (avail <= 0) { btnAdd.disabled = true; btnAdd.textContent = "Agotado"; }
      else { btnAdd.disabled = false; btnAdd.textContent = "Anadir al carrito"; }
    }
    currentZoom = 1;
    zoomEnabled = false;
    var zoomContainer = document.getElementById("modal-zoom-container");
    if (zoomContainer) zoomContainer.scrollLeft = 0;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    var modal = document.getElementById("modal-producto");
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  // Modal zoom (desktop mouse move)
  function setupModalZoom() {
    var img = document.getElementById("modal-img");
    var zoomLens = document.getElementById("modal-zoom-lens");
    var container = document.getElementById("modal-zoom-container");
    if (!img || !zoomLens || !container) return;

    img.addEventListener("mousemove", function (e) {
      if (window.matchMedia("(pointer: coarse)").matches) return; // skip on touch
      zoomLens.style.display = "block";
      var rect = img.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var px = (x / rect.width) * 100;
      var py = (y / rect.height) * 100;
      zoomLens.style.left = (x - 60) + "px";
      zoomLens.style.top = (y - 60) + "px";
      zoomLens.style.backgroundImage = "url('" + img.src + "')";
      zoomLens.style.backgroundSize = "200%";
      zoomLens.style.backgroundPosition = px + "% " + py + "%";
    });
    img.addEventListener("mouseleave", function () {
      zoomLens.style.display = "none";
    });

    // Mobile zoom toggle +/-
    var btnZoomIn = document.getElementById("modal-zoom-in");
    var btnZoomOut = document.getElementById("modal-zoom-out");
    if (btnZoomIn) {
      btnZoomIn.addEventListener("click", function () {
        currentZoom = Math.min(currentZoom + 0.5, 3);
        img.style.transform = "scale(" + currentZoom + ")";
        img.style.transformOrigin = "center center";
      });
    }
    if (btnZoomOut) {
      btnZoomOut.addEventListener("click", function () {
        currentZoom = Math.max(currentZoom - 0.5, 1);
        img.style.transform = "scale(" + currentZoom + ")";
      });
    }
    // Tap to toggle zoom on mobile (first tap zooms)
    img.addEventListener("click", function () {
      if (!window.matchMedia("(pointer: coarse)").matches) return;
      if (currentZoom === 1) { currentZoom = 2; img.style.transform = "scale(2)"; }
      else { currentZoom = 1; img.style.transform = "scale(1)"; }
    });
  }

  // ----- Cart page (carrito.html) -----
  function renderCartPage() {
    var listEl = document.getElementById("cart-page-list");
    var emptyEl = document.getElementById("cart-empty");
    var summaryEl = document.getElementById("cart-summary");
    if (!listEl) return;
    var cart = getCart();
    if (cart.length === 0) {
      listEl.innerHTML = "";
      if (emptyEl) emptyEl.style.display = "block";
      if (summaryEl) summaryEl.style.display = "none";
      updateCartTotals(0);
      return;
    }
    if (emptyEl) emptyEl.style.display = "none";
    if (summaryEl) summaryEl.style.display = "block";
    listEl.innerHTML = "";
    var subtotal = 0;
    cart.forEach(function (item) {
      var prod = getProductoByIdSafe(item.id);
      if (!prod) return;
      var qty = Number(item.cantidad) || 0;
      var price = Number(prod.precio) || 0;
      var line = price * qty;
      subtotal += line;
      var div = document.createElement("div");
      div.className = "cart-item";
      div.style.cssText = "display:flex; gap:12px; align-items:center; padding:12px 0; border-bottom:1px solid rgba(0,0,0,0.08); flex-wrap:wrap;";
      div.innerHTML =
        '<img src="' + prod.imagen + '" alt="' + escapeHtml(prod.nombre) + '" style="width:80px; height:80px; object-fit:cover; border-radius:8px;">' +
        '<div style="flex:1; min-width:160px;">' +
          '<strong>' + escapeHtml(prod.nombre) + '</strong>' +
          '<div class="texto-pequeno">' + formatPrice(price) + ' c/u</div>' +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:8px;">' +
          '<button type="button" class="btn-secundario btn-cart-minus" data-id="' + prod.id + '" style="padding:4px 10px;">-</button>' +
          '<span>' + qty + '</span>' +
          '<button type="button" class="btn-secundario btn-cart-plus" data-id="' + prod.id + '" style="padding:4px 10px;">+</button>' +
        '</div>' +
        '<div style="min-width:90px; text-align:right;"><strong>' + formatPrice(line) + '</strong></div>' +
        '<div><button type="button" class="btn-secundario btn-cart-remove" data-id="' + prod.id + '">Quitar</button></div>';
      listEl.appendChild(div);
    });
    updateCartTotals(subtotal);
  }

  function updateCartTotals(subtotal) {
    var envio = subtotal >= 99.9 || subtotal === 0 ? 0 : 5.0;
    var total = subtotal + envio;
    var elSub = document.getElementById("subtotal-carrito");
    var elEnv = document.getElementById("envio-carrito");
    var elTot = document.getElementById("total-pago");
    if (elSub) elSub.textContent = formatPrice(subtotal);
    if (elEnv) elEnv.textContent = envio === 0 && subtotal > 0 ? "Gratis" : formatPrice(envio);
    if (elTot) elTot.textContent = formatPrice(total);
    // also update header total
    updateCartUI();
  }

  // ----- Pago page -----
  function renderPagoPage() {
    var container = document.getElementById("pago-resumen");
    if (!container) return;
    var sess = getSession();
    var aviso = document.getElementById("pago-aviso-sesion");
    if (!sess) {
      if (aviso) aviso.style.display = "block";
      container.innerHTML = '<p>Inicia sesion para continuar con el pago.</p><a class="btn" href="login.html">Ir a iniciar sesion</a>';
      return;
    }
    if (aviso) aviso.style.display = "none";
    var cart = getCart();
    if (cart.length === 0) {
      container.innerHTML = '<p>Tu carrito esta vacio.</p><a class="btn" href="tienda.html">Ver tienda</a>';
      return;
    }
    var html = '<ul style="list-style:none; padding:0;">';
    var subtotal = 0;
    cart.forEach(function (item) {
      var prod = getProductoByIdSafe(item.id);
      if (!prod) return;
      var qty = Number(item.cantidad) || 0;
      var line = Number(prod.precio) * qty;
      subtotal += line;
      html += '<li style="padding:6px 0; border-bottom:1px solid #eee;">' + escapeHtml(prod.nombre) + ' x' + qty + ' - ' + formatPrice(line) + '</li>';
    });
    var envio = subtotal >= 99.9 ? 0 : 5.0;
    html += '</ul>';
    html += '<p><strong>Subtotal:</strong> ' + formatPrice(subtotal) + '</p>';
    html += '<p><strong>Envio:</strong> ' + (envio === 0 ? "Gratis" : formatPrice(envio)) + '</p>';
    html += '<p><strong>Total:</strong> ' + formatPrice(subtotal + envio) + '</p>';
    container.innerHTML = html;
  }

  // ----- WhatsApp helpers -----
  function getWhatsAppBaseUrl(productName) {
    var base = "https://wa.me/51989895552?text=";
    var msg = "Hola, me gustaria contactarme con un asistente de Toyland para mas informacion";
    if (productName) msg += ". Me interesa: " + productName;
    return base + encodeURIComponent(msg);
  }

  // ----- Event delegation -----
  document.addEventListener("click", function (e) {
    var t = e.target;
    // Product image opens modal
    if (t && t.classList && t.classList.contains("tarjeta-producto__img") && t.dataset.id) {
      openModal(t.dataset.id);
      return;
    }
    // Add to cart buttons
    if (t && t.classList && t.classList.contains("btn-add-cart") && t.dataset.id) {
      addToCart(t.dataset.id);
      return;
    }
    // Modal add
    if (t && t.id === "modal-agregar" && t.dataset.id) {
      addToCart(t.dataset.id);
      return;
    }
    // Modal close
    if (t && (t.id === "modal-close-btn" || (t.closest && t.closest("#modal-close-btn")))) {
      closeModal();
      return;
    }
    // Click outside modal content
    var modal = document.getElementById("modal-producto");
    if (modal && !modal.hidden && t === modal) {
      closeModal();
      return;
    }
    // Category filter
    if (t && t.classList && t.classList.contains("filtro-cat-btn") && t.dataset.cat) {
      var btns = document.querySelectorAll(".filtro-cat-btn");
      btns.forEach(function (b) { b.classList.remove("activo"); });
      t.classList.add("activo");
      var params = new URLSearchParams(window.location.search);
      var q = params.get("q") || "";
      renderTienda(t.dataset.cat, q);
      return;
    }
    // Cart page buttons
    if (t && t.classList && t.classList.contains("btn-cart-minus") && t.dataset.id) {
      changeCartQty(t.dataset.id, -1);
      return;
    }
    if (t && t.classList && t.classList.contains("btn-cart-plus") && t.dataset.id) {
      changeCartQty(t.dataset.id, 1);
      return;
    }
    if (t && t.classList && t.classList.contains("btn-cart-remove") && t.dataset.id) {
      removeFromCart(t.dataset.id);
      return;
    }
  });

  function changeCartQty(prodId, delta) {
    var cart = getCart();
    var prod = getProductoByIdSafe(prodId);
    if (!prod) return;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === prodId) {
        var newQty = (Number(cart[i].cantidad) || 0) + delta;
        if (newQty <= 0) {
          cart.splice(i, 1);
        } else {
          if (newQty > (prod.stock != null ? Number(prod.stock) : 0)) {
            alert("No hay mas stock disponible.");
            return;
          }
          cart[i].cantidad = newQty;
        }
        saveCart(cart);
        return;
      }
    }
  }
  function removeFromCart(prodId) {
    var cart = getCart();
    var newCart = [];
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id !== prodId) newCart.push(cart[i]);
    }
    saveCart(newCart);
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  // ----- Account panel (login page) -----
  function renderAccountPanel() {
    var sess = getSession();
    var formsEl = document.getElementById("account-forms");
    var panelEl = document.getElementById("account-panel");
    if (!formsEl || !panelEl) return;
    if (!sess || !sess.nombre) {
      formsEl.style.display = "block";
      panelEl.style.display = "none";
      return;
    }
    formsEl.style.display = "none";
    panelEl.style.display = "block";
    // get fechaCreacion from users if missing
    var fecha = sess.fechaCreacion || "";
    if (!fecha) {
      var users = getUsers();
      for (var u = 0; u < users.length; u++) {
        if (normalizarTexto(users[u].correo) === normalizarTexto(sess.correo || "")) { fecha = users[u].fechaCreacion || ""; break; }
      }
    }
    var fechaTxt = fecha ? new Date(fecha).toLocaleDateString("es-PE") : "No disponible";
    var orders = getOrders().filter(function (o) { return normalizarTexto(o.correo || "") === normalizarTexto(sess.correo || ""); });
    var ordersHtml = "";
    if (orders.length === 0) {
      ordersHtml = '<p>Aun no tienes pedidos.</p><a class="btn" href="tienda.html">Ir a la tienda</a>';
    } else {
      ordersHtml = '<ul style="list-style:none; padding:0;">';
      orders.slice().reverse().forEach(function (o) {
        ordersHtml += '<li style="border:1px solid #eee; border-radius:8px; padding:12px; margin-bottom:8px;">';
        ordersHtml += '<strong>Pedido ' + escapeHtml(o.numero) + '</strong> - ' + new Date(o.fecha).toLocaleDateString("es-PE") + ' - Estado: ' + escapeHtml(o.estado || "Procesado") + '<br>';
        if (o.items && o.items.length) {
          ordersHtml += '<span class="texto-pequeno">';
          o.items.forEach(function (it) { ordersHtml += escapeHtml(it.nombre) + ' x' + it.cantidad + '; '; });
          ordersHtml += '</span><br>';
        }
        ordersHtml += '<strong>Total: ' + formatPrice(o.total) + '</strong></li>';
      });
      ordersHtml += '</ul>';
    }
    // suggestions: 4 random products
    var sug = (window.PRODUCTOS || []).slice().sort(function () { return Math.random() - 0.5; }).slice(0, 4);
    var sugHtml = '<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px,1fr)); gap:16px;">';
    sug.forEach(function (p) {
      sugHtml += '<div class="tarjeta-producto" style="padding:12px;"><img src="' + p.imagen + '" alt="' + escapeHtml(p.nombre) + '" style="width:100%; height:140px; object-fit:cover; border-radius:8px;">';
      sugHtml += '<h3 style="font-size:16px; margin:8px 0;">' + escapeHtml(p.nombre) + '</h3>';
      sugHtml += '<p>' + formatPrice(p.precio) + '</p>';
      sugHtml += '<button class="btn btn-add-cart" type="button" data-id="' + p.id + '">Anadir al carrito</button></div>';
    });
    sugHtml += '</div>';
    panelEl.innerHTML = '<div style="background:#fff; border-radius:16px; box-shadow:0 8px 20px rgba(74,59,92,0.12); padding:20px;">' +
      '<div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap; margin-bottom:16px;">' +
        '<svg viewBox="0 0 32 32" width="64" height="64" xmlns="http://www.w3.org/2000/svg"><circle cx="16" cy="11.5" r="7" fill="#FFF7E8" stroke="#A995D5" stroke-width="2.8"/><circle cx="11.8" cy="13.2" r="1.6" fill="#FF8FA3"/><circle cx="20.2" cy="13.2" r="1.6" fill="#FF8FA3"/><circle cx="13.4" cy="11.2" r="1.2" fill="#4A3B5C"/><circle cx="18.6" cy="11.2" r="1.2" fill="#4A3B5C"/><path d="M13.4 15c1.4 1.6 3.8 1.6 5.2 0" fill="none" stroke="#4A3B5C" stroke-width="2" stroke-linecap="round"/><path d="M6.5 28.5c0-5 4.2-8.2 9.5-8.2s9.5 3.2 9.5 8.2" fill="#A995D5" stroke="#A995D5" stroke-width="2.8"/></svg>' +
        '<div><h2 style="margin:0 0 4px 0;">' + escapeHtml(sess.nombre) + '</h2><p style="margin:0;">Correo: ' + escapeHtml(sess.correo || "") + '</p><p style="margin:4px 0 0 0;">Cuenta creada: ' + fechaTxt + '</p></div>' +
      '</div>' +
      '<h3>Historial de pedidos</h3>' + ordersHtml +
      '<h3 style="margin-top:24px;">Sugerencias para ti</h3>' + sugHtml +
      '<div style="margin-top:24px; display:flex; gap:12px; flex-wrap:wrap;">' +
        '<button class="btn" type="button" id="btn-logout-panel">Cerrar sesion</button>' +
        '<a class="btn btn-secundario" href="tienda.html">Seguir comprando</a>' +
      '</div>' +
    '</div>';
    var btnOut = document.getElementById("btn-logout-panel");
    if (btnOut) btnOut.addEventListener("click", function () { setSession(null); window.location.reload(); });
  }

  // ----- Init -----
  document.addEventListener("DOMContentLoaded", function () {
    updateCartUI();
    updateHeaderAuthUI();
    setupModalZoom();
    renderAccountPanel();

    // WhatsApp links: set hrefs
    var waLinks = document.querySelectorAll("a[href*='wa.me'], a.whatsapp-link");
    waLinks.forEach(function (a) {
      a.href = getWhatsAppBaseUrl(null);
      a.target = "_blank";
      a.rel = "noopener";
    });

    // Featured on index
    var featured = document.getElementById("featured-grid");
    if (featured && window.PRODUCTOS) {
      var items = window.PRODUCTOS.slice(0, 4);
      featured.innerHTML = "";
      items.forEach(function (p) {
        var avail = getAvailableStock(p.id);
        var agotado = avail <= 0;
        var art = document.createElement("article");
        art.className = "tarjeta-producto";
        var btnHtml = agotado
          ? '<button class="btn" type="button" disabled style="opacity:0.6; cursor:not-allowed;">Agotado</button>'
          : '<button class="btn btn-add-cart" type="button" data-id="' + p.id + '">Anadir al carrito</button>';
        art.innerHTML =
          '<img class="tarjeta-producto__img" src="' + p.imagen + '" alt="' + escapeHtml(p.nombre) + '" data-id="' + p.id + '" style="cursor:pointer;">' +
          '<div class="tarjeta-producto__body">' +
            '<h3 class="tarjeta-producto__nombre">' + escapeHtml(p.nombre) + '</h3>' +
            '<p class="tarjeta-producto__spec">Edad: ' + escapeHtml(p.edad || "") + '</p>' +
            '<p class="tarjeta-producto__precio">' + formatPrice(p.precio) + '</p>' +
            '<p class="tarjeta-producto__stock">Stock: ' + avail + '</p>' +
            btnHtml +
          '</div>';
        featured.appendChild(art);
      });
    }

    // Tienda page
    if (document.getElementById("tienda-grid")) {
      var params = new URLSearchParams(window.location.search);
      var q = params.get("q") || "";
      var cat = getActiveCatFilter();
      renderTienda(cat, q);
      var clearBtn = document.getElementById("btn-limpiar-busqueda");
      if (clearBtn) {
        clearBtn.addEventListener("click", function () {
          window.location.href = "tienda.html";
        });
      }
    }

    // Cart page
    if (document.getElementById("cart-page-list")) {
      renderCartPage();
    }

    // Pago page
    if (document.getElementById("pago-resumen")) {
      renderPagoPage();
      var btnConfirm = document.getElementById("btn-confirmar-pago");
      if (btnConfirm) {
        btnConfirm.addEventListener("click", function () {
          var sess = getSession();
          if (!sess) { alert("Debes iniciar sesion para confirmar la compra."); window.location.href = "login.html"; return; }
          var cart = getCart();
          if (cart.length === 0) { alert("Tu carrito esta vacio."); return; }
          // Generate order number TL-AAAAMMDD-NNNN
          var now = new Date();
          var y = now.getFullYear();
          var m = String(now.getMonth() + 1).padStart(2, "0");
          var d = String(now.getDate()).padStart(2, "0");
          var nnnn = String(Math.floor(Math.random() * 9000) + 1000);
          var orderNum = "TL-" + y + m + d + "-" + nnnn;
          // save order
          var items = [];
          var totalOrden = 0;
          cart.forEach(function (item) {
            var prod = getProductoByIdSafe(item.id);
            if (!prod) return;
            var qty = Number(item.cantidad) || 0;
            var precio = Number(prod.precio) || 0;
            items.push({ nombre: prod.nombre, cantidad: qty, precio: precio });
            totalOrden += precio * qty;
          });
          var envio = totalOrden >= 99.9 ? 0 : 5.0;
          var orders = getOrders();
          orders.push({ numero: orderNum, fecha: now.toISOString(), items: items, total: totalOrden + envio, estado: "Procesado", correo: sess.correo || "" });
          saveOrders(orders);
          // clear cart
          localStorage.setItem(KEY_CART, JSON.stringify([]));
          updateCartUI();
          alert("Compra confirmada. Numero de pedido: " + orderNum);
          window.location.href = "index.html";
        });
      }
    }

    // Login/Register forms
    var formLogin = document.getElementById("form-login");
    if (formLogin) {
      formLogin.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var email = (document.getElementById("login-email") || {}).value || "";
        var pass = (document.getElementById("login-password") || {}).value || "";
        var errEl = document.getElementById("login-error");
        var users = getUsers();
        var found = null;
        for (var i = 0; i < users.length; i++) {
          if (normalizarTexto(users[i].correo) === normalizarTexto(email) && users[i].clave === pass) { found = users[i]; break; }
        }
        if (!found) {
          if (errEl) errEl.textContent = "Correo o contrasena incorrectos.";
          return;
        }
        if (errEl) errEl.textContent = "";
        setSession({ nombre: found.nombre, correo: found.correo, fechaCreacion: found.fechaCreacion || "" });
        if (document.getElementById("account-panel")) { renderAccountPanel(); }
        else { alert("Bienvenido/a, " + found.nombre + "!"); window.location.href = "index.html"; }
      });
    }
    var formReg = document.getElementById("form-registro");
    if (formReg) {
      formReg.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var nombre = (document.getElementById("reg-nombre") || {}).value || "";
        var email = (document.getElementById("reg-email") || {}).value || "";
        var pass = (document.getElementById("reg-password") || {}).value || "";
        var errNombre = document.getElementById("reg-error-nombre");
        var errEmail = document.getElementById("reg-error-email");
        var errPass = document.getElementById("reg-error-password");
        if (errNombre) errNombre.textContent = "";
        if (errEmail) errEmail.textContent = "";
        if (errPass) errPass.textContent = "";
        var ok = true;
        if (!nombre.trim()) { if (errNombre) errNombre.textContent = "Ingresa tu nombre."; ok = false; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if (errEmail) errEmail.textContent = "Ingresa un correo valido."; ok = false; }
        if (pass.length < 6) { if (errPass) errPass.textContent = "La contrasena debe tener al menos 6 caracteres."; ok = false; }
        if (!ok) return;
        var users = getUsers();
        for (var i = 0; i < users.length; i++) {
          if (normalizarTexto(users[i].correo) === normalizarTexto(email)) {
            if (errEmail) errEmail.textContent = "Ya existe una cuenta con este correo.";
            return;
          }
        }
        var fechaCreacion = new Date().toISOString();
        users.push({ nombre: nombre.trim(), correo: email.trim(), clave: pass, fechaCreacion: fechaCreacion });
        saveUsers(users);
        setSession({ nombre: nombre.trim(), correo: email.trim(), fechaCreacion: fechaCreacion });
        if (document.getElementById("account-panel")) { renderAccountPanel(); }
        else { alert("Cuenta creada. Bienvenido/a, " + nombre.trim() + "!"); window.location.href = "index.html"; }
      });
    }
  });

  // Expose for debugging if needed
  window.ToylandApp = { renderTienda: renderTienda, openModal: openModal };
})();