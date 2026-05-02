/* ===== Cinnelle - Simple Static JS ===== */

// ---------- Product Data ----------
const PRODUCTS = [
  { id: "classic",   name: "Classic Cinnabon", price: 80,  image: "images/classic.jpg",   description: "Our signature swirl with vanilla cream cheese glaze." },
  { id: "chocolate", name: "Chocolate",        price: 90,  image: "images/chocolate.jpg", description: "Rich dark chocolate ganache and chocolate chips." },
  { id: "caramel",   name: "Caramel",          price: 95,  image: "images/caramel.jpg",   description: "Golden salted caramel drizzle over a warm spiral." },
  { id: "lotus",     name: "Lotus",            price: 110, image: "images/lotus.jpg",     description: "Melted Biscoff spread crowned with cookie crumbs." },
  { id: "pistachio", name: "Pistachio",        price: 110, image: "images/pistachio.jpg", description: "Silky pistachio cream and roasted pistachio bits." },
  { id: "nuts",      name: "Nuts Cinnabon",    price: 105, image: "images/nuts.jpg",      description: "Caramel-glazed roll loaded with toasted mixed nuts." },
];

const DELIVERY_FEE = 30;
const DELIVERY_AREAS = ["6th of October", "Hadayek Al Ahram"];

// ---------- Cart (stored in localStorage) ----------
let cart = JSON.parse(localStorage.getItem("cinnelle_cart") || "[]");

function saveCart() {
  localStorage.setItem("cinnelle_cart", JSON.stringify(cart));
  updateCartCount();
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const existing = cart.find(i => i.id === productId);
  if (existing) existing.qty += 1;
  else cart.push({ ...product, qty: 1 });
  saveCart();
  showToast(product.name + " added to cart");
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
}

function cartSubtotal() {
  return cart.reduce((s, i) => s + i.price * i.qty, 0);
}

function cartCount() {
  return cart.reduce((s, i) => s + i.qty, 0);
}

// ---------- Cart Count Badge ----------
function updateCartCount() {
  const el = document.getElementById("cart-count");
  if (el) el.textContent = cartCount();
}

// ---------- Toast ----------
function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = "✓ " + msg;
  t.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => t.classList.remove("show"), 2000);
}

// ---------- Live Clock ----------
function startClock() {
  const el = document.getElementById("clock");
  if (!el) return;
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleTimeString();
  }
  tick();
  setInterval(tick, 1000);
}

// ---------- Auth Guard ----------
function requireLogin() {
  if (!localStorage.getItem("cinnelle_user")) {
    window.location.href = "login.html";
  }
}

// ---------- Render Products Grid ----------
function renderProducts(targetId, limit) {
  const grid = document.getElementById(targetId);
  if (!grid) return;
  const list = limit ? PRODUCTS.slice(0, limit) : PRODUCTS;
  grid.innerHTML = list.map(p => `
    <article class="product-card animate-up">
      <img src="${p.image}" alt="${p.name}">
      <div class="product-info">
        <h3>${p.name}</h3>
        <p class="desc">${p.description}</p>
        <div class="product-bottom">
          <span class="price">${p.price} EGP</span>
          <button class="btn-primary" data-add="${p.id}">Add to Cart</button>
        </div>
      </div>
    </article>
  `).join("");

  grid.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => addToCart(btn.dataset.add));
  });
}

