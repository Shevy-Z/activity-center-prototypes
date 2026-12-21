(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const store = window.ActivityRecords;
  const form = $('#filters');
  const grid = $('.report-grid-scroll');
  const pager = $('.combo-pagination');
  const dialog = $('#list-dialog');
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  const labels = {
    brand: {nissan:'日产', venucia:'启辰'},
    kind: {maintenance:'维保活动', member:'会员权益', renewal:'续保活动', delivery:'取送车活动'},
    trigger: {push:'后台统一推送', behavior:'用户行为触发', participate:'C端主动参与活动', claim:'C端主动领取'},
    type: {week:'BIMC会员周活动', double:'BIMC双月活动', store:'BIMC单店机动券活动', deliveryFirst:'取送车首单优惠', firstOrder:'首单优惠【初始化】'},
    status: {enabled:'已启用', disabled:'未启用', ended:'已结束', draft:'草稿'}
  };
  const columns = [
    ['number','序号'], ['name','活动名称'], ['dates','活动时间'], ['id','活动ID'],
    ['coupon','关联卡券ID'], ['rights','关联权益编码'], ['brand','品牌'], ['business','业务板块'],
    ['kind','业务子版块'], ['trigger','触发方式'], ['type','C端活动类型'], ['status','活动状态']
  ];
  const examples = [
    ['2130854940248743937','F认证级活动_202612101038'],
    ['2130854514514305026','F绑车级活动_202612101036'],
    ['2130853976712257538','F号码级活动_202612101034'],
    ['2130853382052225026','F认证级活动_202612101032'],
    ['2130852958691762177','F绑车级活动_202612101030']
  ];
  // 活动 ID 按字符串处理，避免 19 位编号在浏览器中丢失精度。
  const demo = Array.from({length:3303}, (_, i) => {
    const [id, name] = examples[i] || [String(2130852958691762177n - BigInt(i)), '演示活动_' + String(i + 1).padStart(4,'0')];
    const kind = i < 5 ? 'maintenance' : Object.keys(labels.kind)[i % 4];
    const trigger = kind === 'maintenance' ? (i < 5 ? 'participate' : Object.keys(labels.trigger)[i / 4 % 4]) : kind === 'member' ? 'behavior' : 'push';
    const ended = i > 5 && i % 11 === 0;
    return {
      id, name, kind, trigger, brand:i >= 5 && i % 3 === 0 ? 'venucia' : 'nissan',
      start:ended ? '2026-09-01' : '2026-11-17', end:ended ? '2026-09-30' : '2027-01-31',
      type:trigger === 'participate' ? (i % 3 ? 'week' : 'double') : trigger === 'claim' ? 'store' : '',
      coupon:String(1425711 - i), status:ended ? 'ended' : i > 4 && i % 5 === 0 ? 'disabled' : 'enabled'
    };
  });
  let rows, timer, filters = {}, page = 1, size = 10, drafts = false, hidden = new Set();
  function toast(message) {
    const el = $('#toast');
    el.textContent = message;
    el.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => el.hidden = true, 2500);
  }
  function load() {
    let saved = new Map();
    try { saved = store.readAll(); } catch { toast('无法读取本地草稿，仅展示演示数据'); }
    const local = Array.from(saved, ([id, data]) => {
      const legacy = data.legacy === 'yes';
      const basic = legacy ? data.legacyConfig : data;
      const variant = legacy ? basic : data.variants?.[data.kind];
      return {
        id, data, name:basic.name || '未命名活动', brand:data.brand, kind:legacy ? '' : data.kind,
        start:basic.start, end:basic.end, type:variant?.type || data.demoType,
        coupon:data.demoCoupon,
        trigger:variant?.trigger, status:data.submitted ? basic.status : 'draft'
      };
    });
    local.sort((a,b) => (b.data.savedAt || 0) - (a.data.savedAt || 0));
    rows = local.concat(demo.filter(r => !saved.has(r.id)));
  }
  function matches(row) {
    if (drafts && row.status !== 'draft') return false;
    if (filters.name && !row.name.toLowerCase().includes(filters.name.toLowerCase())) return false;
    if (filters.id && row.id !== filters.id) return false;
    if (filters.start && (!row.end || row.end < filters.start)) return false;
    if (filters.end && (!row.start || row.start > filters.end)) return false;
    return Object.keys(labels).every(k => !filters[k] || row[k] === filters[k]);
  }
  function value(r, key, number) {
    if (key === 'number') return number;
    if (key === 'business') return '保客营销';
    if (key === 'dates') return r.start || r.end ? (r.start || '-') + ' 至 ' + (r.end || '-') : '-';
    if (key === 'id' && !r.id) return '本地活动';
    return (labels[key] ? labels[key][r[key]] : r[key]) || '-';
  }
  function actions(r) {
    const enabled = r.status === 'enabled', ended = r.status === 'ended';
    const op = (key, title, disabled) => `<button data-op="${key}" ${disabled ? 'disabled' : ''}>${title}</button>`;
    return `<div class="combo-operations">${op('copy','复制')}${op('edit','编辑',enabled || ended)}${op('enable','启用',r.status !== 'disabled')}${op('disable','关闭',!enabled)}${op('address','地址',!r.id || r.status === 'draft')}${op('view','查看')}</div>`;
  }
  function render(resetScroll = true) {
    const matchesList = rows.filter(matches);
    const total = matchesList.length, pages = Math.max(1, Math.ceil(total / size));
    page = Math.min(page, pages);
    const start = (page - 1) * size, visible = columns.filter(([key]) => !hidden.has(key));
    grid.querySelector('thead').innerHTML = '<tr>' + visible.map(([key,title]) =>
      `<th data-col="${key}" scope="col">${title}</th>`).join('') + '<th class="report-operation" scope="col">操作</th></tr>';
    const pageRows = matchesList.slice(start, start + size);
    grid.querySelector('tbody').innerHTML = pageRows.map((r,i) =>
      `<tr data-id="${r.id}">` + visible.map(([key]) => `<td>${escape(value(r,key,start+i+1))}</td>`).join('') +
      `<td class="report-operation">${actions(r)}</td></tr>`).join('') ||
      `<tr><td class="empty" colspan="${visible.length+1}">${drafts && !rows.some(r => r.status === 'draft') ? '暂无草稿' : '暂无数据'}</td></tr>`;
    const couponCol = visible.findIndex(([key]) => key === 'coupon');
    const rendered = [...grid.querySelectorAll('tbody tr')];
    store.readCoupons(pageRows.filter(r => r.data && r.kind), (row, coupon) => {
      row.coupon = coupon;
      if (couponCol >= 0) rendered[pageRows.indexOf(row)].cells[couponCol].textContent = coupon;
    });
    if (resetScroll) grid.scrollTo(0,0);
    const btn = (n, title, aria) => `<button data-page="${n}" ${n === page ? 'aria-current="page"' : ''} ${aria ? `aria-label="${aria}"` : ''} ${n < 1 || n > pages ? 'disabled' : ''}>${title}</button>`;
    const first = Math.max(1, Math.min(page - 2, pages - 4)), last = Math.min(pages, first + 4);
    let links = first > 1 ? btn(1,1) + (first > 2 ? ' … ' : '') : '';
    for (let n = first; n <= last; n++) links += btn(n,n);
    if (last < pages) links += (last < pages - 1 ? ' … ' : '') + btn(pages,pages);
    pager.innerHTML = `<span aria-live="polite">第 ${total ? start+1 : 0}-${Math.min(start+size,total)} 条/总共 ${total} 条</span>` +
      btn(page-1,'‹','上一页') + links + btn(page+1,'›','下一页') +
      '<select aria-label="每页条数">' + [10,20,50,100].map(n => `<option value="${n}" ${size===n?'selected':''}>${n} 条/页</option>`).join('') + '</select>';
  }
  function restart() { page = 1; render(); }

  for (const [key, options] of Object.entries(labels)) {
    const select = form.elements[key];
    select.add(new Option('请选择',''));
    for (const [value, title] of Object.entries(options)) select.add(new Option(title,value));
  }
  const dates = form.querySelectorAll('input[type="date"]');
  function refreshDates() { dates.forEach(el => el.classList.toggle('empty',!el.value)); }
  form.addEventListener('input', refreshDates);
  $('.period svg').onclick = () => form.elements.end.showPicker?.();
  form.onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.start && data.end && data.start > data.end) return toast('结束日期不能早于开始日期');
    filters = {...data, name:data.name.trim(), id:data.id.trim()};
    restart();
  };
  form.onreset = () => { filters = {}; queueMicrotask(refreshDates); restart(); };
  $('#collapse').onclick = e => {
    const collapsed = form.classList.toggle('collapsed');
    e.currentTarget.textContent = collapsed ? '展开' : '收起';
    e.currentTarget.setAttribute('aria-expanded', String(!collapsed));
  };
  document.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => {
    drafts = button.dataset.tab === 'draft';
    document.querySelectorAll('[data-tab]').forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
    restart();
  });
  pager.onclick = e => {
    if (!e.target.dataset.page) return;
    page = Number(e.target.dataset.page);
    render();
  };
  pager.onchange = e => { size = Number(e.target.value); restart(); };
  $('#new-activity').onclick = () => { location.href = store.editor(store.newId()); };
  $('#refresh').onclick = () => { load(); render(); toast('列表已刷新'); };

  function show(title, content, action, confirm) {
    $('#dialog-title').textContent = title;
    $('#dialog-body').innerHTML = content;
    $('[data-cancel]').hidden = !confirm;
    const ok = $('[data-ok]');
    ok.textContent = action;
    ok.onclick = async () => {
      if (!confirm || await confirm() !== false) dialog.close();
    };
    dialog.showModal();
  }
  $('#list-dialog .close').onclick = $('[data-cancel]').onclick = () => dialog.close();
  $('#settings').onclick = () => {
    const choices = columns.slice(1).map(([key,title]) =>
      `<label><input type="checkbox" value="${key}" ${hidden.has(key)?'':'checked'}>${title}</label>`).join('');
    show('列设置', `<div class="columns">${choices}</div>`, '确定', () => {
      hidden = new Set([...dialog.querySelectorAll('input:not(:checked)')].map(el => el.value));
      render(false);
    });
  };
  function view(r) {
    show('活动详情', '<dl>' + columns.slice(1).map(([key,title]) =>
      `<dt>${title}</dt><dd>${escape(value(r,key))}</dd>`).join('') + '</dl>', '关闭');
  }
  function address(r) {
    const url = new URL('activity-list.html?view=' + r.id,location.href);
    show('活动地址', `<p>原型查看地址${r.data ? '（本地记录仅在当前浏览器可见）' : ''}</p><input class="text-input" readonly aria-label="活动地址" value="${escape(url.href)}">`,'复制地址', async () => {
      const input = dialog.querySelector('input');
      try { await navigator.clipboard.writeText(input.value); toast('地址已复制'); }
      catch { input.select(); $('[data-ok]').textContent = '请手动复制'; return false; }
    });
  }
  function basic(r) {
    if (r.data) return structuredClone(r.data);
    return {
      name:r.name, brand:r.brand, kind:r.kind, start:r.start, end:r.end, status:r.status,
      submitted:true, demoType:r.type, demoCoupon:r.coupon,
      variants:{[r.kind]:{prize:'coupon', subjects:['factory'], trigger:r.trigger}},
      sharing:{stores:[], roles:[], locked:r.status === 'enabled'}
    };
  }
  function save(id, data) {
    try { store.save(id, data); return true; }
    catch { toast('浏览器存储空间不足，未能保存活动'); return false; }
  }
  grid.onclick = e => {
    const op = e.target.dataset.op;
    if (!op) return;
    const r = rows.find(row => row.id === e.target.closest('tr').dataset.id);
    if (op === 'view') return view(r);
    if (op === 'address') return address(r);
    const data = basic(r), info = data.legacy === 'yes' ? data.legacyConfig : data;
    if (op === 'edit') {
      if (r.data || save(r.id, data)) location.href = store.editor(r.id);
      return;
    }
    if (op === 'copy') {
      const id = store.newId();
      info.name = (info.name || '').slice(0,27) + '_副本';
      info.status = 'disabled';
      data.submitted = false;
      data.sharing = {stores:data.sharing?.stores || [], roles:[], locked:false};
      delete data.demoCoupon;
      data.savedAt = Date.now();
      if (save(id,data)) location.href = store.editor(id);
      return;
    }
    const enable = op === 'enable', label = enable ? '启用' : '关闭';
    show(label + '活动', `确定${label}“${escape(r.name)}”吗？`, '确定', () => {
      info.status = enable ? 'enabled' : 'disabled';
      if (enable && data.legacy !== 'yes' && data.sharing) data.sharing.locked = true;
      if (save(r.id,data)) { load(); render(false); toast('活动已' + label); }
    });
  };
  addEventListener('pageshow', e => { if (e.persisted) { load(); render(false); } });
  refreshDates();
  load();
  render();
  const id = new URLSearchParams(location.search).get('view');
  if (id) {
    const record = rows.find(r => r.id === id);
    if (record) view(record);
    else toast('当前浏览器中未找到该活动');
  }
})();
