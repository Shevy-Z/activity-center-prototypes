(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  const template = `
    <div class="brand"><span class="brand-emblem">NISSAN</span><strong>新零售营销系统</strong></div>
    <nav aria-label="后台菜单">
      <div class="muted-menu">智慧门店</div>
      <div class="muted-menu">监控指标看板</div>
      <div class="muted-menu">线索管理</div>
      <div class="muted-menu">保险管理</div>
      <details class="activity-menu" open>
        <summary class="menu-group">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 8h15l-4-4m4 4-4 4M21 16H6l4-4m-4 4 4 4"/></svg>
          活动中心
        </summary>
        <div class="sub-menu">后台管理</div>
        <div class="sub-menu">潜客活动</div>
        <details open>
          <summary class="sub-menu">保客活动</summary>
          <details class="settings-menu" open>
            <summary class="sub-menu deeper">活动设置</summary>
            <a class="leaf" data-entry="combination" data-route="combo-manage" href="combination.html">组合活动列表</a>
            <div class="leaf">专属福利活动列表</div>
            <a class="leaf" data-entry="activity" data-route="activity-manage" href="activity-list.html">保客活动创建</a>
            <div class="leaf" data-route="activity-mutex" aria-disabled="true">保客活动互斥关系</div>
            <a class="leaf" data-backend-route="sa-placement-manage">SA分享配置</a>
            <a class="leaf" data-route="sa-pool" href="../../p0-12/index.html?sidebar=employee-sharing#sa-pool">SA活动池校验</a>
            <div class="leaf">保客活动一店一码_HD</div>
          </details>
          <details class="report-menu" open>
            <summary class="sub-menu deeper">活动报表</summary>
            <a class="leaf" data-entry="reports" href="reports.html">保客活动汇总表</a>
            <div class="leaf">保客活动行为触发汇总表</div>
            <a class="leaf" data-backend-route="activity-overview">员工分享活动报表</a>
          </details>
        </details>
      </details>
      <details class="coupon-menu" open>
        <summary class="menu-group">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5h16a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6V7a2 2 0 0 1 2-2ZM10 10h4m-4 4h4"/></svg>
          卡券中心
        </summary>
        <div class="leaf">优惠券发放</div>
        <div class="leaf">领券记录</div>
        <div class="leaf">卡券列表</div>
        <div class="leaf">卡券实例处理</div>
        <div class="leaf">卡券限额</div>
        <div class="leaf">售后业务报表</div>
        <div class="leaf">业务报表</div>
        <div class="leaf">核销列表</div>
        <a class="leaf" data-backend-route="coupon-overview">员工分享卡券报表</a>
        <div class="leaf">卡券发放</div>
        <div class="leaf">发放记录</div>
        <div class="leaf">卡券规则设置</div>
        <div class="leaf">经销商券任务记录</div>
        <div class="leaf">批量操作优惠券</div>
        <div class="leaf">领券管理(领券中心)</div>
      </details>
    </nav>
    <div class="sidebar-footer">活动中心 · 配置原型</div>`;

function mount(sidebar, backendHref) {
    sidebar.classList.add('activity-sidebar');
    sidebar.innerHTML = template;
    // 入口相对组合活动原型解析。内嵌在其他目录时，使用对应后台的地址。
    sidebar.querySelectorAll('a[href]').forEach(link => {
      link.href = new URL(link.getAttribute('href'), base).href;
    });
    sidebar.querySelectorAll('[data-backend-route]').forEach(link => {
      link.dataset.route = link.dataset.backendRoute;
      link.href = new URL('#' + link.dataset.route, new URL(backendHref, document.baseURI)).href;
    });

    let toggle;
    if (sidebar.id === 'main-nav') {
      toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'sidebar-toggle shared-menu-toggle';
      toggle.setAttribute('aria-label', '打开菜单');
      toggle.setAttribute('popovertarget', sidebar.id);
      toggle.textContent = '☰';
      sidebar.before(toggle);
    }
    const narrow = matchMedia('(max-width: 760px)');
    function layout() {
      if (narrow.matches) sidebar.setAttribute('popover', 'auto');
      else sidebar.removeAttribute('popover');
    }
    function reveal() {
      const active = sidebar.querySelector('[aria-current=page]');
      if (!active || !sidebar.clientHeight) return;
      const bounds = sidebar.getBoundingClientRect();
      const rect = active.getBoundingClientRect();
      if (rect.top < bounds.top || rect.bottom > bounds.bottom) {
        sidebar.scrollTop += rect.top - bounds.top - (bounds.height - rect.height) / 2;
      }
    }
    function setActive(page) {
      sidebar.querySelectorAll('.leaf').forEach(link => {
        const current = (link.dataset.entry || link.dataset.route) === page;
        link.classList.toggle('active', current);
        if (!current) {
          link.removeAttribute('aria-current');
          return;
        }
        link.setAttribute('aria-current', 'page');
        for (let parent = link.parentElement; parent !== sidebar; parent = parent.parentElement) {
          if (parent.tagName === 'DETAILS') parent.open = true;
        }
      });
      if (sidebar.matches(':popover-open')) sidebar.hidePopover();
      requestAnimationFrame(reveal);
    }
    layout();
    narrow.addEventListener('change', layout);
    sidebar.addEventListener('toggle', reveal);
    return {
      setActive,
      unmount() {
        narrow.removeEventListener('change', layout);
        sidebar.removeEventListener('toggle', reveal);
        toggle?.remove();
        sidebar.removeAttribute('popover');
        sidebar.classList.remove('activity-sidebar');
        sidebar.scrollTop = 0;
      }
    };
  }

  window.ActivityNavigation = { mount };
  const sidebar = document.querySelector('aside.sidebar[data-page]');
  if (sidebar) mount(sidebar, sidebar.dataset.backend).setActive(sidebar.dataset.page);
})();
