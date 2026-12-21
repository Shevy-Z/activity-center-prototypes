(() => {
  'use strict';

  // 与 SA 原型的门店选择器、服务助手角色列表使用相同的演示编码。
  const regions = {
    北京: [
      ['北京东西石景山', 'B0161'], ['北京鑫达润城怀柔', 'B0160'], ['东风日产北京认证三店', 'Y9916'],
      ['东风日产北京认证二店', 'Y9915'], ['东风日产北京认证店', 'Y9904'], ['广实北京店', 'Y9902'],
      ['北京博瑞', 'B0158'], ['北京博瑞（旧）', 'B0152'], ['北京东风南方西三旗', 'B0157'],
      ['北京君诚驰悦', 'B0155'], ['及新车北京东日零售店', 'JSS16'], ['北京汽车之家朝阳', 'B0153']
    ],
    广东: [
      ['广州花都专营店', 'GZ-HD-001'], ['佛山南海专营店', 'FS-NH-002'],
      ['东莞寮步专营店', 'DG-LB-003'], ['深圳龙岗专营店', 'SZ-LG-004']
    ]
  };
  const storeNames = new Map(Object.values(regions).flat().map(([name, code]) => [code, name]));
  const roles = [
    ['SA', 'ROLE_SA'], ['服务顾问', 'ROLE_SERVICE'], ['销售顾问', 'ROLE_SALES'],
    ['客服专员', 'ROLE_CS'], ['门店经理', 'ROLE_MANAGER']
  ];
  const create = () => ({stores: [], roles: []});
  const storeHint = '适用门店为空时，默认品牌对应的全部门店可参与';
  const countLabel = codes => '已选择' + codes.length + '家专营店';
  const field = (title, body) => `
    <div class="extra-step-row" role="group" aria-label="${title}">
      <div class="extra-step-label">${title}：</div>
      <div class="extra-step-body">${body}</div>
    </div>`;

  function render(scope, locked, renderField = field) {
    const storedNames = scope.stores.map(code => storeNames.get(code)).filter(Boolean).join('、');
    const disabled = locked ? ' disabled' : '';
    const storeControls = `
      <div class="store-scope-control">
        <input class="text-input store-count-input" type="text" value="${countLabel(scope.stores)}" aria-label="适用门店选择结果" readonly>
        <button type="button" data-open-store-selector${disabled}>选择门店</button>
        <button type="button" data-store-template-download${disabled}><span aria-hidden="true">⇩</span>下载模板</button>
        <button type="button" data-store-upload${disabled}><span aria-hidden="true">↥</span>上传文件</button>
        <input type="file" data-store-file-upload accept=".csv" aria-label="上传门店 CSV 文件" hidden${disabled}>
      </div>
      <p class="help">${storeHint}</p>
      <p class="help">${locked ? storedNames || '未选择门店' : '支持按组织树选择门店，也可下载模板后批量上传。'}</p>
      <p class="help" role="status" data-store-feedback></p>`;
    const roleControls = `
      <div class="role-checkbox-grid">${roles.map(([name, code]) => `
        <label class="role-option">
          <input type="checkbox" data-share-role="activity" value="${code}" aria-label="${name}"${scope.roles.includes(code) ? ' checked' : ''}${disabled}>
          <span><strong>${name}</strong><small>${code}</small></span>
        </label>`).join('')}
      </div>
      <p class="help">${locked ? '当前分享范围仅供查看。' : '候选角色读取服务助手；员工任一有效角色命中即可分享。'} 空值表示无人可分享。</p>`;
    return '<div class="sharing-scope">' + renderField('适用门店', storeControls, false) + renderField('允许分享角色', roleControls, false) + '</div>';
  }

  function chooseStores(current, confirm) {
    const selected = new Set(current);
    const dialog = document.createElement('dialog');
    dialog.className = 'scope-store-dialog';
    dialog.setAttribute('aria-label', '关联门店');
    dialog.innerHTML = `
      <div class="dialog-heading"><h2>关联门店</h2><button class="close" type="button" data-close-modal aria-label="关闭">×</button></div>
      <input class="text-input" type="search" data-store-search placeholder="输入关键词搜索" aria-label="搜索组织、门店名称或编码" autofocus>
      <div data-store-tree></div>
      <footer>
        <div>
          <span aria-live="polite">已选择 <strong data-store-selected-count></strong> 家门店</span>
          <p class="help">${storeHint}</p>
        </div>
        <button type="button" data-confirm-store-selector>确认</button>
        <button type="button" class="secondary" data-close-modal>取消</button>
      </footer>`;
    const tree = dialog.querySelector('[data-store-tree]');
    const search = dialog.querySelector('[data-store-search]');
    const leaf = ([name, code]) => `
      <label class="scope-store-leaf">
        <input type="checkbox" data-store-choice value="${code}"${selected.has(code) ? ' checked' : ''}>
        <span>${name}<small>门店编码：${code}</small></span>
      </label>`;
    const branch = (title, children) => children ? `
      <div class="scope-store-branch">
        <div>
          <button type="button" data-toggle-branch aria-label="展开或收起${title}" aria-expanded="true">›</button>
          <label><input type="checkbox" data-store-group="${title}">${title}</label>
        </div>
        <div class="scope-store-children">${children}</div>
      </div>` : '';
    const leaves = group => group.closest('.scope-store-branch').querySelectorAll('[data-store-choice]');

    function updateCounts() {
      tree.querySelectorAll('[data-store-group]').forEach(group => {
        const stores = [...leaves(group)];
        const count = stores.filter(item => item.checked).length;
        group.checked = count === stores.length;
        group.indeterminate = count > 0 && count < stores.length;
      });
      dialog.querySelector('[data-store-selected-count]').textContent = selected.size;
    }

    function searchStores() {
      const query = search.value.trim().toLowerCase();
      const results = Object.entries(regions).map(([area, stores]) => {
        const matches = stores.filter(([name, code]) =>
          ['东风日产-日产', '全国', area, name, code].some(text => text.toLowerCase().includes(query)));
        return branch(area, matches.map(leaf).join(''));
      }).join('');
      tree.innerHTML = branch('东风日产-日产', branch('全国', results)) ||
        '<p class="help" role="status">未找到匹配的门店，请尝试其他名称或编码。</p>';
      tree.scrollTop = 0;
      updateCounts();
    }
    search.oninput = searchStores;
    tree.onclick = event => {
      const button = event.target.closest('[data-toggle-branch]');
      if (!button) return;
      const children = button.parentElement.nextElementSibling;
      children.hidden = !children.hidden;
      button.setAttribute('aria-expanded', String(!children.hidden));
    };
    tree.onchange = ({target}) => {
      // 筛选时仅联动树内的匹配门店，保留其他已选项。
      const affected = target.matches('[data-store-group]') ? leaves(target) : [target];
      affected.forEach(item => {
        item.checked = target.checked;
        if (item.checked) selected.add(item.value);
        else selected.delete(item.value);
      });
      updateCounts();
    };
    dialog.querySelectorAll('[data-close-modal]').forEach(button => button.onclick = () => dialog.close());
    dialog.querySelector('[data-confirm-store-selector]').onclick = () => {
      confirm([...selected]);
      dialog.close();
    };
    dialog.onclose = () => dialog.remove();
    searchStores();
    document.body.append(dialog);
    dialog.showModal();
  }

  const heading = '门店名称,门店编码';
  function downloadTemplate() {
    const csv = [heading, ...regions.北京.slice(0, 2).map(row => row.join(',')), ''].join('\r\n');
    const link = document.createElement('a');
    link.download = '活动适用门店导入模板.csv';
    link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], {type: 'text/csv;charset=utf-8'}));
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function readStores(text) {
    const rows = text.replace(/^\uFEFF/, '').split(/\r\n?|\n/);
    // 演示库的名称和编码均不含逗号或换行，兼容 Excel 导出的双引号。
    const fields = row => row.split(',').map(value => value.trim().replace(/^"([^"]*)"$/, '$1').trim());
    if (fields(rows[0]).join(',') !== heading) throw Error('表头应为“门店名称,门店编码”，请使用下载的 CSV 模板。');
    const codes = [];
    for (let i = 1; i < rows.length; i++) {
      if (!rows[i].trim()) continue;
      const values = fields(rows[i]);
      const [name, code] = values;
      const prefix = '第 ' + (i + 1) + ' 行';
      if (values.length !== 2 || !name || !code) throw Error(prefix + '应填写门店名称和门店编码两列。');
      if (!storeNames.has(code)) throw Error(prefix + '的门店编码不在组织树中。');
      if (storeNames.get(code) !== name) throw Error(prefix + '的门店名称与编码不匹配。');
      codes.push(code);
    }
    if (!codes.length) throw Error('请在表头下方填写至少一家门店。');
    return codes;
  }

  function bind(container, scope, locked) {
    const root = container.matches('.sharing-scope') ? container : container.querySelector('.sharing-scope');
    if (!root || locked) return;
    const find = selector => root.querySelector(selector);
    const status = find('[data-store-feedback]');
    const upload = find('[data-store-file-upload]');
    function feedback(message, error = false) {
      status.textContent = message;
      status.classList.toggle('scope-error', error);
    }
    function setStores(codes) {
      scope.stores = codes;
      find('.store-count-input').value = countLabel(codes);
      feedback('');
    }
    find('[data-open-store-selector]').onclick = () => chooseStores(scope.stores, setStores);
    find('[data-store-template-download]').onclick = downloadTemplate;
    find('[data-store-upload]').onclick = () => upload.click();
    upload.onchange = async () => {
      const file = upload.files[0];
      if (!file) return;
      upload.value = '';
      if (!/\.csv$/i.test(file.name)) return feedback('请上传 CSV 格式的门店文件。', true);
      let text;
      try {
        text = await file.text();
      } catch {
        return feedback('文件读取失败，请重新选择。', true);
      }
      if (!root.isConnected) return;
      try {
        const codes = readStores(text);
        const merged = [...new Set([...scope.stores, ...codes])];
        const added = merged.length - scope.stores.length;
        setStores(merged);
        feedback('已新增 ' + added + ' 家门店。' + (codes.length > added ? '已跳过 ' + (codes.length - added) + ' 条重复记录。' : ''));
      } catch (error) {
        feedback(error.message + ' 已选门店未变更。', true);
      }
    };
    root.querySelectorAll('[data-share-role]').forEach(input => {
      input.onchange = () => {
        scope.roles = [...root.querySelectorAll('[data-share-role]:checked')].map(option => option.value);
      };
    });
  }

  function summary(scope) {
    const selected = roles.filter(([, code]) => scope.roles.includes(code)).map(([name]) => name);
    return [['适用门店', countLabel(scope.stores) + '。' + storeHint + '。'], ['允许分享角色', selected.join('、') || '未选择（无人可分享）']];
  }

  window.SharingScope = {create, render, bind, summary};
})();
