// КРЕМА — логика магазина: каталог, корзина (localStorage), оформление заказа

const PRODUCTS = [
  {
    id: 'ethiopia', name: 'Эфиопия Иргачефф', cat: 'beans',
    notes: 'Жасмин, бергамот, персик · светлая обжарка',
    meta: '250 г · зерно', price: 890, badge: { cls: 'hit', text: 'Хит' },
    img: 'assets/img/product-ethiopia.png'
  },
  {
    id: 'brazil', name: 'Бразилия Серрадо', cat: 'beans',
    notes: 'Орех, карамель, молочный шоколад · средняя обжарка',
    meta: '250 г · зерно', price: 750, badge: null,
    img: 'assets/img/product-brazil.png'
  },
  {
    id: 'dominicana', name: 'Доминикана Ла Пальма', cat: 'beans',
    notes: 'Тёмный шоколад, ром, вишня · тёмная обжарка',
    meta: '250 г · зерно', price: 820, badge: { cls: 'new', text: 'Новинка' },
    img: 'assets/img/product-dominicana.png'
  },
  {
    id: 'colombia', name: 'Колумбия Уила', cat: 'beans',
    notes: 'Красное яблоко, карамель, какао · светлая обжарка',
    meta: '250 г · зерно', price: 940, badge: { cls: 'hit', text: 'Хит' },
    img: 'assets/img/product-colombia.png'
  },
  {
    id: 'guatemala', name: 'Гватемала Антигуа', cat: 'beans',
    notes: 'Апельсин, тростниковый сахар, какао · средняя обжарка',
    meta: '250 г · зерно', price: 860, badge: null,
    img: 'assets/img/product-guatemala.png'
  },
  {
    id: 'utro', name: '«Утро» — молотый', cat: 'ground',
    notes: 'Кремовый бленд для турки и фильтра · средняя обжарка',
    meta: '200 г · молотый', price: 690, badge: null,
    img: 'assets/img/product-utro.png'
  },
  {
    id: 'drip', name: 'Дрип-пакеты «Пять континентов»', cat: 'drip',
    notes: 'Набор из 5 сортов по 2 пакета — для чашки в дороге и на работе',
    meta: '10 × 11 г', price: 990, badge: null,
    img: 'assets/img/product-drip.png'
  },
  {
    id: 'gift', name: 'Набор «Дегустация»', cat: 'sets',
    notes: '4 сорта по 100 г + керамическая кружка ручной работы',
    meta: '4 × 100 г', price: 1490, badge: { cls: 'gift', text: 'Подарок' },
    img: 'assets/img/product-gift.png'
  }
];

const FREE_SHIP_FROM = 2500;
const CART_KEY = 'krema-cart';

const fmt = n => n.toLocaleString('ru-RU') + ' ₽';
const byId = id => document.getElementById(id);

// ---------- Состояние корзины ----------
function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY)) || {};
    const clean = {};
    for (const [id, qty] of Object.entries(raw)) {
      if (PRODUCTS.some(p => p.id === id) && Number.isInteger(qty) && qty > 0) clean[id] = qty;
    }
    return clean;
  } catch { return {}; }
}
let cart = loadCart();
const saveCart = () => localStorage.setItem(CART_KEY, JSON.stringify(cart));
const cartCount = () => Object.values(cart).reduce((s, q) => s + q, 0);
const cartTotal = () => Object.entries(cart).reduce((s, [id, q]) => s + PRODUCTS.find(p => p.id === id).price * q, 0);

// ---------- Рендер каталога ----------
const productsEl = byId('products');
let currentFilter = 'all';

function renderProducts() {
  const list = currentFilter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === currentFilter);
  productsEl.innerHTML = list.map(p => `
    <article class="product" data-id="${p.id}">
      <div class="product-img">
        <img src="${p.img}" alt="${p.name}" loading="lazy" width="1024" height="1024">
        ${p.badge ? `<span class="badge ${p.badge.cls}">${p.badge.text}</span>` : ''}
      </div>
      <div class="product-body">
        <h3 class="product-name">${p.name}</h3>
        <p class="product-notes">${p.notes}</p>
        <p class="product-meta">${p.meta}</p>
        <div class="product-foot">
          <span class="price">${fmt(p.price)}</span>
          <button class="add-btn" data-add="${p.id}" aria-label="Добавить ${p.name} в корзину">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            В корзину
          </button>
        </div>
      </div>
    </article>`).join('');
}

