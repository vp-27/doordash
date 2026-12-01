const stages = [
  {
    id: 'current',
    label: 'Current experience',
    title: 'You choose the stores',
    summary: [
      ['Shopping', 'Customers choose where to buy their items.'],
      ['Stockout risk', 'Low stock can mean a substitution or a partial refund.'],
    ],
  },
  {
    id: 'phase-1',
    label: 'Phase 1 (short term)',
    title: 'Plan the whole basket',
    steps: [
      ['Check inventory', 'Flag low-stock items.'],
      ['Propose a backup', 'Find the same item nearby.'],
      ['Get approval', 'Add the stop if the cost fits.'],
    ],
  },
  {
    id: 'phase-2',
    label: 'Phase 2 (long term)',
    title: 'Stock what keeps running out',
    steps: [
      ['Identify gaps', 'Track recurring stockouts and cost.', 'Months 1–3'],
      ['Evaluate sites', 'Check demand and site costs.', 'Months 4–8'],
      ['Guide expansion', 'Stock recurring gaps at DashMart.', 'Months 9–12'],
    ],
  },
  {
    id: 'alternatives',
    label: 'Compare alternatives',
  },
];

const alternatives = {
  auto: {
    title: 'Auto-route the basket',
    summary: [
      ['Benefit', 'DoorDash assigns the stores, so checkout has fewer decisions.'],
      ['Risk', 'Customers can lose store choice, loyalty rewards, and approval of extra stops.'],
    ],
  },
  warehouse: {
    title: 'Expand DashMart first',
    summary: [
      ['Benefit', 'DashMart gives DoorDash more control over inventory and fulfillment.'],
      ['Risk', 'Leases, staffing, and inventory costs come before proof of repeat demand.'],
    ],
  },
};

const items = [
  { id: 'bananas', name: 'Banana bunch', price: 189, size: '1 bunch', keywords: 'bananas produce fruit', storePhotos: { Costco: 'costco-bananas', DashMart: 'dashmart-bananas' } },
  { id: 'strawberries', name: 'Strawberries', price: 449, size: '1 lb', keywords: 'berries produce fruit' },
  { id: 'bread', name: 'Sourdough loaf', price: 549, size: '1 loaf', keywords: 'bread bakery' },
  { id: 'milk', name: 'Organic Valley Whole Milk', price: 579, size: '64 fl oz', keywords: 'milk dairy gallon' },
  { id: 'organic-bananas', name: 'Organic banana bunch', price: 249, size: '1 bunch', keywords: 'banana bananas produce fruit', bucket: 'bananas', photo: 'organic-bananas' },
  { id: 'single-banana', name: 'Single banana', price: 39, size: '1 each', keywords: 'banana bananas produce fruit', bucket: 'bananas', photo: 'single-banana' },
  { id: 'lehigh-milk', name: 'Lehigh Valley Reduced Fat Milk', price: 339, size: '16 fl oz', keywords: 'milk dairy 2%', bucket: 'milk', photo: 'lehigh-milk' },
  { id: 'fairlife-milk', name: 'Fairlife 2% Ultra-Filtered Milk', price: 419, size: '14 fl oz', keywords: 'milk dairy reduced fat', bucket: 'milk', photo: 'fairlife-milk' },
  { id: 'red-apple', name: 'Red apple', price: 99, size: '1 each', keywords: 'apples produce fruit', bucket: 'apples', photo: 'red-apple' },
  { id: 'pink-apple', name: 'Pink apple', price: 119, size: '1 each', keywords: 'apples produce fruit', bucket: 'apples', photo: 'pink-apple' },
  { id: 'granny-smith', name: 'Granny Smith apples', price: 499, size: '3 lb bag', keywords: 'green apple produce fruit', bucket: 'apples', photo: 'granny-smith' },
  { id: 'green-banana', name: 'Green banana', price: 49, size: '1 each', keywords: 'bananas produce fruit', bucket: 'bananas', photo: 'green-banana' },
  { id: 'plantain', name: 'Green plantain', price: 79, size: '1 each', keywords: 'banana bananas produce fruit', bucket: 'bananas', photo: 'plantain' },
  { id: 'italian-bread', name: 'Maier’s Italian Bread', price: 379, size: '20 oz', keywords: 'loaf sliced bakery', bucket: 'bread', photo: 'italian-bread' },
];
const stores = {
  ShopRite: {
    label: 'Starting store · 25–35 min',
    stock: ['bananas', 'organic-bananas', 'single-banana', 'plantain', 'strawberries', 'bread', 'milk', 'red-apple', 'pink-apple', 'lehigh-milk', 'italian-bread'],
    featured: ['bananas', 'strawberries', 'bread', 'milk', 'red-apple'],
  },
  Costco: {
    label: 'Nearby warehouse · 30–40 min',
    stock: ['organic-bananas', 'bananas', 'plantain', 'green-banana', 'milk', 'fairlife-milk', 'red-apple', 'strawberries', 'bread'],
    featured: ['organic-bananas', 'milk', 'red-apple', 'bananas', 'fairlife-milk'],
  },
  ACME: {
    label: 'Nearby grocery · 25–35 min',
    stock: ['single-banana', 'green-banana', 'bananas', 'organic-bananas', 'granny-smith', 'pink-apple', 'lehigh-milk', 'italian-bread'],
    featured: ['single-banana', 'granny-smith', 'italian-bread', 'lehigh-milk', 'pink-apple'],
  },
  DashMart: {
    label: 'DoorDash-managed store · 20–30 min',
    stock: ['green-banana', 'single-banana', 'organic-bananas', 'pink-apple', 'fairlife-milk', 'strawberries', 'bread'],
    featured: ['organic-bananas', 'pink-apple', 'fairlife-milk', 'strawberries'],
  },
};
const storeNames = Object.keys(stores);
const itemById = Object.fromEntries(items.map(item => [item.id, item]));
const defaultCart = { bread: 1, milk: 1, bananas: 1 };
const pageParams = new URLSearchParams(location.search);
const initialStage = pageParams.get('stage');
let stage = Math.max(0, stages.findIndex(scenario => scenario.id === initialStage));
let lastPhase = stage === 3 ? 0 : stage;
let sharedDraft = createDraft(defaultCart);
const viewDrafts = new Map();
let alternative = stage === 3 && pageParams.get('alternative') === 'warehouse' ? 'warehouse' : 'auto';
let activeQuery = '';
let searchTimer;
let orderTimer;

