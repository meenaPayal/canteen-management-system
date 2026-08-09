'use strict';

/* ══════════════════════════════════════════
   DATA – Built-in menu (no server needed)
   ══════════════════════════════════════════ */
let MENU = JSON.parse(localStorage.getItem('canteen_menu') || 'null') || [
  // BREAKFAST
  { id:1, name:'Masala Dosa',         desc:'Crispy dosa with spiced potato filling, chutney & sambar', price:40, category:'BREAKFAST', emoji:'🥞', rating:4.8, veg:true,  bestseller:true,  available:true },
  { id:2, name:'Idli Sambar',         desc:'Soft steamed idlis with fresh sambar & coconut chutney',   price:30, category:'BREAKFAST', emoji:'🍚', rating:4.6, veg:true,  bestseller:false, available:true },
  { id:3, name:'Poha',                desc:'Flattened rice with onions, mustard seeds & peanuts',       price:25, category:'BREAKFAST', emoji:'🌾', rating:4.3, veg:true,  bestseller:false, available:true },
  { id:4, name:'Bread Omelette',      desc:'Fluffy egg omelette served with toasted buttered bread',    price:35, category:'BREAKFAST', emoji:'🍳', rating:4.5, veg:false, bestseller:false, available:true },
  { id:5, name:'Upma',                desc:'Semolina porridge with vegetables, nuts & tadka',           price:25, category:'BREAKFAST', emoji:'🥣', rating:4.2, veg:true,  bestseller:false, available:true },
  // LUNCH
  { id:6, name:'Veg Thali',           desc:'Full thali: 2 sabzis, dal, rice, roti, pickle & salad',    price:80, category:'LUNCH',      emoji:'🍛', rating:4.9, veg:true,  bestseller:true,  available:true },
  { id:7, name:'Rajma Chawal',        desc:'Kidney beans curry with steamed basmati rice & papad',      price:60, category:'LUNCH',      emoji:'🫘', rating:4.7, veg:true,  bestseller:false, available:true },
  { id:8, name:'Paneer Butter Masala',desc:'Rich creamy paneer curry with 3 soft butter rotis',         price:90, category:'LUNCH',      emoji:'🧀', rating:4.8, veg:true,  bestseller:true,  available:true },
  { id:9, name:'Egg Biryani',         desc:'Aromatic basmati biryani with boiled eggs & raita',         price:70, category:'LUNCH',      emoji:'🍚', rating:4.6, veg:false, bestseller:false, available:true },
  { id:10,name:'Chole Bhature',       desc:'Spiced chickpea curry with two fluffy bhaturas',            price:65, category:'LUNCH',      emoji:'🍲', rating:4.5, veg:true,  bestseller:false, available:true },
  // SNACKS
  { id:11,name:'Samosa (2 pcs)',       desc:'Crispy pastry stuffed with spiced potatoes & peas',        price:20, category:'SNACKS',     emoji:'🥟', rating:4.7, veg:true,  bestseller:true,  available:true },
  { id:12,name:'Vada Pav',            desc:'Mumbai-style spiced potato patty in a soft bun',            price:20, category:'SNACKS',     emoji:'🍔', rating:4.6, veg:true,  bestseller:false, available:true },
  { id:13,name:'Maggi Noodles',       desc:'Classic two-minute noodles with masala & veggies',          price:30, category:'SNACKS',     emoji:'🍜', rating:4.4, veg:true,  bestseller:false, available:true },
  { id:14,name:'Pav Bhaji',           desc:'Spiced vegetable mash with buttered toasted pav',           price:50, category:'SNACKS',     emoji:'🫕', rating:4.8, veg:true,  bestseller:true,  available:true },
  { id:15,name:'French Fries',        desc:'Golden crispy fries with ketchup & mayo dips',              price:45, category:'SNACKS',     emoji:'🍟', rating:4.5, veg:true,  bestseller:false, available:true },
  // BEVERAGES
  { id:16,name:'Masala Chai',         desc:'Hot ginger-cardamom tea brewed fresh',                      price:10, category:'BEVERAGES',  emoji:'☕', rating:4.9, veg:true,  bestseller:true,  available:true },
  { id:17,name:'Filter Coffee',       desc:'South Indian decoction coffee with full-cream milk',        price:15, category:'BEVERAGES',  emoji:'☕', rating:4.8, veg:true,  bestseller:false, available:true },
  { id:18,name:'Cold Coffee',         desc:'Chilled blended coffee with ice cream & whipped cream',     price:40, category:'BEVERAGES',  emoji:'🧋', rating:4.6, veg:true,  bestseller:false, available:true },
  { id:19,name:'Fresh Lime Soda',     desc:'Refreshing lime juice with soda – sweet or salted',         price:25, category:'BEVERAGES',  emoji:'🥤', rating:4.4, veg:true,  bestseller:false, available:true },
  { id:20,name:'Mango Lassi',         desc:'Thick chilled yogurt blended with Alphonso mangoes',        price:35, category:'BEVERAGES',  emoji:'🥛', rating:4.7, veg:true,  bestseller:true,  available:true },
];