productsEl.addEventListener('click', e => {
  const btn = e.target.closest('[data-add]');
  if (!btn) return;
  addToCart(btn.dataset.add);
  btn.classList.add('added');
  const original = btn.innerHTML;
  btn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg> Добавлено';
  setTimeout(() => { btn.classList.remove('added'); btn.innerHTML = original; }, 1200);
});

// ---------- Фильтры ----------
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    currentFilter = tab.dataset.filter;
    renderProducts();
  });
});

// ---------- Тост ----------
let toastTimer;
function showToast(text) {
  const toast = byId('toast');
  toast.querySelector('span').textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

// ---------- Корзина: добавление и счётчик ----------
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  updateBadge(true);
  renderCart();
  const p = PRODUCTS.find(p => p.id === id);
  showToast(`Добавлено в корзину: ${p.name}`);
}

function updateBadge(bump = false) {
  const badge = byId('cartCount');
  badge.textContent = cartCount();
  if (bump) {
    badge.classList.remove('bump');
    void badge.offsetWidth;
    badge.classList.add('bump');
  }
}

// ---------- Выдвижная панель ----------
const drawer = byId('drawer');
const overlay = byId('overlay');
let drawerView = 'cart'; // cart | checkout | success

function openCart() {
  drawerView = 'cart';
  renderCart();
  drawer.classList.add('open');
  overlay.classList.add('show');
  drawer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  drawer.classList.remove('open');
  overlay.classList.remove('show');
  drawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
byId('cartOpen').addEventListener('click', openCart);
byId('cartClose').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && drawer.classList.contains('open')) closeCart();
});

// ---------- Рендер корзины ----------
const drawerBody = byId('drawerBody');
const drawerFoot = byId('drawerFoot');

function renderCart() {
  const entries = Object.entries(cart);
  const foot = byId('drawerFoot');

  if (drawerView === 'success') {
    // вид успеха рисуется при оформлении, тут не трогаем
    return;
  }

  if (entries.length === 0) {
    drawerBody.innerHTML = `
      <div class="cart-empty">
        <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h8.7a2 2 0 0 0 2-1.6L21.5 7H6"/></svg>
        <p>В корзине пока пусто</p>
        <span>Выберите кофе в каталоге — мы обжарим его свежим.</span><br>
        <button class="btn btn-primary" id="emptyGo">Перейти к каталогу</button>
      </div>`;
    foot.innerHTML = '';
    byId('emptyGo').addEventListener('click', () => {
      closeCart();
      document.querySelector('#catalog').scrollIntoView({ behavior: 'smooth' });
    });
    return;
  }

  drawerBody.innerHTML = entries.map(([id, qty]) => {
    const p = PRODUCTS.find(p => p.id === id);
    return `
      <div class="cart-item" data-id="${id}">
        <img src="${p.img}" alt="${p.name}">
        <div class="cart-item-info">
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-meta">${p.meta} · ${fmt(p.price)}</div>
          <div class="qty-row">
            <span class="qty">
              <button data-dec="${id}" aria-label="Уменьшить количество">−</button>
              <span>${qty}</span>
              <button data-inc="${id}" aria-label="Увеличить количество">+</button>
            </span>
            <button class="remove-btn" data-remove="${id}">Удалить</button>
          </div>
        </div>
        <div class="cart-item-price">${fmt(p.price * qty)}</div>
      </div>`;
  }).join('');

  const total = cartTotal();
  const left = FREE_SHIP_FROM - total;
  foot.innerHTML = `
    ${drawerView === 'cart' ? `
      <div class="free-ship">${left > 0
        ? `До бесплатной доставки ещё <b>${fmt(left)}</b>`
        : `<b>У вас бесплатная доставка</b> — мы её оплатим.`}</div>
      <div class="total-row"><span>Итого</span><b>${fmt(total)}</b></div>
      <button class="checkout-btn" id="checkoutBtn">Оформить заказ</button>
    ` : ''}
    ${drawerView === 'checkout' ? checkoutFormHTML(total) : ''}`;

  if (drawerView === 'cart') {
    byId('checkoutBtn').addEventListener('click', () => { drawerView = 'checkout'; renderCart(); });
  }
  if (drawerView === 'checkout') {
    bindCheckoutForm(total);
  }
}

