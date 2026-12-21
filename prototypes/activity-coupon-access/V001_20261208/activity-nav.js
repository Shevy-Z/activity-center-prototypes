(() => {
  'use strict';
  const sidebar = document.querySelector('aside.sidebar');
  if (!sidebar) return;

  const backend = sidebar.dataset.backend ||
    '../../../version-12-prototype-act-cou/V003_20260827_fc5b2da/离线预览/backend/index.html';
  sidebar.innerHTML = `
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
            <a class="leaf" data-entry="combination" href="combination.html">组合活动列表</a>
            <div class="leaf">专属福利活动列表</div>
            <a class="leaf" data-entry="activity" href="activity-list.html">保客活动创建</a>
            <div class="leaf" aria-disabled="true">保客活动互斥关系</div>
            <a class="leaf" data-backend-route="sa-placement-manage">活动分享配置</a>
            <a class="leaf" href="../../p0-12/index.html?sidebar=employee-sharing#sa-pool">SA活动池校验</a>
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

  sidebar.querySelectorAll('[data-backend-route]').forEach(link => {
    link.href = backend + '#' + link.dataset.backendRoute;
  });
  const page = sidebar.dataset.page || 'activity';
  sidebar.querySelectorAll('[data-entry]').forEach(link => {
    if (link.dataset.entry !== page) return;
    link.classList.add('active');
    link.setAttribute('aria-current', 'page');
  });

  // 窄屏下原侧栏默认隐藏，使用顶栏的菜单按钮展开同一个导航。
  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.sidebar-toggle');
    if (!toggle) return;
    const narrow = matchMedia('(max-width: 760px)');
    const layout = () => {
      if (narrow.matches) sidebar.setAttribute('popover','auto');
      else sidebar.removeAttribute('popover');
    };
    layout();
    narrow.addEventListener('change', layout);
  });
})();