let ORDERS = JSON.parse(localStorage.getItem('canteen_orders') || '[]');

function saveMenu()   { localStorage.setItem('canteen_menu',   JSON.stringify(MENU)); }
function saveOrders() { localStorage.setItem('canteen_orders', JSON.stringify(ORDERS)); }

/* ══════════════════════════════════════════
   STATE
   ══════════════════════════════════════════ */
let cart = [];
let currentCat   = 'ALL';
let currentOrder = null; // for tracking
let trackInterval = null;
let nextId = MENU.reduce((m,i) => Math.max(m,i.id),0) + 1;
let tokenSeq = ORDERS.length + 1;

/* ══════════════════════════════════════════
   UTILS
   ══════════════════════════════════════════ */
function fmt(n) { return `₹${parseFloat(n).toFixed(2)}`; }

function toast(msg, type='info') {
  const c   = document.getElementById('toastContainer');
  const el  = document.createElement('div');
  el.className = `toast-item ${type}`;
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => el.classList.add('show'), 20);
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 400);
  }, 3000);
}

function genToken() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2,'0');
  const mm = String(d.getMonth()+1).padStart(2,'0');
  return `CAN-${mm}${dd}-${String(tokenSeq++).padStart(3,'0')}`;
}

/* ══════════════════════════════════════════
   VIEWS
   ══════════════════════════════════════════ */
function showView(name) {
  ['Home','Orders','Admin'].forEach(v => {
    document.getElementById(`view${v}`).classList.add('hidden');
    const btn = document.getElementById(`nav${v}`);
    if(btn) btn.classList.remove('active');
  });
  document.getElementById(`view${name.charAt(0).toUpperCase()+name.slice(1)}`).classList.remove('hidden');
  const btn = document.getElementById(`nav${name.charAt(0).toUpperCase()+name.slice(1)}`);
  if(btn) btn.classList.add('active');
  if(name==='orders') renderOrders();
  if(name==='admin')  { adminSwitch('menu'); renderAdminMenu(); }
}

function goHome() {
  showView('Home');
  document.getElementById('navHome').classList.add('active');
}

/* ══════════════════════════════════════════
   MENU RENDERING
   ══════════════════════════════════════════ */
function filterCat(cat) {
  currentCat = cat;
  document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('active'));
  document.getElementById(`cat-${cat}`).classList.add('active');
  const title = cat==='ALL' ? 'All Items' : { BREAKFAST:'🌅 Breakfast', LUNCH:'🍱 Lunch', SNACKS:'🍟 Snacks', BEVERAGES:'☕ Beverages' }[cat];
  document.getElementById('menuSectionTitle').textContent = title;
  renderMenu();
}

function sortMenu() {
  renderMenu();
}

function onNavSearch() {
  showView('Home');
  renderMenu(document.getElementById('navSearch').value.toLowerCase());
}

