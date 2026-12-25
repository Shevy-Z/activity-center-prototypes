window.createProductSharing = function createProductSharing(ui) {
  'use strict';

  const {escapeHtml: esc, showToast, closeSheet} = window.SAFrontCommon;
  const {source} = window.SAFrontData;
  const {go, route, hashParam, mobileShell, render, reportShell, reportOwner, durationLabel} = ui;
  const {catalog, productPool} = window.SASharing;
  function checkSelection() {
    const pool = productPool(source);
    for (const id of selected) if (!pool.some(p=>p.id===id)) selected.delete(id);
    return pool;
  }
  const routes = ['sa-products','sa-product-qr','sa-product-list','product-list','product-detail','product-order','product-success'];
  const selected = new Set();
  let query = '';
  let quantity = 1;
  let selectionMode = 'sa-select';
  let expiryTimer;
  const storageKey = 'sa.products.v1.' + source.accountId;
  let ledger = {shares:[], scans:[], orders:[]};
  let persisted = true;

  // Keep demo transactions on this device. The QR carries its own assortment for other browsers.
  function load() {
    if (!persisted) return;
    try {
      const raw = localStorage.getItem(storageKey);
      ledger = raw ? JSON.parse(raw) : {shares:[], scans:[], orders:[]};
    } catch (_) { persisted = false; }
  }
  function save() {
    if (!persisted) return;
    try { localStorage.setItem(storageKey, JSON.stringify(ledger)); }
    catch (_) {
      persisted = false;
      showToast('本地存储不可用，数据仅在本次打开期间保留');
    }
  }
  load();
  window.addEventListener('storage', event => {
    if (event.key === window.SASharing.key && ['sa-select','sa-products'].includes(route())) {
      closeSheet();
      render();
      return;
    }
    if (event.key !== storageKey && event.key !== null) return;
    load();
    if (['sa-customer-list','sa-customer-detail'].includes(route())) return ui.refreshCustomers();
    if (['sa-product-list','sa-product-qr','sa-qr-list','sa-data-overview'].includes(route())) render();
  });

  const uid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,9);
  const money = value => '¥' + value;
  const size = () => selected.size;
  function stamp(time) {
    const d = new Date(time);
    const pad = v => String(v).padStart(2,'0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }
  function expiry(minutes, created = Date.now()) {
    return minutes === -1 ? '长期有效' : stamp(created + minutes * 60000);
  }
  function parseShare(code) {
    const parts = /^([a-z0-9]{8,10})-[a-z0-9]{1,7}\.(5|1440|-1)\.([1-4]{1,4})$/.exec(code);
    if (!parts) return null;
    const created = parseInt(parts[1],36);
    const minutes = Number(parts[2]);
    const products = catalog.filter(p => parts[3].includes(p.id));
    if (products.length !== parts[3].length || !Number.isFinite(new Date(created).getTime())) return null;
    const end = minutes === -1 ? Infinity : created + minutes * 60000;
    return {code, created, minutes, products, end, expired: Date.now() >= end};
  }
  function currentShare() { return parseShare(hashParam('share')); }
  function historyItems() { return ledger.shares.map(parseShare).filter(Boolean); }
  function shareLink(share) {
    const base = location.protocol === 'file:'
      ? 'https://shevy-z.github.io/activity-center-prototypes/version-12-prototype-act-cou/V003_20260827_fc5b2da/离线预览/mobile/index.html'
      : location.origin + location.pathname;
    return new URL('#product-list?share=' + share.code,base).href;
  }
  function generate(minutes) {
    const ids = checkSelection().filter(p => selected.has(p.id)).map(p => p.id).join('');
    const code = `${uid()}.${minutes}.${ids}`;
    if (!parseShare(code)) {
      closeSheet(); render(); return showToast('请重新选择可分享的商品');
    }
    load();
    ledger.shares.unshift(code);
    save();
    go('sa-product-qr?share=' + code);
  }

  // Each fresh scan gets a visit ID. Reloading or returning from checkout reuses that visit.
  function visitFor(share) {
    const visit = hashParam('visit');
    return ledger.scans.find(s => s.id === visit && s.code === share.code);
  }
  function arrive(share) {
    if (visitFor(share)) return;
    const id = uid();
    ledger.scans.push({id, code:share.code, items:share.products.map(p=>p.id), created:Date.now(), customer:visitor()});
    save();
    history.replaceState(null,'','#product-list?share=' + share.code + '&visit=' + id);
  }
  function visitor() {
    const {customerId, oneId, mobile} = window.SAFrontData.user;
    return {id:customerId, oneId, mobile};
  }

  // Resolve the demo user's vehicles at read time, including scans saved before VIN display.
  function scanCustomer(scan) {
    const person = scan.customer || visitor();
    const {user, vehicles} = window.SAFrontData;
    if (person.oneId !== user.oneId) return person;
    return {...person, vins:[...(person.vins || []), ...vehicles.map(vehicle=>vehicle.vin)]};
  }

  // One visit may cover several products. Attribute each order to the exact visit and SKU.
  function customerVisits() {
    load();
    if (!ledger.scans.length) {
      return window.SAFrontData.productCustomerExamples.map(visit=>({...visit, example:true}));
    }
    const ordersByVisit = new Map();
    for (const order of ledger.orders) {
      if (!ordersByVisit.has(order.visit)) ordersByVisit.set(order.visit, []);
      ordersByVisit.get(order.visit).push(order);
    }
    return ledger.scans.map(scan=>{
      // Earlier demo visits used the same simulated customer and encoded the timestamp in the visit ID.
      const created = scan.created || parseInt(scan.id.split('-')[0],36);
      return {
        customer:scanCustomer(scan), at:stamp(created).slice(0,16), items:scan.items,
        ordered:(ordersByVisit.get(scan.id) || []).filter(o=>o.code===scan.code).map(o=>o.item)
      };
    });
  }

  function customerRoute(page, product) {
    return `${page}?share=${hashParam('share')}&visit=${hashParam('visit')}` + (product ? '&item=' + product.id : '');
  }
  function getProduct(share) {
    return share.products.find(item => item.id === hashParam('item'));
  }
  function orderFor(share) {
    return ledger.orders.find(o=>o.code===share.code && o.id===hashParam('order') && o.visit===hashParam('visit') && o.item===hashParam('item'));
  }
  function placeOrder(share, product) {
    load();
    const id = hashParam('order');
    if (!visitFor(share) || !product || !validOrderId(id) || share.end <= Date.now()) return render();
    if (!orderFor(share)) {
      ledger.orders.push({id, code:share.code, item:product.id, visit:hashParam('visit'), quantity, created:Date.now()});
      save();
    }
    go(customerRoute('product-success',product) + '&order=' + id);
  }
  const validOrderId = id => /^[a-z0-9]{8,10}-[a-z0-9]{1,7}$/.test(id);

  function tabs() {
    selectionMode = route();
    return `<nav class="share-mode" aria-label="选择分享内容">
      <a href="#sa-select" ${selectionMode==='sa-select'?'aria-current="page"':''}>选择活动</a>
      <a href="#sa-products" ${selectionMode==='sa-products'?'aria-current="page"':''}>选择商品</a>
    </nav>`;
  }
  function photo(p) {
    return `<span class="goods-photo goods-photo-${p.id}" aria-hidden="true"></span>`;
  }
  function price(p) {
    return `<span class="goods-price"><b>${money(p.price)}</b><small>${p.promo}</small></span>`;
  }
  function grid(products, selectable) {
    if (selectable && !productPool(source).length) return '<div class="goods-blank"><b>暂无可分享商品</b><p>当前门店或角色暂无可用的商品投放。</p></div>';
    if (!products.length) return '<div class="goods-blank"><b>没有匹配的商品</b><button data-goods="clear">清空搜索</button></div>';
    return `<div class="goods-grid">${products.map(p => {
      const body = `${photo(p)}<strong>${p.name}</strong>${price(p)}`;
      return selectable
        ? `<label class="goods-card"><input type="checkbox" data-product-id="${p.id}" aria-label="${p.name}" ${selected.has(p.id)?'checked':''}>${body}</label>`
        : `<a class="goods-card" href="#${customerRoute('product-detail',p)}">${body}</a>`;
    }).join('')}</div>`;
  }
  const matchingProducts = () => checkSelection().filter(p=>p.name.toLowerCase().includes(query.trim().toLowerCase()));
  function productSelector() {
    return mobileShell('选择分享内容', tabs() + `<div class="page-scroll goods-pick">
      ${ui.employeeIdentityCard()}${ui.employeeQuickEntries()}
      <div class="goods-tools">
        <label class="goods-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <input type="search" aria-label="搜索商品名称" placeholder="搜索商品名称" value="${esc(query)}" maxlength="60" data-product-search>
        </label>
        <label class="goods-all"><input type="checkbox" data-products-all>全选</label>
      </div>
      <div data-product-grid>${grid(matchingProducts(),true)}</div>
    </div>`, `<footer class="goods-action"><div><b>已选 <em data-product-count>${size()}</em> 件</b><button data-goods="reset">清空</button></div>
      <button class="primary-action" data-goods="generate">生成商品二维码</button></footer>`);
  }
  function updateSelection() {
    const all = document.querySelector('[data-products-all]');
    if (!all) return;
    const matches = matchingProducts();
    const n = matches.filter(item => selected.has(item.id)).length;
    all.disabled = !matches.length;
    all.indeterminate = n>0 && n<matches.length;
    all.checked = n>0 && n===matches.length;
    document.querySelector('[data-product-count]').textContent = size();
    document.querySelector('[data-goods="generate"]').disabled = !size();
    document.querySelector('[data-goods="reset"]').disabled = !size();
  }
  function refreshGrid() {
    document.querySelector('[data-product-grid]').innerHTML = grid(matchingProducts(),true);
    updateSelection();
  }

  function historyRows() {
    return historyItems().map(s => `<button class="qr-history-card" data-goods="reopen" data-code="${s.code}">
      <div><span class="qr-history-status ${s.expired?'expired':'active'}">${s.expired?'已过期':'有效'}</span>
      <strong>商品 · ${s.products.map(p=>p.name).join('、')}</strong>
      <small>${stamp(s.created)} 生成 · ${durationLabel(s.minutes)}</small></div>
      <div class="qr-history-meta"><span>${s.products.length}件商品</span><em>查看 ›</em></div>
    </button>`).join('');
  }
  function itemRow(p, meta) {
    return `<div class="goods-row">${photo(p)}<div><strong>${p.name}</strong><span>${meta}</span></div></div>`;
  }
  function codeView(share) {
    const scans = ledger.scans.filter(s=>s.code===share.code).length;
    const orders = ledger.orders.filter(o=>o.code===share.code);
    const timing = share.minutes === -1 ? '长期有效' : '有效期至 ' + expiry(share.minutes,share.created);
    return mobileShell('商品二维码',`<div class="page-scroll goods-code">
      <section class="goods-panel code-panel">
        <h2>${share.expired?'二维码已过期':'扫码选购商品'}</h2>
        <p>${esc(source.store)} · ${esc(source.employeeName)} 分享了 ${share.products.length} 件商品</p>
        ${share.expired?'':`<img alt="商品分享二维码" class="goods-qr" src="${qrImage(shareLink(share))}">`}
        <strong>${timing}</strong>
        ${share.expired?'':`<div class="goods-links"><button data-goods="save">保存二维码</button><button data-goods="copy">复制链接</button></div>`}
      </section>
      <section class="goods-panel">
        <button class="goods-summary" data-goods="stats"><strong>本码数据</strong><span>扫码 ${scans} 次　下单 ${orders.length} 单</span><b>›</b></button>
        ${share.products.map(p=>itemRow(p, money(p.price) + '　' + p.promo)).join('')}
      </section>
      <p class="goods-note">可通过「模拟用户扫码」体验下单。本原型只统计当前浏览器内的数据。</p>
    </div>`, `<footer class="qr-bottom-action goods-bar"><button class="secondary-action" data-goods="edit">重新选择</button>
      ${share.expired?'<button class="primary-action" data-goods="renew">重新生成</button>':'<button class="primary-action" data-goods="scan">模拟用户扫码</button>'}</footer>`,
      '<button class="header-text-action" data-open-my-qrs>我的二维码</button>');
  }
  async function copyLink(share) {
    const text = shareLink(share);
    try { await navigator.clipboard.writeText(text); showToast('商品分享链接已复制'); }
    catch (_) {
      window.SAFrontCommon.openSheet(`<div class="goods-copy"><h3>复制商品链接</h3><textarea aria-label="商品分享链接" readonly>${esc(text)}</textarea><button class="sheet-primary" data-close-sheet>完成</button></div>`);
      document.querySelector('.goods-copy textarea').select();
    }
  }
  function qrImage(text) {
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const scale = 10;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = (count+8)*scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = '#111';
    for (let row=0; row<count; row++) {
      for (let col=0; col<count; col++) {
        if (qr.isDark(row,col)) ctx.fillRect((col+4)*scale,(row+4)*scale,scale,scale);
      }
    }
    return canvas.toDataURL('image/png');
  }
  function customerList(share) {
    arrive(share);
    return mobileShell('门店精选',`<div class="page-scroll goods-store">
      <div class="goods-store-title"><strong>${esc(source.store)}</strong><span>${esc(source.employeeName)} 为你分享了 ${share.products.length} 件商品</span></div>
      ${grid(share.products,false)}
    </div>`);
  }
  function productDetail(p) {
    return mobileShell('商品详情',`<div class="page-scroll goods-detail">
      ${photo(p)}
      <section class="goods-panel">${price(p)}<h2>${p.name}</h2><p>${p.intro}</p></section>
      <section class="goods-panel"><div class="goods-line"><span>商品规格</span><b>${p.spec}</b></div>
        <div class="goods-line"><span>配送方式</span><b>快递包邮</b></div>
        <div class="goods-line"><span>分享门店</span><b>${esc(source.store)}</b></div></section>
    </div>`, `<footer class="goods-action"><div><b>到手价 <em>${money(p.price-p.discount)}</em></b></div>
      <button class="primary-action" data-goods="buy">立即购买</button></footer>`);
  }
  function checkout(p) {
    const total = p.price*quantity;
    return mobileShell('确认订单',`<div class="page-scroll goods-checkout">
      <section class="goods-panel goods-address"><strong>陈女士　138****5678</strong><p>广东省广州市花都区风神大道 8 号（示例地址）</p></section>
      <section class="goods-panel"><h3>${esc(source.store)}</h3>
        ${itemRow(p,p.spec)}
        <div class="goods-line"><b>${money(p.price)}</b>
          <div class="goods-stepper" aria-label="购买数量"><button aria-label="减少数量" data-goods="minus" ${quantity<=1?'disabled':''}>−</button><b>${quantity}</b><button aria-label="增加数量" data-goods="plus" ${quantity>=99?'disabled':''}>＋</button></div>
        </div>
      </section>
      <section class="goods-panel">
        <div class="goods-line"><span>商品金额</span><b>${money(total)}</b></div>
        <div class="goods-line"><span>运费</span><b>免运费</b></div>
        ${p.discount?`<div class="goods-line"><span>优惠 · ${p.promo}</span><em>−${money(p.discount)}</em></div>`:''}
      </section>
      <p class="goods-note">模拟下单，不会实际扣款或发货。</p>
    </div>`, `<footer class="goods-action"><div><b>实付 <em>${money(total-p.discount)}</em></b></div>
      <button class="primary-action" data-goods="submit">提交订单</button></footer>`);
  }
  function success(share, p, order) {
    const mine = ledger.shares.includes(share.code);
    return mobileShell('下单成功',`<div class="page-scroll goods-checkout">
      <section class="goods-panel goods-success">
        <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#168a5a"/><path d="m13 24 8 8 15-16" stroke="white" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <h2>订单已提交</h2><p>本次为模拟订单，无需支付。</p>
      </section>
      <section class="goods-panel">${itemRow(p, p.spec+' × '+order.quantity)}
        <div class="goods-line"><span>订单金额</span><em>${money(p.price*order.quantity-p.discount)}</em></div>
        <div class="goods-line"><span>订单编号</span><b>${order.id.toUpperCase()}</b></div>
        <div class="goods-line"><span>下单时间</span><b>${stamp(order.created)}</b></div>
      </section>
      <button class="primary-action" data-goods="continue">继续逛逛</button>
      ${mine?'<button class="goods-return" data-goods="stats">返回 SA 查看商品分享数据 ›</button>':''}
    </div>`);
  }
  function unavailable(expired) {
    return mobileShell('商品分享',`<div class="goods-blank"><b>${expired?'商品二维码已过期':'未找到有效的商品分享'}</b>
      <p>请联系分享员工获取新的商品二维码。</p>
      ${ledger.shares.includes(hashParam('share'))?'<button data-goods="back-code">返回商品二维码</button>':''}</div>`);
  }
  function report() {
    const items = historyItems();
    const rows = catalog.filter(p=>items.some(s=>s.products.includes(p)) || ledger.scans.some(s=>s.items.includes(p.id))).map(p=>{
      const scans = ledger.scans.filter(s=>s.items.includes(p.id)).length;
      const orders = ledger.orders.filter(o=>o.item===p.id).length;
      return `<div class="goods-stat-row" data-product-stat="${p.id}">
        ${photo(p)}<div><strong>${p.name}</strong><small>${money(p.price)}</small></div>
        <b>${scans}</b><b>${orders}</b>
      </div>`;
    });
    return reportShell('product', reportOwner() + `<section class="goods-panel goods-report">
      <h3>商品分享累计数据</h3>
      <div class="goods-totals"><div>分享商品数<b>${rows.length}</b></div><div>扫码数<b>${ledger.scans.length}</b></div><div>下单数<b>${ledger.orders.length}</b></div></div>
    </section>
    <section class="goods-panel goods-report">
      <div class="goods-stat-row goods-stat-head"><strong>商品明细</strong><span>扫码数</span><span>下单数</span></div>
      ${rows.join('') || '<div class="goods-blank"><b>还没有分享商品</b><button data-goods="products">去选择商品</button></div>'}
    </section>
    <p class="goods-note">每次扫码在总览记 1 次，码内每件商品各记 1 次。同一次浏览中返回列表不重复统计。提交成功的每笔订单计 1 单，与购买数量无关。</p>
    <p class="goods-note">${persisted?'仅统计当前浏览器的演示数据。':'本地存储不可用，仅保留本次演示数据。'}</p>`);
  }
  function view(page) {
    load();
    document.title = {'sa-products':'选择商品','sa-product-qr':'商品二维码','sa-product-list':'商品分享数据','product-list':'门店精选','product-detail':'商品详情','product-order':'确认订单','product-success':'下单成功'}[page];
    if (page === 'sa-products') return productSelector();
    if (page === 'sa-product-list') return report();
    const share = currentShare();
    if (!share) return unavailable(false);
    if (page === 'sa-product-qr') return codeView(share);
    const p = getProduct(share);
    const order = orderFor(share);
    if (p && order && ['product-order','product-success'].includes(page)) return success(share,p,order);
    if (share.expired) return unavailable(true);
    if (page === 'product-list') return customerList(share);
    if (!p || !visitFor(share)) return unavailable(false);
    if (page === 'product-detail') return productDetail(p);
    if (page === 'product-order' && validOrderId(hashParam('order'))) return checkout(p);
    return unavailable(false);
  }
  function afterRender() {
    clearTimeout(expiryTimer);
    if (route()==='sa-products') updateSelection();
    const share = currentShare();
    if (share && !share.expired && share.minutes>0 && routes.includes(route())) {
      expiryTimer = setTimeout(render, Math.min(share.end - Date.now()+25, 2147483647));
    }
  }
  function back() {
    const page = route();
    const share = currentShare();
    if (page==='sa-products') return go('sa-select');
    if (page==='sa-product-list') return go('sa-products');
    if (page==='sa-product-qr') return go(hashParam('from')==='history'?'sa-qr-list':'sa-products');
    if (!share) return go('sa-products');
    if (page==='product-list' || share.expired || !visitFor(share)) {
      if (ledger.shares.includes(share.code)) return go('sa-product-qr?share='+share.code);
      return showToast('请返回扫码前的页面');
    }
    if (page==='product-order' && !orderFor(share)) return go(customerRoute('product-detail',getProduct(share)));
    go(customerRoute('product-list'));
  }

  document.addEventListener('input', event => {
    if (event.target.matches('[data-product-search]')) {
      query = event.target.value;
      refreshGrid();
    }
  });
  document.addEventListener('change', event => {
    const el = event.target;
    if (el.matches('[data-products-all]')) {
      for (const p of matchingProducts()) el.checked ? selected.add(p.id) : selected.delete(p.id);
      refreshGrid();
    } else if (el.matches('[data-product-id]')) {
      el.checked ? selected.add(el.dataset.productId) : selected.delete(el.dataset.productId);
      updateSelection();
    }
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-goods]');
    if (!button) return;
    const action = button.dataset.goods;
    const share = currentShare();
    if (action==='reopen') return go('sa-product-qr?share='+button.dataset.code+'&from=history');
    if (action==='back-code' && share) return go('sa-product-qr?share='+share.code);
    if (action==='products') return go('sa-products');
    if (action==='stats') return go('sa-product-list');
    if (action==='reset') { selected.clear(); return refreshGrid(); }
    if (action==='clear') {
      document.querySelector('[data-product-search]').value = query = '';
      return refreshGrid();
    }
    if (action==='generate' && size()) return ui.openDurationSheet('product');
    if (!share) return;
    if (action==='edit' || action==='renew') {
      selected.clear();
      share.products.forEach(p=>selected.add(p.id));
      query = '';
      return action==='edit' ? go('sa-products') : ui.openDurationSheet('product');
    }
    if (share.expired) {
      if (action==='continue') return go(customerRoute('product-list'));
      return render();
    }
    if (action==='copy') return copyLink(share);
    if (action==='save') {
      const link = document.createElement('a');
      link.href = document.querySelector('.goods-qr').src;
      link.download = '商品分享码-' + share.created + '.png';
      link.click();
      return;
    }
    if (action==='scan') return go('product-list?share=' + share.code);
    if (action==='continue') return go(customerRoute('product-list'));
    const p = getProduct(share);
    if (!p) return;
    if (action==='buy') {
      quantity = 1;
      return go(customerRoute('product-order',p)+'&order='+uid());
    }
    if (action==='minus' || action==='plus') {
      quantity = Math.max(1,Math.min(99,quantity+(action==='plus'?1:-1)));
      ui.renderPreservingScroll();
    }
    if (action==='submit') placeOrder(share,p);
  });

  return {routes, view, tabs, generate, historyItems, historyRows, expiry, back, afterRender, customerVisits, photo,
    selection:()=>selectionMode, count:()=>ledger.orders.length};
};
