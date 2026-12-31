"use strict";

/* ===== Customize here ===== */
const CONFIG = {
  storeName: "مطعم النور",
  whatsappNumber: "201000000000", // international format, digits only
  telegramUsername: "your_store_bot",
  currency: "ج.م",
  deliveryFee: 30,
};

const PRODUCTS = [
  { id: "burger",  name: "برجر كلاسيك",        price: 120, category: "أطباق رئيسية", icon: "🍔", desc: "لحم بقري، شيدر، صوص البيت" },
  { id: "chicken", name: "ساندويتش فراخ مشوية", price: 110, category: "أطباق رئيسية", icon: "🥪", desc: "فراخ متبلة وخضار طازة" },
  { id: "pasta",   name: "باستا كريمي",         price: 95,  category: "أطباق رئيسية", icon: "🍝", desc: "صوص أبيض وجبنة بارميزان" },
  { id: "salad",   name: "سلطة سيزر",           price: 70,  category: "جانبي",        icon: "🥗", desc: "خس، كروتون، دريسنج سيزر" },
  { id: "fries",   name: "بطاطس مقلية",         price: 45,  category: "جانبي",        icon: "🍟", desc: "مقرمشة ومتبلة" },
  { id: "cola",    name: "مشروب غازي 330مل",    price: 25,  category: "مشروبات",      icon: "🥤", desc: "بارد ومنعش" },
  { id: "juice",   name: "عصير برتقال فريش",    price: 40,  category: "مشروبات",      icon: "🍊", desc: "يتعصر عند الطلب" },
  { id: "cake",    name: "شريحة كيك شوكولاتة",  price: 55,  category: "حلويات",       icon: "🍰", desc: "شوكولاتة غنية" },
];
/* ========================== */

const cart = new Map(); // product id -> quantity
const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const money = (n) => `${n.toFixed(0)} ${CONFIG.currency}`;

const grid = document.getElementById("product-grid");
const filters = document.getElementById("category-filters");

function renderFilters() {
  const categories = ["الكل", ...new Set(PRODUCTS.map((p) => p.category))];
  filters.innerHTML = categories
    .map((c, i) => `<button type="button" data-cat="${c}" class="${i === 0 ? "active" : ""}">${c}</button>`)
    .join("");
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-cat]");
    if (!button) return;
    filters.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === button));
    renderProducts(button.dataset.cat);
  });
}

function renderProducts(category = "الكل") {
  const items = category === "الكل" ? PRODUCTS : PRODUCTS.filter((p) => p.category === category);
  grid.innerHTML = items.map((p) => `
    <article class="card">
      <div class="icon">${p.icon}</div>
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      <div class="row">
        <span class="price">${money(p.price)}</span>
        <button class="add" type="button" data-add="${p.id}">أضف للسلة</button>
      </div>
    </article>`).join("");
}

grid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-add]");
  if (!button) return;
  changeQty(button.dataset.add, 1);
  openCart();
});

function changeQty(id, delta) {
  const next = (cart.get(id) || 0) + delta;
  if (next > 0) cart.set(id, next); else cart.delete(id);
  renderCart();
}

function cartLines() {
  return [...cart.entries()].map(([id, qty]) => ({ product: byId[id], qty }));
}

function totals() {
  const subtotal = cartLines().reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const delivery = subtotal > 0 ? CONFIG.deliveryFee : 0;
  return { subtotal, delivery, grand: subtotal + delivery };
}

function orderText() {
  const { subtotal, delivery, grand } = totals();
  const lines = cartLines().map(
    (l) => `• ${l.product.name} × ${l.qty} = ${money(l.product.price * l.qty)}`);
  return [
    `طلب جديد من موقع ${CONFIG.storeName}:`,
    ...lines,
    `المجموع الفرعي: ${money(subtotal)}`,
    `التوصيل: ${money(delivery)}`,
    `الإجمالي: ${money(grand)}`,
  ].join("\n");
}

function renderCart() {
  const lines = cartLines();
  const { subtotal, delivery, grand } = totals();
  document.getElementById("cart-count").textContent =
    lines.reduce((sum, l) => sum + l.qty, 0);
  document.getElementById("cart-items").innerHTML = lines.length
    ? lines.map((l) => `
      <div class="cart-line">
        <span class="name">${l.product.icon} ${l.product.name}<br>
          <small>${money(l.product.price * l.qty)}</small></span>
        <span class="qty">
          <button type="button" data-dec="${l.product.id}">−</button>
          ${l.qty}
          <button type="button" data-inc="${l.product.id}">+</button>
        </span>
      </div>`).join("")
    : "<p>السلة فاضية — اختار حاجة من المنيو 😋</p>";
  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("delivery").textContent = money(delivery);
  document.getElementById("grand-total").textContent = money(grand);

  const text = encodeURIComponent(orderText());
  const wa = document.getElementById("checkout-whatsapp");
  const tg = document.getElementById("checkout-telegram");
  wa.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${text}`;
  tg.href = `https://t.me/${CONFIG.telegramUsername}`;
  wa.classList.toggle("disabled", !lines.length);
  tg.classList.toggle("disabled", !lines.length);
}

document.getElementById("cart-items").addEventListener("click", (event) => {
  const inc = event.target.closest("button[data-inc]");
  const dec = event.target.closest("button[data-dec]");
  if (inc) changeQty(inc.dataset.inc, 1);
  if (dec) changeQty(dec.dataset.dec, -1);
});

const drawer = document.getElementById("cart-drawer");
const overlay = document.getElementById("overlay");
function openCart() {
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  overlay.classList.add("show");
}
function closeCart() {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  overlay.classList.remove("show");
}
document.getElementById("cart-button").addEventListener("click", openCart);
document.getElementById("cart-close").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

document.getElementById("store-name").textContent = CONFIG.storeName;
document.querySelector(".store-name-copy").textContent = CONFIG.storeName;
document.getElementById("phone-display").textContent = `+${CONFIG.whatsappNumber}`;
document.getElementById("year").textContent = new Date().getFullYear();

renderFilters();
renderProducts();
renderCart();