function renderMenu(search='') {
  const sortVal = document.getElementById('sortSelect').value;
  let items = MENU.filter(i => {
    const matchCat  = currentCat==='ALL' || i.category===currentCat;
    const matchSrch = !search || i.name.toLowerCase().includes(search) || i.desc.toLowerCase().includes(search);
    return matchCat && matchSrch;
  });

  if(sortVal==='price-asc')  items.sort((a,b) => a.price - b.price);
  if(sortVal==='price-desc') items.sort((a,b) => b.price - a.price);
  if(sortVal==='rating')     items.sort((a,b) => b.rating - a.rating);

  const grid = document.getElementById('menuGrid');
  if(!items.length) { grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px;color:#94a3b8">No items found 😔</div>'; return; }

  grid.innerHTML = items.map((item, idx) => {
    const cartItem  = cart.find(c => c.id===item.id);
    const qty       = cartItem ? cartItem.qty : 0;
    return `
    <div class="food-card" style="animation-delay:${idx*0.04}s">
      <div class="food-img">
        ${item.emoji}
        <div class="veg-badge ${item.veg?'veg':'nonveg'}"></div>
        ${item.bestseller ? '<div class="bestseller-tag">⭐ BESTSELLER</div>' : ''}
      </div>
      <div class="food-info">
        <div class="food-name">${item.name}</div>
        <div class="food-desc">${item.desc}</div>
        <div class="food-meta">
          <div class="food-left">
            <div class="food-price">${fmt(item.price)}</div>
            <div class="food-rating">★ ${item.rating}</div>
          </div>
          ${!item.available
            ? '<span class="unavail-tag">Unavailable</span>'
            : qty===0
              ? `<button class="btn-add-food" id="addBtn${item.id}" onclick="addToCart(${item.id})" title="Add to cart">+</button>`
              : `<div class="qty-control-inline">
                   <button class="qty-inline-btn" onclick="changeQty(${item.id},-1)">−</button>
                   <span class="qty-inline-num">${qty}</span>
                   <button class="qty-inline-btn" onclick="changeQty(${item.id},+1)">+</button>
                 </div>`
          }
        </div>
      </div>
    </div>`;
  }).join('');
}

/* ══════════════════════════════════════════
   CART LOGIC
   ══════════════════════════════════════════ */
function addToCart(id) {
  const item = MENU.find(i => i.id===id);
  if(!item || !item.available) return;
  const ex = cart.find(c => c.id===id);
  if(ex) { ex.qty++; }
  else   { cart.push({...item, qty:1}); }
  toast(`${item.name} added! 🛒`, 'success');
  updateCartUI();
  renderMenu();
}

function changeQty(id, delta) {
  const idx = cart.findIndex(c => c.id===id);
  if(idx===-1 && delta>0) { addToCart(id); return; }
  if(idx===-1) return;
  cart[idx].qty = Math.max(0, cart[idx].qty + delta);
  if(cart[idx].qty===0) cart.splice(idx,1);
  updateCartUI();
  renderMenu();
  renderCartDrawer();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id!==id);
  updateCartUI();
  renderMenu();
  renderCartDrawer();
}

function updateCartUI() {
  const total = cart.reduce((s,c) => s+c.qty, 0);
  document.getElementById('cartCount').textContent = total;
  renderCartDrawer();
}

/* ── Cart Drawer ──────────────────────── */
function toggleCart() {
  const drawer  = document.getElementById('cartDrawer');
  const overlay = document.getElementById('cartOverlay');
  const open    = drawer.classList.contains('open');
  drawer.classList.toggle('open');
  overlay.classList.toggle('open');
  if(!open) renderCartDrawer();
}

