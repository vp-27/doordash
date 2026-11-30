const stages = [
  {
    id: 'current',
    label: 'Current experience',
    title: 'You choose the stores',
    description: 'Browse by store and add what you need. If ShopRite is running low on bananas, you can choose another store.',
    flow: [['ShopRite', 'Starting store'], ['Bananas', 'Stockout risk'], ['Customer', 'Finds a backup']],
  },
  {
    id: 'phase-1',
    label: 'Phase 1 (short term)',
    title: 'Plan the whole basket',
    description: 'Start with one store. When an item is at risk, DoorDash proposes a nearby backup before checkout if the extra stop makes economic sense.',
    flow: [['Connect stores', 'Check availability'], ['Plan the basket', 'Ask for approval'], ['Coordinate delivery', 'Check added cost']],
  },
  {
    id: 'phase-2',
    label: 'Phase 2 (long term)',
    title: 'Stock what keeps running out',
    description: 'Use recurring stockouts, neighborhood demand and delivery costs from the pilot to decide what DashMart should stock and where expansion could pay off.',
    flow: [['Identify gaps', 'Months 1–3'], ['Evaluate sites', 'Months 4–8'], ['Guide expansion', 'Months 9–12']],
  },
  {
    id: 'alternatives',
    label: 'Compare alternatives',
  },
];

const alternatives = {
  auto: {
    title: 'Auto-route the basket',
    benefit: 'DoorDash chooses the stores for the whole basket, so checkout has fewer decisions.',
    risk: 'Customers lose their choice of store and may miss loyalty rewards or a preferred grocer. They also lose the chance to decline an extra stop or longer delivery estimate.',
    flow: [['Basket', 'Same items'], ['DoorDash', 'Chooses stores'], ['Checkout', 'Automatic route']],
  },
  warehouse: {
    title: 'Expand DashMart first',
    benefit: 'DoorDash gains direct control over inventory and can fulfill more orders from one location.',
    risk: 'DoorDash commits to facilities, staffing, and inventory before it knows which neighborhoods and products have sustained demand.',
    flow: [['DashMart', 'Inventory first'], ['Basket', 'Single location'], ['DoorDash', 'Funds expansion']],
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
const defaultCart = { bread: 1, milk: 1 };
const initialStage = new URLSearchParams(location.search).get('stage');
let stage = Math.max(0, stages.findIndex(scenario => scenario.id === initialStage));
let lastPhase = stage === 3 ? 0 : stage;
let cart = { ...defaultCart };
let decisions = {};
let chosenStores = {};
let alternative = 'auto';
let stockout = 'refund';
let activeQuery = '';
let searchTimer;

const scenarioNav = document.querySelector('.scenarios');
const phaseSlider = document.querySelector('#phase-slider');
const compareButton = document.querySelector('.alternatives-button');
const alternativeChoices = document.querySelector('#alternative-choices');
const hero = document.querySelector('#hero');
const products = document.querySelector('#products');
const basket = document.querySelector('#basket');
const search = document.querySelector('#search');
const comparison = document.querySelector('#comparison');
const checkout = document.querySelector('#checkout');
const announcer = document.querySelector('#announcer');
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const formatPrice = cents => money.format(cents / 100);
const delivery = 299;
const storeLogo = store => `<img src="./assets/stores/${store.toLowerCase()}.webp" class="store-logo" alt="" width="43" height="43">`;

function defaultStore(item) {
  return storeNames.find(store => stores[store].stock.includes(item));
}

function deliveryEstimate(sources) {
  if (sources.size <= 1) return '25–35 min';
  if (sources.size === 2) return sources.has('DashMart') ? '30–40 min' : '35–45 min';
  return sources.size === 3 ? '40–50 min' : '45–55 min';
}

function selectedStore(item) {
  const store = chosenStores[item];
  const pilot = stage === 2 && store === 'DashMart' && item === 'bananas';
  return pilot || stores[store]?.stock.includes(item) ? store : defaultStore(item);
}

function getPlan() {
  const id = stages[stage].id;
  const decision = decisions[id];
  const automatic = stage === 3 && alternative === 'auto';
  const warehouseFirst = stage === 3 && !automatic;
  const requested = Boolean(cart.bananas);
  const backup = stage === 2 ? 'DashMart' : 'Costco';
  const storeFor = warehouseFirst ? () => 'DashMart' : automatic ? defaultStore : selectedStore;
  const originalStore = storeFor('bananas');
  const atRisk = requested && originalStore === 'ShopRite' && !automatic;
  const pending = atRisk && (stage === 1 || stage === 2) && !decision;
  const rerouted = requested && (automatic || (atRisk && decision === 'backup'));
  const source = rerouted ? backup : atRisk ? '' : originalStore;
  const sources = new Set(items.filter(item => cart[item.id] && item.id !== 'bananas').map(item => storeFor(item.id)));
  const addsStop = pending && sources.size > 0 && !sources.has(backup);
  const proposedEta = deliveryEstimate(new Set([...sources, backup]));
  if (requested && source) sources.add(source);
  const eta = deliveryEstimate(sources);
  return { backup, requested, pending, source, sources, eta, proposedEta, warehouseFirst, automatic, addsStop, rerouted, atRisk, originalStore, storeFor };
}

function renderScenario() {
  const scenario = stages[stage];
  const comparing = stage === 3;
  const view = comparing ? alternatives[alternative] : scenario;
  phaseSlider.value = lastPhase;
  phaseSlider.setAttribute('aria-valuetext', stages[lastPhase].label);
  phaseSlider.parentElement.style.setProperty('--phase-progress', `${lastPhase * 50}%`);
  scenarioNav.dataset.view = scenario.id;
  compareButton.setAttribute('aria-expanded', String(comparing));
  alternativeChoices.hidden = !comparing;

  scenarioNav.querySelectorAll('.phase-choices [data-stage]').forEach(button => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.stage) === stage));
  });
  alternativeChoices.querySelectorAll('[data-alternative]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.alternative === alternative));
  });

  hero.dataset.phase = scenario.id;
  hero.innerHTML = `
    <div>
      <h2 id="hero-title">${view.title}</h2>
      ${comparing ? `<dl class="alternative-tradeoffs">
        <div><dt>Benefit</dt><dd>${view.benefit}</dd></div>
        <div><dt>Risk</dt><dd>${view.risk}</dd></div>
      </dl>` : `<p>${view.description}</p>`}
    </div>
    <div class="hero-visual">
      <div class="flow">
        ${view.flow.map(([title, label]) => `<div class="flow-item"><small>${label}</small><strong>${title}</strong></div>`).join('<span class="flow-link" aria-hidden="true"></span>')}
      </div>
    </div>
  `;
}

