
// Simple front-end shop logic (no backend). Data is local and persisted to localStorage.
// Product data extracted / simplified from the original project to keep visuals identical as requested.

const PRODUCTS = [
  {id: 'p1', title: 'Hunter Crossbow (Cosmetic)', desc: 'A sleek cosmetic crossbow skin.', price: 4.99, badge: 'Rare'},
  {id: 'p2', title: 'Shadow Cape', desc: 'Dark cape with purple sheen.', price: 2.99, badge: 'Epic'},
  {id: 'p3', title: 'Neon Boots', desc: 'Glowing boots for style.', price: 1.99, badge: 'Common'},
  {id: 'p4', title: 'Mystic Mask', desc: 'Mask with animated pattern.', price: 3.49, badge: 'Uncommon'},
  {id: 'p5', title: 'Victory Banner', desc: 'Wave it in style.', price: 0.99, badge: 'Common'},
  {id: 'p6', title: 'Aurora Wings', desc: 'Wings with flowing colors.', price: 5.49, badge: 'Legendary'}
];

// DOM
const productsEl = document.getElementById('products');
const cartBtn = document.getElementById('cartBtn');
const cartPanel = document.getElementById('cartPanel');
const cartCount = document.getElementById('cartCount');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const clearCartBtn = document.getElementById('clearCartBtn');
const checkoutBtn = document.getElementById('checkoutBtn');

// state
let cart = loadCart();

function loadCart(){
  try{
    const raw = localStorage.getItem('valboost_cart_v1');
    return raw ? JSON.parse(raw) : {};
  }catch(e){ return {}; }
}

function saveCart(){
  localStorage.setItem('valboost_cart_v1', JSON.stringify(cart));
  renderCart();
}

function formatPrice(n){ return '$' + n.toFixed(2); }

function renderProducts(){
  productsEl.innerHTML = '';
  PRODUCTS.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="prod-media">${p.badge}</div>
      <h3 class="prod-title">${p.title}</h3>
      <p class="prod-desc">${p.desc}</p>
      <div class="prod-row">
        <div class="price">${formatPrice(p.price)}</div>
        <div>
          <button class="btn ghost" data-id="${p.id}">Preview</button>
          <button class="btn primary" data-add="${p.id}">Add</button>
        </div>
      </div>
    `;
    productsEl.appendChild(card);
  });

  // attach add handlers
  document.querySelectorAll('[data-add]').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.currentTarget.getAttribute('data-add');
      addToCart(id);
    });
  });
  document.querySelectorAll('[data-id]').forEach(btn => {
    btn.addEventListener('click', e => {
      // simple preview stub - pulses the card
      const card = e.currentTarget.closest('.card');
      card.animate([{transform:'scale(1)'},{transform:'scale(1.02)'},{transform:'scale(1)'}],{duration:300});
    });
  });
}

function addToCart(id){
  const item = PRODUCTS.find(p=>p.id===id);
  if(!item) return;
  if(cart[id]) cart[id].qty += 1;
  else cart[id] = { ...item, qty: 1 };
  saveCart();
  flashCart();
}

function removeFromCart(id){
  if(!cart[id]) return;
  delete cart[id];
  saveCart();
}

function changeQty(id, delta){
  if(!cart[id]) return;
  cart[id].qty += delta;
  if(cart[id].qty <= 0) delete cart[id];
  saveCart();
}

function renderCart(){
  // update count
  const count = Object.values(cart).reduce((s,i)=> s + i.qty, 0);
  cartCount.textContent = count;

  // render items
  cartItemsEl.innerHTML = '';
  Object.values(cart).forEach(it => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-thumb">${it.badge[0]}</div>
      <div class="cart-meta">
        <h4>${it.title}</h4>
        <p>${it.qty} × ${formatPrice(it.price)}</p>
      </div>
      <div class="qty-control">
        <button class="qty-btn" data-dec="${it.id}">-</button>
        <div style="min-width:36px;text-align:center">${it.qty}</div>
        <button class="qty-btn" data-inc="${it.id}">+</button>
        <button class="qty-btn" data-rm="${it.id}" style="margin-left:8px">✕</button>
      </div>
    `;
    cartItemsEl.appendChild(el);
  });

  // attach handlers
  cartItemsEl.querySelectorAll('[data-inc]').forEach(b=>b.addEventListener('click', e=> changeQty(e.currentTarget.getAttribute('data-inc'), 1)));
  cartItemsEl.querySelectorAll('[data-dec]').forEach(b=>b.addEventListener('click', e=> changeQty(e.currentTarget.getAttribute('data-dec'), -1)));
  cartItemsEl.querySelectorAll('[data-rm]').forEach(b=>b.addEventListener('click', e=> removeFromCart(e.currentTarget.getAttribute('data-rm'))));

  const total = Object.values(cart).reduce((s,i)=> s + i.qty * i.price, 0);
  cartTotalEl.textContent = formatPrice(total);
}

function flashCart(){
  cartBtn.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:260});
}

cartBtn.addEventListener('click', ()=>{
  const open = cartPanel.getAttribute('aria-hidden') === 'false';
  cartPanel.setAttribute('aria-hidden', String(!open));
  cartPanel.style.display = open ? 'none' : 'block';
});

clearCartBtn.addEventListener('click', ()=>{
  cart = {};
  saveCart();
});

checkoutBtn.addEventListener('click', ()=>{
  if(Object.keys(cart).length === 0){
    alert('Your cart is empty.');
    return;
  }
  alert('This is a demo — checkout is not connected to a backend. Thank you!');
});

// initial render
renderProducts();
renderCart();