function renderCartDrawer() {
  const body   = document.getElementById('cartBody');
  const footer = document.getElementById('cartFooter');

  if(!cart.length) {
    body.innerHTML = `
      <div class="cart-empty-state">
        <div class="empty-emoji">🛒</div>
        <p>Your cart is empty</p>
        <button class="btn-ghost" onclick="toggleCart()">Browse Menu</button>
      </div>`;
    footer.innerHTML = '';
    return;
  }

  body.innerHTML = cart.map(c => `
    <div class="cart-item">
      <div class="cart-item-emoji">${c.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${c.name}</div>
        <div class="cart-item-price">${fmt(c.price)} × ${c.qty} = ${fmt(c.price*c.qty)}</div>
      </div>
      <div class="cart-qty">
        <button class="cq-btn" onclick="changeQty(${c.id},-1)">−</button>
        <span class="cq-num">${c.qty}</span>
        <button class="cq-btn" onclick="changeQty(${c.id},+1)">+</button>
      </div>
      <button class="remove-cart-btn" onclick="removeFromCart(${c.id})">🗑</button>
    </div>`).join('');

  const total = cart.reduce((s,c) => s+c.price*c.qty, 0);
  footer.innerHTML = `
    <div class="cart-total-row">
      <span class="cart-total-label">Total (${cart.reduce((s,c)=>s+c.qty,0)} items)</span>
      <span class="cart-total-amt">${fmt(total)}</span>
    </div>
    <button class="btn-primary full-w" onclick="openCheckout()">Proceed to Checkout →</button>`;
}

/* ══════════════════════════════════════════
   CHECKOUT
   ══════════════════════════════════════════ */
function openCheckout() {
  if(!cart.length) { toast('Your cart is empty','error'); return; }
  toggleCart(); // close drawer
  renderCheckoutSummary();
  document.getElementById('checkoutOverlay').classList.remove('hidden');
}
function closeCheckout() {
  document.getElementById('checkoutOverlay').classList.add('hidden');
}

function setPayment(el) {
  document.querySelectorAll('.pay-opt').forEach(o => o.classList.remove('active'));
  el.closest('.pay-opt').classList.add('active');
}

function renderCheckoutSummary() {
  const subtotal = cart.reduce((s,c) => s+c.price*c.qty, 0);
  const delivery = subtotal >= 100 ? 0 : 15;
  const tax      = Math.round(subtotal * 0.05 * 100)/100;
  const total    = subtotal + delivery + tax;

  document.getElementById('checkoutSummary').innerHTML = `
    ${cart.map(c=>`<div class="chk-row"><span>${c.name} ×${c.qty}</span><span>${fmt(c.price*c.qty)}</span></div>`).join('')}
    <div class="chk-row"><span>Delivery Fee</span><span>${delivery===0?'<span style="color:#4ade80">FREE</span>':fmt(delivery)}</span></div>
    <div class="chk-row"><span>GST (5%)</span><span>${fmt(tax)}</span></div>
    <div class="chk-row total"><span>Total</span><span>${fmt(total)}</span></div>`;
}

function placeOrder() {
  const name  = document.getElementById('chkName').value.trim();
  const email = document.getElementById('chkEmail').value.trim();
  const loc   = document.getElementById('chkLocation').value;
  const pay   = document.querySelector('input[name="pay"]:checked')?.value || 'UPI';

  if(!name)  { toast('Please enter your name','error'); return; }
  if(!email || !email.includes('@')) { toast('Please enter a valid email','error'); return; }

  const subtotal = cart.reduce((s,c) => s+c.price*c.qty, 0);
  const delivery = subtotal >= 100 ? 0 : 15;
  const tax      = Math.round(subtotal * 0.05 * 100)/100;
  const total    = subtotal + delivery + tax;

  const order = {
    id:          Date.now(),
    token:       genToken(),
    studentName: name,
    studentEmail:email,
    location:    loc,
    payment:     pay,
    items:       [...cart],
    subtotal, delivery, tax, total,
    status:      'PENDING',
    step:        0,
    createdAt:   new Date().toISOString(),
  };

  ORDERS.unshift(order);
  saveOrders();
  currentOrder = order;

  // Clear cart
  cart = [];
  updateCartUI();
  document.getElementById('chkName').value  = '';
  document.getElementById('chkEmail').value = '';

  closeCheckout();

  // Show success
  document.getElementById('successToken').textContent = order.token;
  document.getElementById('successOverlay').classList.remove('hidden');
}