function renderProduct(item, store, plan) {
  const quantity = cart[item.id] || 0;
  const bananaBunch = item.id === 'bananas';
  const isRisk = bananaBunch && store === 'ShopRite';
  const selectedStore = bananaBunch ? plan.source || plan.originalStore : plan.storeFor(item.id);
  const selected = quantity > 0 && selectedStore === store;
  const stockLabel = isRisk ? 'Low stock' : plan.automatic && bananaBunch ? 'Auto-assigned to Costco' : 'In stock';
  const photo = item.storePhotos?.[store] || item.photo || `shoprite-${item.id}`;
  const itemAttributes = `data-item="${item.id}" data-store="${store}"`;
  return `
    <article class="product">
      <div class="product-photo">
        <img src="./assets/products/${item.bucket || item.id}/${photo}-cutout.webp" alt="">
        ${!quantity || selected ? `<div class="quantity">
          ${selected ? `<button type="button" data-action="remove" ${itemAttributes} aria-label="Remove one ${item.name}">−</button><span>${quantity}</span>` : ''}
          <button type="button" data-action="add" ${itemAttributes} aria-label="Add ${item.name} from ${store}" ${quantity >= 9 ? 'disabled' : ''}>+</button>
        </div>` : `
          <button type="button" class="source-button" data-action="select-source" ${itemAttributes}
            aria-label="Choose ${store} for ${item.name}">Choose</button>`}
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
      <div class="products">${combined.map(item => renderProduct(item, item.id === 'bananas' ? 'Costco' : plan.storeFor(item.id), plan)).join('')}</div>
    </section>` : empty;
    return;
  }
  if (plan.warehouseFirst) {
    products.innerHTML = renderShelf('DashMart', 'Warehouse-first assortment · 25–35 min', query ? matchingItems : defaultItems, plan) || empty;
    return;
  }
  products.innerHTML = storeNames.map(store => {
    const { featured, stock, label } = stores[store];
    const listed = query ? stock : featured;
    const pilot = stage === 2 && store === 'DashMart';
    const catalog = pilot ? ['bananas', ...listed] : listed;
    return renderShelf(store, pilot ? 'Pilot inventory · Banana bunch added' : label, catalog.filter(id => matchIds.has(id)).map(id => itemById[id]), plan);
  }).join('') || empty;
}

