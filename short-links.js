// GitHub Pages 的固定入口。版本切换时只需更新这里的目标，保留已发布的路径。
(() => {
  'use strict';
  const script = document.currentScript;
  const root = new URL('./', script.src);
  const handoff = script.hasAttribute('data-handoff');
  const p0 = handoff ? 'P0-活动中心原型中心/' : '';
  const access = p0 + 'prototypes/activity-coupon-access/';
  const sa = 'version-12-prototype-act-cou/';
  const v3 = sa + 'V003_20260827_fc5b2da/';
  const tier = 'combo-activity-tiered-claim-prototype/';
  const v8 = tier + 'V008_20260910_5170372/';
  const paths = new Map();
  const aliases = new Map();

  function route(name, file, alternate) {
    const path = new URL(name ? name + '/' : (p0 || './'), root);
    const target = new URL(file, root);
    if (name) paths.set(path.pathname, target);
    for (const source of alternate ? [target, new URL(alternate, root)] : [target]) {
      aliases.set(source.pathname, path);
      if (source.pathname.endsWith('/index.html')) {
        aliases.set(new URL('./', source).pathname, path);
      }
    }
  }
  route('', p0 + 'index.html');
  route('sa-versions', sa + 'index.html');
  route('sa-v3', v3 + 'index.html');
  for (const [name, file] of Object.entries({
    sa: 'index.html', admin: 'backend/index.html', m: 'mobile/index.html',
    work: 'mobile/enterprise-workbench.html', assistant: 'mobile/sa-workbench.html',
    features: 'feature-list.html', flow: 'docs/business-flow.html', sequence: 'docs/sequence.html',
    review: 'docs/interaction.html', spec: 'docs/page-spec.html',
    'admin-help': 'backend/docs/interaction.html', 'store-help': 'backend/docs/activity-store.html',
    'm-help': 'mobile/docs/interaction.html'
  })) route(name, v3 + '离线预览/' + file, v3 + '原始文件/' + file);

  route('access-versions', access + 'index.html');
  for (const [name, file] of Object.entries({
    create: 'index', activities: 'activity-list', combo: 'combination', reports: 'reports',
    guide: 'docs', 'access-v1': 'version', 'report-list': 'feature-list-20261209',
    'access-list': 'activity-object-feature-list-20261209'
  })) route(name, access + 'V001_20261208/' + file + '.html');

  route('tier-versions', tier + 'combo-activity-versions.html');
  route('retention-versions', tier + 'retention-activity-versions.html');
  route('claim-versions', tier + 'index.html');
  route('claim-v8', v8 + 'index.html');
  for (const [name, file] of Object.entries({
    claim: 'index', 'claim-activity': 'activity', 'claim-flow': 'flows',
    tiers: 'combo-activity/index', 'tier-flow': 'combo-activity/flows', retention: 'retention-activity/index'
  })) route(name, v8 + '原始文件/' + file + '.html');

  for (const code of ['05', '06-01', '06-02', '08', '09', '10', '11', '12', '13']) {
    const name = 'p' + code.replace('06-01', '06a').replace('06-02', '06b');
    const folder = p0 + 'prototypes/p0-' + code + '/';
    route(name, folder + 'index.html');
    if (code !== '09') route(name + '-help', folder + 'docs/interaction.html');
    if (code !== '06-02') route('s' + code.slice(0, 2), p0 + 'sequences/p0-' + code.slice(0, 2) + '.html');
  }
  route('pool-help', p0 + 'prototypes/p0-12/docs/sa-pool.html');
  route('pending', p0 + 'docs/sa-pending.html');
  if (!handoff) {
    route('dfn', 'docs/DFN活动中心售后/index.html');
    route('1106', 'docs/活动中心1106/index.html');
  }

  // 兼容把中文路径中的百分号编码转成小写的分享工具。
  function lookup(pathname) {
    return aliases.get(pathname.replace(/%[a-f\d]{2}/gi, part => part.toUpperCase()));
  }
  const suffix = location.search + location.hash;
  // 短目录只有入口文件。只加载固定表内的页面，不把参数当作目标网址。
  if (script.hasAttribute('data-entry')) {
    const source = paths.get(location.pathname.replace(/\/index\.html$/, '/'));
    if (source) location.replace(source.href + suffix);
    return;
  }
  if (!/^https?:$/.test(location.protocol)) return;
  const here = lookup(location.pathname);
  if (!here) return;

  // 旧链接直接使用当前文档，原目录仍负责解析脚本、数据和相对资源。
  if (here.pathname !== location.pathname) {
    const base = document.createElement('base');
    base.href = location.origin + location.pathname + location.search;
    document.head.prepend(base);
    history.replaceState(history.state, '', here.href + suffix);
  }

  // 同页锚点也须指向短地址，避免切换页签时重新加载。只处理站内网页链接。
  function update(link) {
    const value = link.getAttribute('href');
    if (!value || link.hasAttribute('download')) return;
    let url;
    try { url = new URL(value, document.baseURI); } catch { return; }
    if (url.origin !== root.origin) return;
    const to = lookup(url.pathname);
    if (!to) return;
    const href = to.href + url.search + url.hash;
    if (value !== href) link.setAttribute('href', href);
  }
  const selector = 'a[href], use[href^="#"]';
  function scan(node) {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches(selector)) update(node);
    node.querySelectorAll(selector).forEach(update);
  }
  document.addEventListener('DOMContentLoaded', () => {
    scan(document.documentElement);
    // 同时覆盖页面切换后重绘的侧栏、表格、功能说明及返回链接。
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'childList') record.addedNodes.forEach(scan);
        else if (record.target.matches(selector)) update(record.target);
      }
    }).observe(document.body, {subtree: true, childList: true, attributeFilter: ['href']});
  });
})();