function closeSuccess() {
  document.getElementById('successOverlay').classList.add('hidden');
  goHome();
}

function trackMyOrder() {
  document.getElementById('successOverlay').classList.add('hidden');
  openTracking(currentOrder);
}

/* ══════════════════════════════════════════
   ORDER TRACKING – Animated Steps
   ══════════════════════════════════════════ */
const STEPS = ['Order Placed','Preparing','Ready to Pick Up','Out for Delivery','Delivered! 🎉'];
const STEP_DELAYS = [0, 8000, 18000, 26000, 35000]; // ms auto-progress

function openTracking(order) {
  if(!order) return;
  currentOrder = order;
  clearInterval(trackInterval);

  document.getElementById('trackTokenDisplay').textContent = `Token: ${order.token}`;
  document.getElementById('trackItemsList').innerHTML = order.items.map(i =>
    `<div class="track-item-row"><span>${i.emoji} ${i.name} ×${i.qty}</span><span>${fmt(i.price*i.qty)}</span></div>`
  ).join('') + `<div class="track-item-row" style="font-weight:700;color:var(--text);margin-top:6px"><span>Total Paid</span><span style="color:var(--orange)">${fmt(order.total)}</span></div>`;

  renderStep(order.step);
  document.getElementById('trackOverlay').classList.remove('hidden');

  // Auto-advance steps if not delivered/cancelled
  if(order.step < 4 && order.status !== 'CANCELLED') {
    autoAdvanceSteps(order);
  }
}

function autoAdvanceSteps(order) {
  const stepDurations = [8000, 10000, 8000, 9000]; // time per step
  let elapsed = 0;

  function advance() {
    if(order.step >= 4) { clearInterval(trackInterval); return; }
    order.step++;
    const statuses = ['PENDING','PREPARING','READY','DELIVERED','DELIVERED'];
    order.status = statuses[order.step];
    // Update in ORDERS array
    const idx = ORDERS.findIndex(o => o.id===order.id);
    if(idx>=0) { ORDERS[idx].step=order.step; ORDERS[idx].status=order.status; saveOrders(); }
    renderStep(order.step);
    if(order.step===4) {
      clearInterval(trackInterval);
      toast('Your order has been delivered! 🎉', 'success');
    }
  }

  let stepIdx = order.step;
  function scheduleNext() {
    if(stepIdx >= 4) return;
    trackInterval = setTimeout(() => {
      advance();
      stepIdx = order.step;
      scheduleNext();
    }, stepDurations[stepIdx] || 8000);
  }
  scheduleNext();
}

function renderStep(step) {
  const etaTexts = [
    '⏱️ Estimated delivery: 15-20 minutes',
    '👨‍🍳 Cooking your food fresh…',
    '🍽️ Your food is ready! Delivery soon…',
    '🏃 On the way to you!',
    '✅ Delivered! Enjoy your meal!'
  ];
  document.getElementById('trackEta').textContent = etaTexts[step] || '';

  for(let i=0; i<=4; i++) {
    const el   = document.getElementById(`step-${i}`);
    const line = document.getElementById(`line-${i}`);
    el.classList.remove('done','active');
    if(i < step)  { el.classList.add('done'); }
    if(i === step){ el.classList.add('active'); }
    if(line) line.classList.toggle('done', i < step);
  }
}

function closeTrack() {
  clearInterval(trackInterval);
  trackInterval = null;
  document.getElementById('trackOverlay').classList.add('hidden');
}

/* ══════════════════════════════════════════
   ORDERS HISTORY
   ══════════════════════════════════════════ */