function renderComparison() {
  if (stage === 1) {
    comparison.innerHTML = `<div class="comparison">
      <h3>When to add a stop</h3>
      <p>Pilot in dense zones. Check whether better fill rates and fewer refunds outweigh extra shopping time and driving costs.</p>
    </div>`;
  } else if (stage === 2) {
    comparison.innerHTML = `<div class="comparison">
      <h3>How the pilot guides expansion</h3>
      <p>Months 1–3: log missing items and extra delivery costs. Months 4–8: evaluate high-demand areas. Months 9–12: prioritize inventory and sites that meet reliability and profitability targets.</p>
    </div>`;
  } else {
    comparison.replaceChildren();
  }
}

function getBasket(plan) {
  const rows = items.filter(item => cart[item.id]).map(item => {
    const available = item.id !== 'bananas' || Boolean(plan.source);
    const store = item.id === 'bananas'
      ? plan.source || plan.originalStore
      : plan.storeFor(item.id);
    return { ...item, quantity: cart[item.id], available, store };
  });
  const quantity = rows.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = rows.reduce((sum, item) => sum + (item.available ? item.price * item.quantity : 0), 0);
  return { rows, quantity, subtotal };
}

function renderRows(rows, plan, editable = false) {
  return rows.map(item => {
    const proposed = plan.pending && item.id === 'bananas';
    const store = name => `<span class="line-store">${storeLogo(name)}${name}</span>`;
    return `
      <li class="line-item" ${proposed ? 'data-proposed' : ''}>
        <div class="line-details">
          <span>${item.quantity} × ${item.name}</span>
          <small class="line-sources">${store(item.store)}
            ${proposed ? `<span class="sr-only">proposed move to</span><span class="source-arrow" aria-hidden="true">→</span>${store(plan.backup)}` : ''}
          </small>
        </div>
        <div class="line-controls">
          ${item.available || proposed
            ? `<b>${formatPrice(item.price * item.quantity)}</b>`
            : '<b data-risk>Low stock</b>'}
          ${editable ? `<button type="button" class="cart-remove" data-action="remove" data-item="${item.id}" aria-label="Remove one ${item.name}">−</button>` : ''}
        </div>
      </li>`;
  }).join('');
}

function routeMessage(plan) {
  if (plan.warehouseFirst) return {
    tone: 'good', title: 'Fulfilled entirely by DashMart',
    body: 'This example assumes a fully stocked location opened before any basket pilot.',
  };
  if (!plan.requested) return {
    tone: 'good', title: plan.sources.size > 1 ? 'Multi-store basket' : 'Your shopping plan',
    body: 'Add the banana bunch to compare what happens when ShopRite runs low.',
  };
  if (plan.pending) return {
    tone: 'suggestion', title: plan.addsStop ? `Add a ${plan.backup} stop?` : `Get bananas from ${plan.backup}?`,
    body: stage === 2
      ? 'This pilot location stocks bananas based on recurring stockouts. Approve DashMart as the source for bananas.'
      : 'ShopRite may run out. Costco has the same bunch. Approve Costco as the source before checkout.',
  };
  if (plan.rerouted) return {
    tone: stage === 3 ? 'warn' : 'good',
    title: stage === 3 ? 'Assigned automatically' : `Bananas from ${plan.backup}`,
    body: stage === 3
      ? `DoorDash chose Costco for the bananas and will match a shopper.${plan.sources.size > 1 ? ' The plan includes multiple stops.' : ''}`
      : `You approved ${plan.backup} as the source. The rest of the basket keeps its selected stores.`,
  };
  if (!plan.atRisk) return {
    tone: 'good', title: `Bananas from ${plan.source}`,
    body: 'The banana bunch is available at your selected store.',
  };
  return {
    tone: 'warn', title: 'Bananas may be unavailable',
    body: 'Keep your substitution preference for ShopRite. You can also skip the item if it runs out.',
  };
}