const scenarioNav = document.querySelector('.scenarios');
const phaseSlider = document.querySelector('#phase-slider');
const storefront = document.querySelector('#storefront');
const storeNav = document.querySelector('#store-nav');
const hero = document.querySelector('#hero');
const products = document.querySelector('#products');
const basket = document.querySelector('#basket');
const search = document.querySelector('#search');
const announcer = document.querySelector('#announcer');
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const formatPrice = cents => money.format(cents / 100);
const storeLogo = store => `<img src="./assets/stores/${store.toLowerCase()}.webp" class="store-logo" alt="" width="43" height="43">`;

storefront.toggleAttribute('data-capture', pageParams.get('capture') === '1');

function createDraft(contents = {}) {
  return { cart: { ...contents }, decisions: {}, chosenStores: {}, autoStores: {}, placed: false };
}

function viewKey() {
  return stage === 3 ? `alternatives:${alternative}` : stages[stage].id;
}

function getDraft() {
  return viewDrafts.get(viewKey()) ?? sharedDraft;
}

function defaultStore(item) {
  return storeNames.find(store => stores[store].stock.includes(item));
}

function automaticCandidates(item) {
  return storeNames.filter(store => stores[store].stock.includes(item) && (item !== 'bananas' || store !== 'ShopRite'));
}

function assignAutomaticStores({ cart, autoStores }) {
  const inCart = items.filter(item => cart[item.id]);
  const used = new Set(inCart.map(item => autoStores[item.id]).filter(Boolean));
  // Assign the items with the fewest choices first to leave room for a mix of stores.
  const unassigned = inCart.filter(item => !autoStores[item.id])
    .map(item => ({ id: item.id, candidates: automaticCandidates(item.id) }))
    .sort((a, b) => a.candidates.length - b.candidates.length);
  for (const { id, candidates } of unassigned) {
    const unused = candidates.filter(store => !used.has(store));
    const choices = unused.length ? unused : candidates;
    const store = choices[Math.floor(Math.random() * choices.length)];
    autoStores[id] = store;
    used.add(store);
  }
}