function renderOrders() {
  const el = document.getElementById('ordersList');
  if(!ORDERS.length) {
    el.innerHTML = `<div class="no-orders"><div class="big-emoji">📋</div><p>No orders yet. Go order something delicious!</p><button class="btn-primary" style="margin-top:16px" onclick="showView('Home')">Browse Menu</button></div>`;
    return;
  }
  el.innerHTML = ORDERS.map(o => `
    <div class="order-history-card">
      <div class="oh-header">
        <span class="oh-token">${o.token}</span>
        <span class="oh-date">${new Date(o.createdAt).toLocaleString()}</span>
      </div>
      <div class="oh-items">${o.items.map(i=>`${i.emoji} ${i.name} ×${i.qty}`).join(' • ')}</div>
      <div class="oh-footer">
        <span class="oh-total">${fmt(o.total)} · <span class="status-pill pill-${o.status}">${o.status}</span></span>
        <button class="oh-track-btn" onclick="openTracking(ORDERS.find(x=>x.id===${o.id}))">Track Order 📍</button>
      </div>
    </div>`).join('');
}

/* ══════════════════════════════════════════
   ADMIN
   ══════════════════════════════════════════ */
function adminSwitch(tab) {
  document.getElementById('adminMenuSec').classList.toggle('hidden', tab!=='menu');
  document.getElementById('adminOrdersSec').classList.toggle('hidden', tab!=='orders');
  document.getElementById('aTabMenu').classList.toggle('active', tab==='menu');
  document.getElementById('aTabOrders').classList.toggle('active', tab==='orders');
  if(tab==='menu')   renderAdminMenu();
  if(tab==='orders') renderAdminOrders();
}

function renderAdminMenu() {
  document.getElementById('adminMenuTbody').innerHTML = MENU.map((item,i) => `
    <tr>
      <td>${i+1}</td>
      <td><strong>${item.emoji} ${item.name}</strong><br><small style="color:#94a3b8">${item.desc.slice(0,50)}…</small></td>
      <td>${item.category}</td>
      <td>${fmt(item.price)}</td>
      <td>★ ${item.rating}</td>
      <td><span class="avail-dot ${item.available?'yes':'no'}">${item.available?'Available':'Off'}</span></td>
      <td>
        <div class="action-row">
          <button class="btn-xs" onclick="openEditModal(${item.id})">✏️ Edit</button>
          <button class="btn-xs" onclick="toggleAvail(${item.id})">${item.available?'🚫 Disable':'✅ Enable'}</button>
          <button class="btn-xs del" onclick="deleteItem(${item.id})">🗑 Del</button>
        </div>
      </td>
    </tr>`).join('');
}

function renderAdminOrders() {
  if(!ORDERS.length) {
    document.getElementById('adminOrdersTbody').innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:#94a3b8">No orders yet</td></tr>';
    return;
  }
  document.getElementById('adminOrdersTbody').innerHTML = ORDERS.map(o => `
    <tr>
      <td><strong style="color:#ff6b35">${o.token}</strong></td>
      <td>${o.studentName}<br><small style="color:#94a3b8">${o.studentEmail}</small></td>
      <td style="font-size:0.78rem;color:#94a3b8;max-width:180px">${o.items.map(i=>`${i.name}×${i.qty}`).join(', ')}</td>
      <td>${fmt(o.total)}</td>
      <td style="font-size:0.78rem">${new Date(o.createdAt).toLocaleTimeString()}</td>
      <td><span class="status-pill pill-${o.status}">${o.status}</span></td>
      <td>
        <select class="status-sel" onchange="adminUpdateStatus('${o.id}',this.value)">
          <option value="">Change…</option>
          <option value="PENDING">PENDING</option>
          <option value="PREPARING">PREPARING</option>
          <option value="READY">READY</option>
          <option value="DELIVERED">DELIVERED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </td>
    </tr>`).join('');
}

function adminUpdateStatus(id, status) {
  if(!status) return;
  const o = ORDERS.find(x => String(x.id)===String(id));
  if(!o) return;
  const stepMap = { PENDING:0, PREPARING:1, READY:2, DELIVERED:4, CANCELLED:0 };
  o.status = status;
  o.step   = stepMap[status] ?? o.step;
  saveOrders();
  renderAdminOrders();
  toast(`Order ${o.token} → ${status}`, 'info');
}