function renderBasket() {
  const plan = getPlan();
  const { rows, quantity, subtotal } = getBasket(plan);
  const message = routeMessage(plan);
  document.querySelector('#cart-count').textContent = quantity;
  const sourceCount = plan.sources.size || 1;
  const proposed = plan.pending ? (plan.addsStop ? 'Extra stop proposed' : 'Store change proposed') : `${sourceCount} ${sourceCount === 1 ? 'store' : 'stores'}`;
  const eta = plan.pending ? `${plan.proposedEta} if approved` : plan.eta;
  const estimatedSubtotal = subtotal + (plan.pending ? cart.bananas * itemById.bananas.price : 0);
  basket.innerHTML = `
    <div class="basket-head"><h2 id="basket-title">Your cart</h2><span>${quantity} ${quantity === 1 ? 'item' : 'items'}</span></div>
    ${quantity ? `<div class="basket-meta"><span>${proposed}</span><strong>${eta}</strong></div>` : ''}
    <ul class="line-items">${rows.length ? renderRows(rows, plan, true) : '<li class="line-item">Add groceries to start your basket.</li>'}</ul>
    <div class="route" data-tone="${message.tone}">
      <h3>${message.title}</h3><p>${message.body}</p>
      ${plan.atRisk && !plan.pending && (stage === 1 || stage === 2)
        ? '<button type="button" class="text-button" data-action="change-plan">Change plan</button>'
        : ''}
    </div>
    <div class="basket-total"><span>${plan.pending ? 'Items subtotal if approved' : 'Estimated items subtotal'}</span><strong>${formatPrice(estimatedSubtotal)}</strong></div>
    <div class="basket-actions">
      ${plan.pending
        ? '<button type="button" class="button secondary" data-action="decline">Keep ShopRite</button><button type="button" class="button" data-action="approve">Approve plan</button>'
        : `<button type="button" class="button" data-action="checkout" ${subtotal ? '' : 'disabled'}>Review checkout</button>`}
    </div>`;
}

function render() {
  renderScenario();
  renderProducts();
  renderComparison();
  renderBasket();
}

function changeStage(next) {
  stage = next;
  if (stage !== 3) lastPhase = stage;
  const url = new URL(location.href);
  if (stage === 0) url.searchParams.delete('stage');
  else url.searchParams.set('stage', stages[stage].id);
  if (location.protocol !== 'file:') history.replaceState(null, '', url);
  render();
  announcer.textContent = stage === 3 ? alternatives[alternative].title : stages[stage].label;
}