function deliveryEstimate(sources) {
  if (sources.size <= 1) return '25–35 min';
  if (sources.size === 2) return sources.has('DashMart') ? '30–40 min' : '35–45 min';
  return sources.size === 3 ? '40–50 min' : '45–55 min';
}

function selectedStore(item, chosenStores) {
  const store = chosenStores[item];
  const pilot = stage === 2 && store === 'DashMart' && item === 'bananas';
  return pilot || stores[store]?.stock.includes(item) ? store : defaultStore(item);
}

function getPlan() {
  const draft = getDraft();
  const { cart, decisions, chosenStores, autoStores } = draft;
  const id = stages[stage].id;
  const decision = decisions[id];
  const automatic = stage === 3 && alternative === 'auto';
  const warehouseFirst = stage === 3 && !automatic;
  const requested = Boolean(cart.bananas);
  const backup = stage === 2 ? 'DashMart' : 'Costco';
  if (automatic) assignAutomaticStores(draft);
  const storeFor = warehouseFirst ? () => 'DashMart'
    : automatic ? item => autoStores[item] ?? automaticCandidates(item)[0]
      : item => selectedStore(item, chosenStores);
  const originalStore = storeFor('bananas');
  const atRisk = requested && originalStore === 'ShopRite' && !automatic;
  const pending = atRisk && (stage === 1 || stage === 2) && !decision;
  const approved = atRisk && decision === 'backup';
  const source = approved ? backup : atRisk ? '' : originalStore;
  const sources = new Set(items.filter(item => cart[item.id] && item.id !== 'bananas').map(item => storeFor(item.id)));
  const proposedEta = deliveryEstimate(new Set([...sources, backup]));
  if (requested && source) sources.add(source);
  const eta = deliveryEstimate(sources);
  return { backup, pending, approved, source, eta, proposedEta, warehouseFirst, automatic, originalStore, storeFor };
}

function renderScenario() {
  const scenario = stages[stage];
  const comparing = stage === 3;
  const view = comparing ? alternatives[alternative] : scenario;
  phaseSlider.value = lastPhase;
  phaseSlider.setAttribute('aria-valuetext', stages[lastPhase].label);
  phaseSlider.parentElement.style.setProperty('--phase-progress', `${lastPhase * 50}%`);
  scenarioNav.dataset.view = scenario.id;

  scenarioNav.querySelectorAll('.phase-choices [data-stage]').forEach(button => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.stage) === stage));
  });
  scenarioNav.querySelectorAll('[data-alternative]').forEach(button => {
    button.setAttribute('aria-pressed', String(comparing && button.dataset.alternative === alternative));
  });

  const details = view.steps
    ? `<ol class="view-steps" aria-label="Phase steps">
      ${view.steps.map(([title, detail, timing]) => `<li>
        ${timing ? `<span class="step-timing">${timing}</span>` : ''}
        <strong>${title}</strong><span>${detail}</span>
      </li>`).join('')}
    </ol>`
    : `<dl class="view-facts">
      ${view.summary.map(([label, detail]) => `<div><dt>${label}</dt><dd>${detail}</dd></div>`).join('')}
    </dl>`;
  hero.innerHTML = `
    <h2 id="hero-title" class="view-badge">${view.title}</h2>
    ${details}
  `;
}

function renderProduct(item, store, plan) {
  const quantity = getDraft().cart[item.id] || 0;
  const bananaBunch = item.id === 'bananas';
  const isRisk = bananaBunch && store === 'ShopRite';
  const selectedStore = bananaBunch ? plan.source || plan.originalStore : plan.storeFor(item.id);
  const selected = quantity > 0 && selectedStore === store;
  const stockLabel = isRisk ? 'Low stock' : plan.automatic && selected ? `Assigned to ${store}` : 'In stock';
  const photo = item.storePhotos?.[store] || item.photo || `shoprite-${item.id}`;
  const itemAttributes = `data-item="${item.id}" data-store="${store}"`;
  const addLabel = plan.automatic ? `Add ${item.name} to cart` : `Add ${item.name} from ${store}`;
  return `
    <article class="product">
      <div class="product-photo">
        <img src="./assets/products/${item.bucket || item.id}/${photo}-cutout.webp" alt="">
        ${!quantity || selected ? `<div class="quantity">
          ${selected ? `<button type="button" data-action="remove" ${itemAttributes} aria-label="Remove one ${item.name}" ${orderTimer ? 'disabled' : ''}>−</button><span>${quantity}</span>` : ''}
          <button type="button" data-action="add" ${itemAttributes} aria-label="${addLabel}" ${quantity >= 9 || orderTimer ? 'disabled' : ''}>+</button>
        </div>` : `
          <button type="button" class="source-button" data-action="select-source" ${itemAttributes}
            aria-label="Choose ${store} for ${item.name}" ${orderTimer ? 'disabled' : ''}>Choose</button>`}
      </div>
      <div class="product-info">
        <div class="product-price">${formatPrice(item.price)}</div>
        <h4>${item.name}</h4>
        <p class="size">${item.size}</p>
        <p class="stock" ${isRisk ? 'data-risk' : ''}>${stockLabel}</p>
      </div>
    </article>`;
}