function toggleAvail(id) {
  const item = MENU.find(i => i.id===id);
  if(!item) return;
  item.available = !item.available;
  saveMenu();
  renderAdminMenu();
  renderMenu();
  toast(`${item.name} ${item.available?'enabled':'disabled'}`, 'info');
}

function deleteItem(id) {
  if(!confirm('Delete this menu item?')) return;
  MENU = MENU.filter(i => i.id!==id);
  cart = cart.filter(c => c.id!==id);
  saveMenu();
  updateCartUI();
  renderAdminMenu();
  renderMenu();
  toast('Item deleted','success');
}

/* ── Item Modal ───────────────────────── */
function openAddModal() {
  document.getElementById('itemModalTitle').textContent = 'Add Menu Item';
  document.getElementById('editId').value = '';
  ['iName','iDesc','iPrice','iRating','iEmoji'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('iCat').value   = 'BREAKFAST';
  document.getElementById('iAvail').checked = true;
  document.getElementById('iEmoji').value = '🍛';
  document.getElementById('itemModalOverlay').classList.remove('hidden');
}

function openEditModal(id) {
  const item = MENU.find(i => i.id===id);
  if(!item) return;
  document.getElementById('itemModalTitle').textContent = 'Edit Item';
  document.getElementById('editId').value   = item.id;
  document.getElementById('iName').value    = item.name;
  document.getElementById('iDesc').value    = item.desc;
  document.getElementById('iPrice').value   = item.price;
  document.getElementById('iCat').value     = item.category;
  document.getElementById('iRating').value  = item.rating;
  document.getElementById('iEmoji').value   = item.emoji;
  document.getElementById('iAvail').checked = item.available;
  document.getElementById('itemModalOverlay').classList.remove('hidden');
}

function closeItemModal(event) {
  if(event && event.target !== document.getElementById('itemModalOverlay')) return;
  document.getElementById('itemModalOverlay').classList.add('hidden');
}

function saveItem() {
  const id     = document.getElementById('editId').value;
  const name   = document.getElementById('iName').value.trim();
  const desc   = document.getElementById('iDesc').value.trim();
  const price  = parseFloat(document.getElementById('iPrice').value);
  const cat    = document.getElementById('iCat').value;
  const rating = parseFloat(document.getElementById('iRating').value) || 4.5;
  const emoji  = document.getElementById('iEmoji').value.trim() || '🍛';
  const avail  = document.getElementById('iAvail').checked;

  if(!name)      { toast('Name is required','error'); return; }
  if(isNaN(price)){ toast('Valid price is required','error'); return; }

  if(id) {
    const item = MENU.find(i => i.id===parseInt(id));
    if(item) Object.assign(item, {name,desc,price,category:cat,rating,emoji,available:avail});
  } else {
    MENU.push({id:nextId++, name, desc, price, category:cat, rating, emoji, veg:true, bestseller:false, available:avail});
  }

  saveMenu();
  renderAdminMenu();
  renderMenu();
  document.getElementById('itemModalOverlay').classList.add('hidden');
  toast(id?'Item updated!':'Item added!','success');
}

/* ══════════════════════════════════════════
   KEYBOARD
   ══════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  if(e.key==='Escape') {
    ['checkoutOverlay','successOverlay','trackOverlay','itemModalOverlay'].forEach(id => {
      document.getElementById(id).classList.add('hidden');
    });
    const drawer = document.getElementById('cartDrawer');
    if(drawer.classList.contains('open')) toggleCart();
    clearInterval(trackInterval);
  }
});

/* ══════════════════════════════════════════
   LOCATION MODAL (stub)
   ══════════════════════════════════════════ */
function showLocationModal() {
  toast('📍 Location: College Main Block, Ground Floor','info');
}

/* ══════════════════════════════════════════
   INIT
   ══════════════════════════════════════════ */
document.getElementById('navHome').classList.add('active');
renderMenu();