function renderCheckout(confirmed = false) {
  const plan = getPlan();
  const { rows, subtotal } = getBasket(plan);
  const unresolved = plan.requested && !plan.source;
  checkout.innerHTML = `
    <header><h2 id="checkout-title">${confirmed ? 'Demo order confirmed' : 'Review demo order'}</h2>
      <button type="button" class="close" data-action="close" aria-label="Close checkout" autofocus>×</button>
    </header>
    <p>${confirmed ? 'This was a classroom simulation.' : 'Estimated delivery ' + plan.eta + '. This is a simulated order.'}</p>
    <ul class="line-items">
      ${renderRows(rows, plan)}
      <li class="line-item"><span>Illustrative delivery fee</span><b>${formatPrice(delivery)}</b></li>
    </ul>
    ${unresolved && !confirmed ? `
      <div class="route" data-tone="warn"><h3>If bananas run out at ShopRite</h3>
        <fieldset class="choice-list">
          <legend class="sr-only">Substitution preference</legend>
          <label class="choice"><input type="radio" name="stockout" value="refund" ${stockout === 'refund' ? 'checked' : ''}> Refund item</label>
          <label class="choice"><input type="radio" name="stockout" value="contact" ${stockout === 'contact' ? 'checked' : ''}> Contact me</label>
        </fieldset>
      </div>` : ''}
    ${unresolved && confirmed ? `<p>Banana stockout preference: ${stockout === 'refund' ? 'refund item' : 'contact me'}.</p>` : ''}
    <div class="basket-total"><span>Estimated demo total</span><strong>${formatPrice(subtotal + delivery)}</strong></div>
    <button type="button" class="button" data-action="${confirmed ? 'close' : 'confirm'}">${confirmed ? 'Done' : 'Place demo order'}</button>`;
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

document.querySelector('.sidebar').addEventListener('click', event => {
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
  if (!button) return;
  const { stage: nextStage, alternative: nextAlternative } = button.dataset;
  if (nextAlternative) {
    alternative = nextAlternative;
    render();
    announcer.textContent = alternatives[alternative].title;
  } else if (nextStage !== undefined) {
    const next = Number(nextStage);
    changeStage(stage === 3 && next === 3 ? lastPhase : next);
  }
});
document.querySelector('#reset').addEventListener('click', () => {
  cart = { ...defaultCart };
  decisions = {};
  chosenStores = {};
  alternative = 'auto';
  stockout = 'refund';
  clearSearch();
  changeStage(0);
  announcer.textContent = 'Demo reset to the current experience.';
});
checkout.addEventListener('change', event => {
  if (event.target.name === 'stockout') stockout = event.target.value;
});

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, item, store } = button.dataset;
  const id = stages[stage].id;
  if (action === 'checkout') {
    renderCheckout();
    checkout.showModal();
    return;
  }
  if (action === 'confirm') {
    renderCheckout(true);
    checkout.querySelector('[data-action="close"]').focus();
    return;
  }
  if (action === 'close') {
    checkout.close();
    return;
  }

  if (action === 'add' || action === 'remove') {
    const inCart = basket.contains(button);
    if (stage !== 3 && action === 'add' && !cart[item]) chosenStores[item] = store;
    cart[item] = (cart[item] || 0) + (action === 'add' ? 1 : -1);
    if (cart[item] === 0) {
      delete chosenStores[item];
      if (item === 'bananas') decisions = {};
    }
    announcer.textContent = `${itemById[item].name}, ${cart[item]} in cart.`;
    render();
    if (inCart) {
      const remaining = basket.querySelector(`[data-action="remove"][data-item="${item}"]`)
        || basket.querySelector('[data-action="remove"]')
        || document.querySelector('.cart-jump');
      remaining.focus({ preventScroll: true });
      return;
    }
    const card = `[data-item="${item}"][data-store="${store}"]`;
    const active = products.querySelector(`[data-action="${action}"]${card}:enabled`);
    const fallback = action === 'add' ? 'remove' : 'add';
    (active || products.querySelector(`[data-action="${fallback}"]${card}:enabled`))?.focus({ preventScroll: true });
    return;
  }

  if (action === 'select-source') {
    chosenStores[item] = store;
    if (item === 'bananas') decisions = {};
    announcer.textContent = `${store} selected for ${itemById[item].name}.`;
    render();
    products.querySelector(`[data-action="remove"][data-item="${item}"][data-store="${store}"]`)?.focus({ preventScroll: true });
    return;
  }
  decisions[id] = { approve: 'backup', decline: 'primary', 'change-plan': '' }[action];
  announcer.textContent = routeMessage(getPlan()).title;
  render();
  const selector = action === 'change-plan' ? '[data-action="approve"]'
    : '[data-action="checkout"]:enabled';
  (document.querySelector(selector) || basket.querySelector('[data-action="change-plan"]'))?.focus();
});

render();