function renderShelf(store, subtitle, matches, plan) {
  if (!matches.length) return '';
  return `<section class="shelf" aria-label="${store} results">
    <div class="shelf-heading">${storeLogo(store)}<div><h3>${store}</h3><p>${subtitle}</p></div></div>
    <div class="products">${matches.map(item => renderProduct(item, store, plan)).join('')}</div>
  </section>`;
}

function renderProducts() {
  if (searchTimer) return;
  products.setAttribute('aria-busy', 'false');
  const query = activeQuery;
  const plan = getPlan();
  const matchingItems = query ? items.filter(item => (item.name + ' ' + item.keywords).toLowerCase().includes(query)) : items;
  const matchIds = new Set(matchingItems.map(item => item.id));
  const defaultItems = stores.ShopRite.featured.map(id => itemById[id]);
  const empty = '<p class="empty">No matches. Try bananas, milk, apples, bread or strawberries.</p>';
  if (plan.automatic) {
    const combined = query ? matchingItems : defaultItems;
    products.innerHTML = combined.length ? `<section class="shelf" aria-label="Automatic grocery results">
      <div class="shelf-heading"><div><h3>Grocery results</h3><p>DoorDash assigns each item to a store</p></div></div>
      <div class="products">${combined.map(item => renderProduct(item, plan.storeFor(item.id), plan)).join('')}</div>
    </section>` : empty;
    return;
  }
  if (plan.warehouseFirst) {
    products.innerHTML = renderShelf('DashMart', 'Warehouse-first assortment · 25–35 min', query ? matchingItems : defaultItems, plan) || empty;
    return;
  }
  const shelfOrder = stage === 2 ? ['DashMart', ...storeNames.filter(store => store !== 'DashMart')] : storeNames;
  products.innerHTML = shelfOrder.map(store => {
    const { featured, stock, label } = stores[store];
    const listed = query ? stock : featured;
    const pilot = stage === 2 && store === 'DashMart';
    const catalog = pilot ? ['bananas', ...listed] : listed;
    return renderShelf(store, pilot ? 'Pilot inventory · Banana bunch added' : label, catalog.filter(id => matchIds.has(id)).map(id => itemById[id]), plan);
  }).join('') || empty;
}

function getBasket(plan) {
  const { cart } = getDraft();
  const rows = items.filter(item => cart[item.id]).map(item => {
    const available = item.id !== 'bananas' || Boolean(plan.source);
    const store = item.id === 'bananas'
      ? plan.source || plan.originalStore
      : plan.storeFor(item.id);
    return { ...item, quantity: cart[item.id], available, store };
  });
  const quantity = rows.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = rows.reduce((sum, item) => sum + (item.available ? item.price * item.quantity : 0), 0);
  const requestedSubtotal = rows.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return { rows, quantity, subtotal, requestedSubtotal };
}