// ---------- Render Cart Page ----------
function renderCart() {
  const list = document.getElementById("cart-list");
  const summary = document.getElementById("cart-summary");
  if (!list || !summary) return;

  if (cart.length === 0) {
    list.innerHTML = `<div class="empty">
      <h3>Your cart is empty</h3>
      <p>Browse our delicious cinnamon rolls and add some.</p>
      <p style="margin-top:20px"><a class="btn-primary" href="products.html">Shop Now</a></p>
    </div>`;
    summary.innerHTML = "";
    return;
  }

  list.innerHTML = cart.map(i => `
    <div class="cart-item">
      <img src="${i.image}" alt="${i.name}">
      <div>
        <h4>${i.name}</h4>
        <div class="meta">${i.price} EGP each</div>
        <div class="qty-controls">
          <button data-dec="${i.id}">−</button>
          <span>${i.qty}</span>
          <button data-inc="${i.id}">+</button>
          <button data-remove="${i.id}" style="margin-left:10px;color:#a23b2c;background:none;border:none;cursor:pointer;font-size:.85rem;">Remove</button>
        </div>
      </div>
      <div class="price">${i.price * i.qty} EGP</div>
    </div>
  `).join("");

  const sub = cartSubtotal();
  summary.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><span>${sub} EGP</span></div>
    <div class="summary-row"><span>Delivery</span><span>${DELIVERY_FEE} EGP</span></div>
    <div class="summary-row total"><span>Total</span><span>${sub + DELIVERY_FEE} EGP</span></div>
    <div style="margin-top:18px;text-align:right">
      <a class="btn-primary" href="checkout.html">Proceed to Checkout</a>
    </div>
  `;

  list.querySelectorAll("[data-inc]").forEach(b => b.addEventListener("click", () => changeQty(b.dataset.inc, 1)));
  list.querySelectorAll("[data-dec]").forEach(b => b.addEventListener("click", () => changeQty(b.dataset.dec, -1)));
  list.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => removeFromCart(b.dataset.remove)));
}

// ---------- Login Page ----------
function setupLogin() {
  const form = document.getElementById("login-form");
  if (!form) return;
  const errEmail = document.getElementById("err-email");
  const errPass = document.getElementById("err-password");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    errEmail.textContent = ""; errPass.textContent = "";
    const email = form.email.value.trim();
    const pass = form.password.value;
    let ok = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) { errEmail.textContent = "Please enter a valid email."; ok = false; }
    if (pass.length < 6) { errPass.textContent = "Password must be at least 6 characters."; ok = false; }
    if (!ok) return;
    localStorage.setItem("cinnelle_user", email);
    window.location.href = "home.html";
  });
}

// ---------- Checkout Page ----------
function setupCheckout() {
  const form = document.getElementById("checkout-form");
  if (!form) return;
  const summary = document.getElementById("checkout-summary");
  const areaSelect = document.getElementById("area");
  const areaMsg = document.getElementById("area-msg");
  const successBox = document.getElementById("checkout-success");

  // Fill area dropdown
  const allAreas = [...DELIVERY_AREAS, "Sheikh Zayed", "Haram", "Faisal", "Other"];
  areaSelect.innerHTML = `<option value="">Select your area</option>` +
    allAreas.map(a => `<option value="${a}">${a}</option>`).join("");

  // Render summary
  function renderSummary() {
    if (cart.length === 0) {
      summary.innerHTML = `<div class="empty"><p>Your cart is empty.</p>
        <p style="margin-top:14px"><a class="btn-primary" href="products.html">Shop Now</a></p></div>`;
      form.style.display = "none";
      return;
    }
    const sub = cartSubtotal();
    summary.innerHTML = `
      ${cart.map(i => `<div class="summary-row"><span>${i.name} × ${i.qty}</span><span>${i.price * i.qty} EGP</span></div>`).join("")}
      <div class="summary-row" style="margin-top:10px"><span>Subtotal</span><span>${sub} EGP</span></div>
      <div class="summary-row"><span>Delivery</span><span>${DELIVERY_FEE} EGP</span></div>
      <div class="summary-row total"><span>Total</span><span>${sub + DELIVERY_FEE} EGP</span></div>
    `;
  }
  renderSummary();

  areaSelect.addEventListener("change", () => {
    const v = areaSelect.value;
    if (!v) { areaMsg.textContent = ""; areaMsg.className = "form-msg"; return; }
    if (DELIVERY_AREAS.includes(v)) {
      areaMsg.textContent = "✓ Delivery available in your area";
      areaMsg.className = "form-msg success";
    } else {
      areaMsg.textContent = "✗ Sorry, delivery is not available in your area";
      areaMsg.className = "form-msg error";
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    document.querySelectorAll(".form-error").forEach(el => el.textContent = "");
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const address = form.address.value.trim();
    const area = areaSelect.value;
    let ok = true;

    if (name.length < 2) { document.getElementById("err-name").textContent = "Please enter your name."; ok = false; }
    if (!/^(010|011|012|015)[0-9]{8}$/.test(phone)) {
      document.getElementById("err-phone").textContent = "Enter a valid Egyptian number (e.g. 010xxxxxxxx).";
      ok = false;
    }
    if (address.length < 5) { document.getElementById("err-address").textContent = "Please enter your address."; ok = false; }
    if (!area) { document.getElementById("err-area").textContent = "Please choose your area."; ok = false; }
    else if (!DELIVERY_AREAS.includes(area)) {
      document.getElementById("err-area").textContent = "Delivery is not available in this area.";
      ok = false;
    }
    if (!ok) return;

    // Success
    cart = [];
    saveCart();
    form.style.display = "none";
    summary.style.display = "none";
    successBox.style.display = "block";
    successBox.innerHTML = `
      <div class="form-card" style="margin-top:0">
        <h2>Thank you, ${name}! 🧡</h2>
        <p class="sub">Your order has been placed successfully.</p>
        <p style="text-align:center;color:var(--muted-foreground);margin-bottom:18px">
          We'll deliver to <b>${address}</b>, ${area}.<br>
          Our team will call you on <b>${phone}</b> to confirm.
        </p>
        <div style="text-align:center"><a class="btn-primary" href="home.html">Back to Home</a></div>
      </div>`;
  });
}

// ---------- On Page Load ----------
document.addEventListener("DOMContentLoaded", () => {
  startClock();
  updateCartCount();

  const page = document.body.dataset.page;

  if (page === "login")    setupLogin();
  if (page === "home")     { requireLogin(); renderProducts("featured-grid", 3); }
  if (page === "products") { requireLogin(); renderProducts("products-grid"); }
  if (page === "cart")     { requireLogin(); renderCart(); }
  if (page === "checkout") { requireLogin(); setupCheckout(); }

  // Highlight active nav link
  document.querySelectorAll(".nav-links a").forEach(a => {
    if (a.dataset.nav === page) a.classList.add("active");
  });

  // Logout
  const logout = document.getElementById("logout-btn");
  if (logout) logout.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem("cinnelle_user");
    window.location.href = "login.html";
  });
});
