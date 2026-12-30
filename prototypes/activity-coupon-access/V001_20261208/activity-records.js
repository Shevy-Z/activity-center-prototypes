(() => {
  'use strict';

  // 不带 activity 参数的原有直链仍读写交接版的草稿。
  const param = new URLSearchParams(location.search).get('activity');
  const suffix = id => id ? ':' + id : '';
  const scope = suffix(/^\d{1,20}$/.test(param) ? param : '');
  const basicKey = 'activity-coupon-basic-v001';
  const editor = id => 'index.html' + (id ? '?activity=' + id : '') + '#basic-info';
  const newId = () => String(Date.now()) + String(Math.floor(Math.random() * 1e6)).padStart(6, '0');

  const connectedTriggers = ['participate', 'push'];

  // 列表和编辑页以相同规则读取旧车联草稿，保存前不改写浏览器中的记录。
  function readBasic(key) {
    const data = JSON.parse(localStorage.getItem(key));
    const v = data?.variants?.connected;
    if (v && typeof v === 'object') {
      if (!connectedTriggers.includes(v.trigger)) v.trigger = 'participate';
      if (!Array.isArray(v.subjects) || v.subjects.some(id => id !== 'factory')) v.subjects = ['factory'];
      v.type = '';
      v.syncMall = false;
      if (data.kind === 'connected') delete data.demoType;
      for (const field of ['preheat', 'issueStatus', 'scene', 'pushType']) delete v[field];
    }
    return data;
  }

  function readAll() {
    const records = new Map();
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key !== basicKey && !key.startsWith(basicKey + ':')) continue;
      const id = key.slice(basicKey.length + 1);
      if (id && !/^\d{1,20}$/.test(id)) continue;
      try {
        const data = readBasic(key);
        if (data && typeof data === 'object') records.set(id, data);
      } catch { /* 单条旧数据损坏不影响其他记录 */ }
    }
    return records;
  }

  function openSteps() {
    const request = indexedDB.open('activity-coupon-extra-steps-v001', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('drafts');
    return request;
  }
  // 只读取本页本地活动对应的卡券，避免在基本信息中重复维护关联关系。
  function readCoupons(records, update) {
    if (!records.length || !window.indexedDB) return;
    const request = openSteps();
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction('drafts');
      for (const row of records) {
        const context = row.kind + '-' + row.data.variants?.[row.kind]?.prize;
        const read = tx.objectStore('drafts').get('all' + suffix(row.id));
        read.onsuccess = () => {
          const cards = read.result?.[context]?.coupon?.cards;
          if (cards) update(row, cards.map(c => c.coupon).filter(Boolean).join('、') || '-');
        };
      }
      db.close();
    };
  }

  window.ActivityRecords = {
    scope, basicKey, editor, newId, readBasic, readAll, openSteps, readCoupons, connectedTriggers,
    save(id, data) { localStorage.setItem(basicKey + suffix(id), JSON.stringify(data)); }
  };
})();