function renderRows(rows, plan) {
  return rows.map(item => {
    const proposed = plan.pending && item.id === 'bananas';
    const shortTermBackup = stage === 1 && item.id === 'bananas' && (proposed || plan.approved);
    const pilotStock = stage === 2 && item.id === 'bananas' && (proposed || item.store === 'DashMart');
    const store = name => `<span class="line-store">${storeLogo(name)}${name}</span>`;
    return `
      <li class="line-item" ${proposed ? 'data-proposed' : ''}>
        <div class="line-details">
          ${shortTermBackup ? `<strong class="cart-plan-title">${proposed ? 'Proactive backup plan' : 'Backup approved'}</strong>` : ''}
          <span>${item.quantity} × ${item.name}</span>
          <small class="line-sources">${store(item.store)}
            ${proposed ? `<span class="sr-only">proposed move to</span><span class="source-arrow" aria-hidden="true">→</span>${store(plan.backup)}` : ''}
          </small>
          ${shortTermBackup && proposed ? '<p class="cart-plan-detail">Dense-zone example · Within cost limit</p>' : ''}
          ${pilotStock ? '<span class="cart-badge pilot-badge">Stocked from pilot data</span>' : ''}
          ${!item.available && !proposed ? '<span class="cart-badge stock-badge">Low stock · substitution or refund possible</span>' : ''}
        </div>
        <div class="line-controls">
          <b>${formatPrice(item.price * item.quantity)}</b>
          <button type="button" class="cart-remove" data-action="remove" data-item="${item.id}" aria-label="Remove one ${item.name}" ${orderTimer ? 'disabled' : ''}>−</button>
        </div>
      </li>`;
  }).join('');
}

function renderBasket() {
  const { placed } = getDraft();
  const plan = getPlan();
  const { rows, quantity, subtotal, requestedSubtotal } = getBasket(plan);
  document.querySelector('#cart-count').textContent = quantity;
  const { pending } = plan;
  const eta = pending ? `${plan.proposedEta} if approved` : plan.eta;
  const heading = `<div class="basket-head"><h2 id="basket-title">Your cart</h2>${quantity ? `<span>${eta}</span>` : ''}</div>`;
  if (!quantity) {
    basket.innerHTML = heading + (placed ? `
      <div class="order-confirmation">
        <span class="order-check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></svg></span>
        <strong>Order placed</strong>
      </div>` : '<p class="basket-note">Your cart is empty.</p>');
    return;
  }
  basket.innerHTML = `
    ${heading}
    <ul class="line-items">${renderRows(rows, plan)}</ul>
    ${!pending && !plan.source
      ? `<p class="basket-note">${subtotal ? `Subtotal without bananas ${formatPrice(subtotal)}` : 'Choose another store to order the bananas.'}</p>`
      : ''}
    <div class="basket-total"><span>Items subtotal</span><strong>${formatPrice(requestedSubtotal)}</strong></div>
    <div class="basket-actions">
      ${pending
        ? '<button type="button" class="button secondary" data-action="decline">Keep ShopRite</button><button type="button" class="button" data-action="approve">Approve plan</button>'
        : `<button type="button" class="button order-button" data-action="place-order" ${orderTimer || !subtotal ? 'disabled' : ''} ${orderTimer ? 'aria-busy="true"' : ''}>
            ${orderTimer ? '<span class="spinner order-spinner" aria-hidden="true"></span>Placing order…' : 'Place order'}
          </button>`}
    </div>`;
}

function render() {
  renderScenario();
  renderProducts();
  renderBasket();
}

function changeStage(next) {
  if (orderTimer) {
    phaseSlider.value = lastPhase;
    return;
  }
  stage = next;
  if (stage !== 3) lastPhase = stage;
  else if (alternative === 'auto') getDraft().autoStores = {};
  const url = new URL(location.href);
  if (stage === 0) url.searchParams.delete('stage');
  else url.searchParams.set('stage', stages[stage].id);
  if (stage === 3 && alternative === 'warehouse') url.searchParams.set('alternative', 'warehouse');
  else url.searchParams.delete('alternative');
  if (location.protocol !== 'file:') history.replaceState(null, '', url);
  render();
  announcer.textContent = stage === 3 ? alternatives[alternative].title : stages[stage].label;
}

function placeOrder() {
  const plan = getPlan();
  if (plan.pending || !getBasket(plan).subtotal) return;
  const orderedView = viewKey();
  orderTimer = setTimeout(() => {
    orderTimer = undefined;
    // Clear this view's cart while the other views keep the shared demo basket.
    viewDrafts.set(orderedView, { ...createDraft(), placed: true });
    render();
    announcer.textContent = 'Order placed. Your cart is empty.';
  }, 650);
  render();
  basket.focus({ preventScroll: true });
  announcer.textContent = 'Placing order.';
}

