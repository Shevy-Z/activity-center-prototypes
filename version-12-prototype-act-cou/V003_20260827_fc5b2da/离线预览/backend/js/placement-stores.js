(function () {
  'use strict';

  var common = window.SACommon;
  var esc = common.escapeHtml;
  var beijing = [
    ['北京东西石景山','B0161'],['北京鑫达润城怀柔','B0160'],['东风日产北京认证三店','Y9916'],
    ['东风日产北京认证二店','Y9915'],['东风日产北京认证店','Y9904'],['广实北京店','Y9902'],
    ['北京博瑞','B0158'],['北京博瑞（旧）','B0152'],['北京东风南方西三旗','B0157'],
    ['北京君诚驰悦','B0155'],['及新车北京东日零售店','JSS16'],['北京汽车之家朝阳','B0153']
  ].map(function (row) { return {id: row[1], code: row[1], name: row[0]}; });
  var guangdong = window.SAReportData.stores.filter(function (store) { return store.available !== false; });
  var stores = guangdong.concat(beijing);

  function summary(ids) {
    if (!ids || !ids.length) return '品牌对应的全部门店';
    var names = ids.map(function (id) {
      var store = stores.find(function (item) { return item.id === id; });
      return store ? store.name : id;
    });
    return '指定' + ids.length + '家：' + names.join('、');
  }

  function control(form) {
    if (!form) return '';
    var ids = form.storeIds || [];
    return '<div class="store-scope-control">' +
      '<input class="store-count-input" data-placement-store-count aria-label="已选门店" readonly title="' + esc(summary(ids)) + '" value="已选择' + ids.length + '家专营店">' +
      '<button class="button primary" type="button" data-placement-store-open>选择门店</button>' +
      '<button class="button primary" type="button" data-placement-store-template><span class="store-action-icon" aria-hidden="true">⇩</span>下载模板</button>' +
      '<label class="button primary store-upload-button"><span class="store-action-icon" aria-hidden="true">↥</span>上传文件<input data-placement-store-upload type="file" accept=".csv,text/csv"></label></div>';
  }

  function branch(name, level, children) {
    return '<div data-placement-store-branch><div class="store-tree-row level-' + level + '">' +
      '<button type="button" class="store-tree-arrow" data-placement-store-toggle aria-expanded="true" aria-label="展开或收起' + esc(name) + '">⌄</button>' +
      '<label class="store-tree-row"><input type="checkbox" data-placement-store-group value="' + esc(name) + '">' + esc(name) + '</label></div>' +
      '<div data-placement-store-children>' + children + '</div></div>';
  }

  function province(name, items, ids) {
    return branch(name, 1, items.map(function (store) {
      var text = store.name + '（' + store.code + '）';
      return '<div data-placement-store-key="' + esc(('全国 ' + name + ' ' + text + ' ' + store.id).toLowerCase()) + '">' +
        '<label class="store-tree-row level-2"><span class="store-tree-spacer"></span>' +
        '<input type="checkbox" data-placement-store-id value="' + esc(store.id) + '"' +
        (ids.indexOf(store.id) >= 0 ? ' checked' : '') + '>' + esc(text) + '</label></div>';
    }).join(''));
  }

  // The modal checkboxes are a draft. Only confirmation updates the placement form.
  function selectedIds(modal) {
    return Array.from(modal.querySelectorAll('[data-placement-store-id]:checked'), function (input) { return input.value; });
  }

  function matchingStores(group) {
    return group.closest('[data-placement-store-branch]').querySelectorAll('[data-placement-store-key]:not([hidden]) input');
  }

  function updateSelection(modal) {
    modal.querySelector('[data-placement-store-total]').textContent = selectedIds(modal).length;
    modal.querySelectorAll('[data-placement-store-group]').forEach(function (group) {
      var items = matchingStores(group);
      var count = Array.from(items).filter(function (item) { return item.checked; }).length;
      group.checked = count > 0 && count === items.length;
      group.indeterminate = count > 0 && count < items.length;
      group.closest('[data-placement-store-branch]').hidden = !items.length;
    });
    modal.querySelector('[data-placement-store-empty]').hidden = !!modal.querySelector('[data-placement-store-key]:not([hidden])');
  }

  function expand(toggle, open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? '⌄' : '›';
    toggle.closest('[data-placement-store-branch]').querySelector('[data-placement-store-children]').hidden = !open;
  }

  function search(modal) {
    var query = modal.querySelector('[data-placement-store-search]').value.trim().toLowerCase();
    modal.querySelectorAll('[data-placement-store-key]').forEach(function (node) {
      node.hidden = node.getAttribute('data-placement-store-key').indexOf(query) < 0;
    });
    modal.querySelectorAll('[data-placement-store-toggle]').forEach(function (toggle) { expand(toggle, true); });
    updateSelection(modal);
  }

  function openSelector(form) {
    var ids = form.storeIds || [];
    var tree = branch('全国', 0, province('广东', guangdong, ids) + province('北京', beijing, ids));
    var body = '<div class="store-selector-search"><input data-placement-store-search type="search" placeholder="输入地区、门店名称或门店编码搜索" aria-label="搜索门店">' +
      '<button type="button" data-placement-store-find aria-label="搜索">⌕</button></div>' +
      '<div class="store-tree">' + tree + '<p data-placement-store-empty hidden>未找到匹配的门店</p></div>';
    var foot = '<div class="store-modal-count">已选择 <strong data-placement-store-total></strong> 家门店　适用门店为空时，默认品牌对应的全部门店可参与。</div>' +
      '<div class="store-modal-actions"><button class="button text" data-placement-store-clear type="button">清空已选</button>' +
      '<button class="button primary" data-placement-store-confirm type="button">确认</button>' +
      '<button class="button" data-close-modal type="button">取消</button></div>';
    common.openModal('关联门店', body, foot, 'store-selector-modal');
    var modal = document.getElementById('businessModal');
    var query = modal.querySelector('[data-placement-store-search]');
    query.addEventListener('input', function () { search(modal); });
    updateSelection(modal);
    query.focus();
  }

  function downloadTemplate() {
    var example = beijing.slice(0, 2).map(function (store) { return store.name + ',' + store.code; });
    var csv = '\uFEFF门店名称,门店编码\r\n' + example.join('\r\n') + '\r\n';
    var url = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
    var link = document.createElement('a');
    link.href = url;
    link.download = 'SA分享适用门店导入模板.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function csvRow(line, number) {
    var cells = [];
    var fields = /(?:"((?:[^"]|"")*)"|([^",]*)),/y;
    var source = line + ',';
    while (fields.lastIndex < source.length) {
      var match = fields.exec(source);
      if (!match) throw new Error('第' + number + '行格式错误，请使用下载的 CSV 模板');
      cells.push((match[1] === undefined ? match[2] : match[1].replace(/""/g, '"')).trim());
    }
    return cells;
  }

  function parseStores(text) {
    var lines = text.replace(/^\uFEFF/, '').split(/\r\n?|\n/);
    var header = csvRow(lines[0], 1);
    var codeIndex = header.indexOf('门店编码');
    var nameIndex = header.indexOf('门店名称');
    if (codeIndex < 0 || header.length !== (nameIndex < 0 ? 1 : 2)) {
      throw new Error('请使用含“门店名称”和“门店编码”的 CSV 模板');
    }
    var ids = new Set();
    lines.slice(1).forEach(function (line, index) {
      if (!line.trim()) return;
      var number = index + 2;
      var cells = csvRow(line, number);
      var prefix = '第' + number + '行';
      if (cells.length !== header.length) throw new Error(prefix + '列数与模板不符');
      if (!cells[codeIndex]) throw new Error(prefix + '缺少门店编码');
      var code = cells[codeIndex].toUpperCase();
      var store = stores.find(function (item) { return item.code === code || item.id === code; });
      if (!store) throw new Error(prefix + '门店编码不存在或不可用');
      if (cells[nameIndex] && cells[nameIndex] !== store.name) throw new Error(prefix + '门店名称与编码不匹配');
      ids.add(store.id);
    });
    if (!ids.size) throw new Error('请填写至少一家门店后再上传');
    return Array.from(ids);
  }

  async function upload(input, form) {
    var file = input.files[0];
    if (!file) return;
    input.value = '';
    if (!/\.csv$/i.test(file.name)) return common.showToast('请上传 CSV 格式的门店文件');
    input.disabled = true;
    try {
      var bytes = await file.arrayBuffer();
      var text;
      try {
        text = new TextDecoder('utf-8', {fatal: true}).decode(bytes);
      } catch (e) {
        text = new TextDecoder('gb18030').decode(bytes);
      }
      var ids = parseStores(text);
      if (!input.isConnected) return;
      form.storeIds = ids;
      window.SAApp.render();
      common.showToast('已导入' + ids.length + '家专营店');
    } catch (error) {
      if (input.isConnected) common.showToast(error.message || '文件读取失败，请重新上传');
    } finally {
      input.disabled = false;
    }
  }

  function click(event, form) {
    if (!form) return false;
    var target = event.target;
    if (target.closest('[data-placement-store-open]')) {
      openSelector(form);
      return true;
    }
    if (target.closest('[data-placement-store-template]')) {
      downloadTemplate();
      return true;
    }
    var modal = target.closest('#businessModal.open.store-selector-modal');
    if (!modal) return false;
    var toggle = target.closest('[data-placement-store-toggle]');
    if (toggle) {
      expand(toggle, toggle.getAttribute('aria-expanded') !== 'true');
    } else if (target.closest('[data-placement-store-find]')) {
      search(modal);
    } else if (target.closest('[data-placement-store-clear]')) {
      modal.querySelectorAll('[data-placement-store-id]').forEach(function (item) { item.checked = false; });
      updateSelection(modal);
    } else if (target.closest('[data-placement-store-confirm]')) {
      form.storeIds = selectedIds(modal);
      common.closeModal();
      window.SAApp.render();
    } else {
      return false;
    }
    return true;
  }

  function change(event, form) {
    if (!form) return false;
    var target = event.target;
    if (target.matches('[data-placement-store-upload]')) {
      upload(target, form);
      return true;
    }
    if (!target.matches('[data-placement-store-id], [data-placement-store-group]')) return false;
    if (target.matches('[data-placement-store-group]')) {
      matchingStores(target).forEach(function (item) { item.checked = target.checked; });
    }
    updateSelection(target.closest('#businessModal'));
    return true;
  }

  window.PlacementStores = {control: control, click: click, change: change, summary: summary};
})();
