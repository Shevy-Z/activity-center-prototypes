// 历史快照沿用原文件，返回入口由打开它的目录页提供。
(function () {
  'use strict';
  const current = document.currentScript.dataset.current;
  const home = document.querySelector('[data-activity-home-button]');
  const selected = new URLSearchParams(location.search).get('preview');
  const directory = location.pathname;
  const entries = document.querySelectorAll('a[href$=".html"]');
  let preview;
  for (const link of entries) {
    const path = link.getAttribute('href');
    const archived = current ? /^V\d{3}_/.test(path) && !path.startsWith(current) : path.startsWith('原始文件/');
    if (!archived) continue;
    // 只允许预览目录中已列出的文件。
    if (selected === path) preview = link.href;
    link.href = '?preview=' + encodeURIComponent(path);
  }
  if (!preview) return;
  const frame = document.createElement('iframe');
  frame.title = '历史原型预览';
  frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;background:white';
  frame.addEventListener('load', function () {
    const doc = frame.contentDocument;
    if (!doc) return;
    const previous = doc.querySelector('[data-activity-home-button]');
    if (previous) previous.remove();
    if (doc.title) document.title = doc.title;
  });
  home.href = directory;
  home.setAttribute('aria-label', '返回模块首页');
  frame.src = preview;
  document.body.replaceChildren(frame, home);
})();