document.querySelector('.search').addEventListener('submit', event => {
  event.preventDefault();
  const query = search.value.trim().toLowerCase();
  clearTimeout(searchTimer);
  products.setAttribute('aria-busy', 'true');
  products.innerHTML = '<p class="search-loading"><span class="spinner" aria-hidden="true"></span>Searching nearby stores…</p>';
  announcer.textContent = 'Searching nearby stores.';
  searchTimer = setTimeout(() => {
    searchTimer = undefined;
    activeQuery = query;
    renderProducts();
    announcer.textContent = activeQuery ? `Search results for ${activeQuery}.` : 'Showing grocery stores.';
  }, 450);
});

function clearSearch() {
  clearTimeout(searchTimer);
  searchTimer = undefined;
  activeQuery = '';
  search.value = '';
}

storeNav.addEventListener('click', event => {
  if (!event.target.closest('[data-show-groceries]')) return;
  clearSearch();
  renderProducts();
});
phaseSlider.addEventListener('input', () => changeStage(Number(phaseSlider.value)));
phaseSlider.addEventListener('click', () => {
  if (stage === 3) changeStage(Number(phaseSlider.value));
});
scenarioNav.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || orderTimer) return;
  const { stage: nextStage, alternative: nextAlternative } = button.dataset;
  if (nextAlternative) {
    alternative = nextAlternative;
    changeStage(3);
  } else if (nextStage !== undefined) {
    changeStage(Number(nextStage));
  }
});
document.querySelector('#reset').addEventListener('click', () => {
  clearTimeout(orderTimer);
  orderTimer = undefined;
  sharedDraft = createDraft(defaultCart);
  viewDrafts.clear();
  alternative = 'auto';
  clearSearch();
  changeStage(0);
  announcer.textContent = 'Demo reset to the current experience.';
});
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button || orderTimer) return;
  const { action, item, store } = button.dataset;
  if (action === 'place-order') {
    placeOrder();
    return;
  }

  const draft = getDraft();
  const { cart, chosenStores, autoStores } = draft;
  if (action === 'add' || action === 'remove') {
    const inCart = basket.contains(button);
    if (action === 'add') {
      draft.placed = false;
      if (stage !== 3 && !cart[item]) chosenStores[item] = store;
    }
    cart[item] = (cart[item] || 0) + (action === 'add' ? 1 : -1);
    if (cart[item] === 0) {
      delete chosenStores[item];
      delete autoStores[item];
      if (item === 'bananas') draft.decisions = {};
    }
    render();
    const automatic = stage === 3 && alternative === 'auto';
    const assignedStore = automatic ? autoStores[item] : undefined;
    announcer.textContent = `${itemById[item].name}, ${cart[item]} in cart.${assignedStore ? ` Assigned to ${assignedStore}.` : ''}`;
    if (inCart) {
      const remaining = basket.querySelector(`[data-action="remove"][data-item="${item}"]`)
        || basket.querySelector('[data-action="remove"]')
        || document.querySelector('.cart-jump');
      remaining.focus({ preventScroll: true });
      return;
    }
    const cardStore = automatic ? assignedStore ?? automaticCandidates(item)[0] : store;
    const card = `[data-item="${item}"][data-store="${cardStore}"]`;
    const active = products.querySelector(`[data-action="${action}"]${card}:enabled`);
    const fallback = action === 'add' ? 'remove' : 'add';
    (active || products.querySelector(`[data-action="${fallback}"]${card}:enabled`))?.focus({ preventScroll: true });
    return;
  }

  if (action === 'select-source') {
    chosenStores[item] = store;
    if (item === 'bananas') draft.decisions = {};
    announcer.textContent = `${store} selected for ${itemById[item].name}.`;
    render();
    products.querySelector(`[data-action="remove"][data-item="${item}"][data-store="${store}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (action === 'approve' || action === 'decline') {
    const plan = getPlan();
    if (!plan.pending) return;
    draft.decisions[stages[stage].id] = action === 'approve' ? 'backup' : 'primary';
    announcer.textContent = action === 'approve' ? `Bananas moved to ${plan.backup}.` : 'Kept ShopRite.';
    render();
    (basket.querySelector('[data-action="place-order"]:enabled') || basket).focus({ preventScroll: true });
  }
});

render();
