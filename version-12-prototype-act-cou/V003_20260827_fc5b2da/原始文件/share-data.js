(function () {
  'use strict';
  const catalog = [
    {id:'1', sku:'10001', name:'NISSAN智能手表钥匙升级版', price:1099, promo:'满1000减100', discount:100, spec:'曜石黑 · 标准款', intro:'将车钥匙戴在腕间，抬腕即可查看时间和车辆信息。购买前请确认车型与年款。'},
    {id:'2', sku:'10002', name:'Ni+智能指纹密码门锁', price:399, promo:'秒杀', discount:0, spec:'经典黑 · 标准款', intro:'支持指纹和密码开锁，适合日常家庭使用。下单前请核对门体尺寸与安装条件。'},
    {id:'3', sku:'10003', name:'智能车载手机互联盒子', price:399, promo:'满300减40', discount:40, spec:'黑色 · USB接口', intro:'通过车载 USB 接口连接手机与车机，方便使用导航、音乐和通话功能。'},
    {id:'4', sku:'10004', name:'东风日产×同行者联名全屏智能车机', price:499, promo:'满300减40', discount:40, spec:'联名款 · 黑色', intro:'大屏呈现导航和影音内容，常用功能一屏可见。安装前请确认车辆中控尺寸。'}
  ];
  const key = 'sa.placements.v1';
  const defaultPlacement = {
    id:'SA-PUT-20261201', name:'车主商城精选好物', objectType:'商城商品', brand:'东风日产',
    productIds:catalog.map(p=>p.id), storeIds:[], shareRoleCodes:['ROLE_SA','ROLE_SERVICE','ROLE_SALES','ROLE_CS','ROLE_MANAGER'],
    shareRoleNames:['SA','服务顾问','销售顾问','客服专员','门店经理'], status:'已生效', updated:'2026-12-25 10:00:00', operator:'王运营'
  };
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved)) return saved;
    } catch (_) { /* Offline previews may not have browser storage. */ }
    return [defaultPlacement];
  }
  function save(rows) {
    try { localStorage.setItem(key,JSON.stringify(rows)); return true; }
    catch (_) { return false; }
  }
  function matches(row,source) {
    return row.status==='已生效' && (!row.storeIds.length || row.storeIds.includes(source.storeId)) &&
      row.shareRoleCodes.some(code=>source.roleCodes.includes(code));
  }
  function productPool(source) {
    const available = read().filter(row=>row.objectType==='商城商品' && matches(row,source));
    return catalog.filter(p=>available.some(row=>row.productIds.includes(p.id)));
  }
  function activityAllowed(activity,source) {
    const rows = read().filter(row=>row.objectId===activity.id);
    if (!rows.some(row=>row.configured)) return null;
    // A new draft must not mask another active placement for the same activity.
    return rows.some(row=>matches(row,source));
  }
  window.SASharing = {key, catalog, read, save, productPool, activityAllowed};
})();
