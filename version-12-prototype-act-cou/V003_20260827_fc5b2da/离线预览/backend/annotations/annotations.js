window.AnnotationData = {
  'activity-create': [{
    id: 1,
    target: '[data-anno="activity-store-scope"]',
    title: '适用门店功能说明',
    href: 'docs/activity-store.html',
    position: {placement:'top-right',offsetX:-12,offsetY:8}
  }, {
    id: 2,
    target: '.role-checkbox-grid',
    title: '普通活动允许分享角色',
    position: {placement:'top-right',offsetX:-12,offsetY:8},
    sections: {
      functionName: '分享角色配置',
      functionDesc: '在普通活动适用门店附近维护允许分享该活动的员工角色。',
      permissionScope: '活动中心运营。',
      dataSource: '服务助手角色列表，只作为候选值。',
      valueLogic: '员工任一有效角色命中即可分享；空值表示无人可分享。',
      fieldDesc: 'shareRoleCodes、storeScope。',
      interactionDesc: '创建/草稿期可选择，生效后锁定。',
      judgeRule: '角色不替代活动准入表达。',
      exceptionRule: '复制活动时重置为空。',
      otherDesc: '新增 SA分享配置时带出活动门店与角色，单独修改分享配置不影响原活动。'
    }
  }],
  'combo-edit': [{
    id: 1,
    target: '.role-checkbox-grid',
    title: '组合活动分享范围',
    position: {placement:'top-right',offsetX:-12,offsetY:8},
    sections: {
      functionName: '组合层门店与角色配置',
      functionDesc: '适用门店和允许分享角色统一配置在组合活动层。',
      permissionScope: '组合活动运营。',
      dataSource: '组合活动主数据与服务助手角色候选。',
      valueLogic: '子活动不重复配置；组合活动生效后锁定。',
      fieldDesc: 'storeScope、shareRoleCodes。',
      interactionDesc: '草稿期选择门店和角色。',
      judgeRule: '员工需同时命中门店和至少一个角色。',
      exceptionRule: '复制组合活动时角色清空。',
      otherDesc: 'SA分享配置默认带出父级门店与角色，允许单独修改。用户看一张大卡片，报表按子活动拆开。'
    }
  }],
  'sa-placement-manage': [{
    id: 1,
    target: '[data-anno="sa-placement-list"]',
    title: 'SA分享配置',
    position: {placement:'top-right',offsetX:-12,offsetY:8},
    sections: {
      functionName: 'SA分享配置',
      functionDesc: '选择一个普通活动、一个组合活动或多件商城商品，设置适用门店、允许分享角色和状态。',
      permissionScope: '活动分享运营管理员。',
      dataSource: '活动中心、组合活动中心、商城商品目录与服务助手角色列表。',
      valueLogic: '新增活动配置时带出来源活动的门店与角色。新增商品配置默认全部门店且未选角色。编辑时回显已保存的门店与角色。',
      fieldDesc: '配置 ID、名称、投放对象、对象快照、适用门店、允许分享角色、配置状态。',
      interactionDesc: '按商品 ID 或名称搜索，可多选，确认后回填商品 ID、名称和价格。配置状态前可选择门店或上传门店模板，并勾选允许分享角色。',
      judgeRule: '没有允许分享角色时不可生效。后台统一推券和非主动触发活动不进入候选池。',
      exceptionRule: '商品没有准入等级。混合列表的商品行显示横线，仅筛选商城商品时隐藏该列。',
      otherDesc: '门店与角色的调整仅保存到本条分享配置，不回写来源活动或商品。'
    }
  }],
  'sa-qr-settings': [{
    id: 1,
    target: '[data-anno="qr-duration-settings"]',
    title: '二维码有效时长',
    position: {placement:'top-right',offsetX:-12,offsetY:8},
    sections: {
      functionName: '二维码时长参数',
      functionDesc: '配置员工生成前可选择的固定时长、长期有效选项和默认值。',
      permissionScope: '活动分享运营管理员。',
      dataSource: '二维码参数配置。',
      valueLogic: '可选5分钟、1天、长期有效，初始默认5分钟。长期有效的活动码在所选活动全部结束时失效，商品码不设固定截止时间。',
      fieldDesc: '固定候选时长、长期有效、默认值、配置版本。',
      interactionDesc: '保存后只影响新生成二维码。',
      judgeRule: '至少启用一个时长，默认值必须属于已启用选项。',
      exceptionRule: '既有码不回写新参数。',
      otherDesc: '活动码保留生成时的员工、账号、角色、门店和活动集合。商品码保留当次选择的商品。'
    }
  }],
  'sa-poster-settings': [{
    id: 1,
    target: '[data-anno="poster-rule-settings"]',
    title: '分享海报默认规则配置',
    position: {placement:'top-right',offsetX:-12,offsetY:8},
    sections: {
      functionName: '后台海报规则配置',
      functionDesc: '维护员工端生成分享海报时读取的默认背景、标题、副标题和二维码引导语。',
      permissionScope: '活动分享运营管理员。',
      dataSource: '活动中心分享海报规则配置Mock。',
      valueLogic: '原型只演示一套当前已生效配置；员工端读取后仍可按既有流程编辑。',
      fieldDesc: '背景模式、背景名称、建议比例、默认三段文案、配置状态。',
      interactionDesc: '支持系统模板、上传背景图、刷新预览、恢复当前配置和保存反馈。',
      judgeRule: '海报展示规则不改变 SA分享配置中保存的门店与角色。',
      exceptionRule: '格式、像素尺寸、大小、配置粒度、模板数量与发布机制待确认。',
      otherDesc: '员工端编辑、预览、微信分享和保存继续沿用既有能力。'
    }
  }],
  'activity-overview': [{
    id: 1,
    target: '.activity-multi-trigger',
    title: '员工分享活动报表多活动查询',
    position: {placement:'bottom-right',offsetX:-12,offsetY:8},
    sections: {
      functionName: '多活动选择器',
      functionDesc: '通过可搜索弹窗选择普通活动、组合活动或组合子活动。',
      permissionScope: '按总部、区域、门店数据权限。',
      dataSource: '活动主数据与员工分享参与记录。',
      valueLogic: '一次最多选择20个查询对象；组合活动参与结果按子活动拆开。',
      fieldDesc: 'activityIds、activityTypes。',
      interactionDesc: '可选/已选页签跨页维护选择。',
      judgeRule: '活动条件内部为或，与其他条件为且。',
      exceptionRule: '不选活动表示全部授权活动。',
      otherDesc: '员工输入框为模糊匹配，无结果数上限。'
    }
  }],
  'coupon-overview': [{
    id: 1,
    target: '.table-shell',
    title: '员工分享卡券报表',
    position: {placement:'top-right',offsetX:-12,offsetY:8},
    sections: {
      functionName: '卡券来源与核销统计',
      functionDesc: '展示来源员工、主角色、门店、普通/组合子活动和卡券生命周期。',
      permissionScope: '按总部、区域、门店数据权限。',
      dataSource: '卡券实例、核销流水与员工分享来源快照。',
      valueLogic: '仅使用已核销/核销率，不使用已使用/使用率。',
      fieldDesc: 'employeeId、accountId、primaryRole、activityId、couponInstanceId。',
      interactionDesc: '支持查询、导出和详情下钻。',
      judgeRule: '历史SA数据并入并标记；无账号ID显示--。',
      exceptionRule: '导出继承当前权限和脱敏。',
      otherDesc: '渠道枚举继续使用SA动态二维码。'
    }
  }],
  'coupon-customer': [{
    id: 1,
    target: '.feature-scope-note',
    title: '客户维度上线后数据口径',
    position: {placement:'bottom-right',offsetX:-12,offsetY:8},
    sections: {
      functionName: '客户卡券聚合查询',
      functionDesc: '按来源员工账号 + oneID聚合该员工带来的客户与券实例。',
      permissionScope: '总部、区域、门店按既有组织权限只读查询和导出。',
      dataSource: '功能上线后的活动参与记录、子活动执行明细、券实例与核销流水。',
      valueLogic: '客户数按oneID去重，券数按券实例计数；同一客户在不同来源员工下分开统计。',
      fieldDesc: 'sourceAccountId、oneID、participationRecordId、childExecutionId、couponInstanceId。',
      interactionDesc: '支持客户查询、多活动查询、查看客户详情和逐券导出。',
      judgeRule: '仅纳入功能上线后产生的客户和券实例，不回补历史。',
      exceptionRule: '已过期未核销券仍可查看；真正已失效的券实例不纳入客户列表、详情或统计。',
      otherDesc: '是否再次促销由员工自行判断。'
    }
  }],
  'coupon-customer-detail': [{
    id: 1,
    target: '.customer-detail-banner',
    title: '客户券实例追踪',
    position: {placement:'bottom-right',offsetX:-12,offsetY:8},
    sections: {
      functionName: '客户卡券详情',
      functionDesc: '展示单个客户由指定来源员工带来的全部上线后券实例。',
      permissionScope: '继承员工分享卡券报表权限。',
      dataSource: '活动参与记录、组合父参与记录、子活动执行明细、券实例与核销流水。',
      valueLogic: '普通活动1条参与记录可关联N张券；组合活动每张券同时关联父参与记录和命中子活动执行明细。',
      fieldDesc: '券实例、活动/组合活动、子活动、VIN、领取时间、券状态、核销状态。',
      interactionDesc: '可查看券实例、反查参与记录、返回客户列表和按券实例导出。',
      judgeRule: '组合活动在客户列表按父活动计1个来源对象，详情按子活动和券实例逐条展示。',
      exceptionRule: '历史券不进入本页。',
      otherDesc: '页面数据为目标能力Mock，不证明正式跨中心接口已实现。'
    }
  }],
  'coupon-claim': [{
    id: 1,
    target: '.data-table',
    title: '参与记录与券实例稳定关联',
    position: {placement:'top-right',offsetX:-12,offsetY:8},
    sections: {
      functionName: '券实例查询、导出与来源反查',
      functionDesc: '一张券一行。卡券领取ID标识领取后生成的单张券，卡券ID标识该券使用的模板。',
      permissionScope: '员工分享卡券报表查询权限。',
      dataSource: '活动中心成功参与记录与卡券中心发券结果。',
      valueLogic: '普通活动为1参与记录对N券实例；组合活动为1父参与记录对N子执行、每个子执行再关联对应券实例。',
      fieldDesc: '核销码、核销状态、卡券名称、活动ID、卡券到期日期可用于筛选，并在列表、详情和导出中展示。',
      interactionDesc: '查询后可导出当前结果（CSV），点击卡券领取ID可查看详情并追踪参与记录。',
      judgeRule: '仅对功能上线后的新数据建立稳定关联。',
      exceptionRule: '本页展示和导出完整VIN，未绑定车辆时显示“-”。手机号和oneID仍脱敏。',
      otherDesc: '需要研发补齐跨中心字段、回写和查询链路。'
    }
  }]
};