// +/− и удаление (делегирование на drawerBody)
drawerBody.addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]');
  const dec = e.target.closest('[data-dec]');
  const rem = e.target.closest('[data-remove]');
  if (inc) { cart[inc.dataset.inc]++; saveCart(); updateBadge(); renderCart(); }
  if (dec) {
    const id = dec.dataset.dec;
    cart[id]--;
    if (cart[id] <= 0) delete cart[id];
    saveCart(); updateBadge(); renderCart();
  }
  if (rem) {
    delete cart[rem.dataset.remove];
    saveCart(); updateBadge(); renderCart();
    showToast('Позиция удалена из корзины');
  }
});

// ---------- Оформление заказа ----------
function checkoutFormHTML(total) {
  return `
    <a href="#" class="back-link" id="backToCart">← Вернуться к корзине</a>
    <form class="checkout-form" id="orderForm" novalidate>
      <h4>Оформление заказа · ${fmt(total)}</h4>
      <div class="field" id="fName">
        <label for="orderName">Имя</label>
        <input type="text" id="orderName" placeholder="Как к вам обращаться" autocomplete="name">
        <span class="err">Укажите имя</span>
      </div>
      <div class="field" id="fPhone">
        <label for="orderPhone">Телефон</label>
        <input type="tel" id="orderPhone" placeholder="+7 ___ ___-__-__" autocomplete="tel">
        <span class="err">Укажите телефон</span>
      </div>
      <div class="field" id="fAddress">
        <label for="orderAddress">Адрес доставки</label>
        <input type="text" id="orderAddress" placeholder="Город, улица, дом, квартира" autocomplete="street-address">
        <span class="err">Укажите адрес доставки</span>
      </div>
      <label class="consent" id="consentWrap">
        <input type="checkbox" id="consent">
        <span>Соглашаюсь с обработкой персональных данных</span>
      </label>
      <button class="checkout-btn" type="submit">Отправить заказ</button>
    </form>`;
}

function bindCheckoutForm(total) {
  byId('backToCart').addEventListener('click', e => {
    e.preventDefault();
    drawerView = 'cart';
    renderCart();
  });
  byId('orderForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = byId('orderName');
    const phone = byId('orderPhone');
    const address = byId('orderAddress');
    const consent = byId('consent');
    let ok = true;

    const check = (input, fieldId) => {
      const empty = !input.value.trim();
      input.classList.toggle('invalid', empty);
      byId(fieldId).classList.toggle('invalid', empty);
      if (empty) ok = false;
    };
    check(name, 'fName');
    check(phone, 'fPhone');
    check(address, 'fAddress');

    const consentWrap = byId('consentWrap');
    consentWrap.classList.toggle('invalid', !consent.checked);
    if (!consent.checked) ok = false;

    if (!ok) {
      showToast('Заполните выделенные поля и отметьте согласие');
      return;
    }

    const orderNum = 'КР-' + Math.floor(1000 + Math.random() * 9000);
    cart = {};
    saveCart();
    updateBadge();
    drawerView = 'success';
    drawerBody.innerHTML = `
      <div class="order-success">
        <div class="ok-circle">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
        </div>
        <h4>Спасибо, ${name.value.trim()}!</h4>
        <div class="order-num">Заказ ${orderNum}</div>
        <p>Мы свяжемся с вами по телефону ${phone.value.trim()}, чтобы подтвердить детали доставки.</p>
        <div class="demo-note">Это демо-магазин — реальный заказ не создан, никакие данные никуда не отправляются.</div>
      </div>`;
    drawerFoot.innerHTML = `
      <button class="checkout-btn" id="successClose">Продолжить покупки</button>`;
    byId('successClose').addEventListener('click', () => {
      closeCart();
      drawerView = 'cart';
      renderCart();
    });
  });
}

// ---------- Шапка: липкость, бургер ----------
const header = byId('header');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const burger = byId('burger');
const nav = byId('nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  burger.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}));

// ---------- Подписка ----------
byId('subscribeForm').addEventListener('submit', e => {
  e.preventDefault();
  const input = byId('subscribeEmail');
  const email = input.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  input.classList.toggle('error', !valid);
  if (!valid) { showToast('Проверьте адрес электронной почты'); return; }
  e.target.outerHTML = `
    <div class="subscribe-ok">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7FBF9A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
      Готово! Подтверждение подписки отправлено на ${email}
    </div>`;
});

// ---------- Старт ----------
renderProducts();
updateBadge();
renderCart();
