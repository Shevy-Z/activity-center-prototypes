window.AnnotationData = {
  'sa-select': [{
    id: 1,
    target: '.sa-rule-note',
    title: '员工活动池权限过滤',
    position: {placement:'bottom-right',offsetX:-8,offsetY:8},
    sections: {
      functionName: '可分享活动过滤',
      functionDesc: '按活动投放、账号状态、唯一门店与员工任一命中角色过滤活动。',
      permissionScope: '当前服务助手登录员工。',
      dataSource: 'SA分享配置中保存的适用门店、允许分享角色与服务助手员工快照。',
      valueLogic: '活动有效、投放有效、账号有效、门店命中且至少一个角色命中时展示。',
      fieldDesc: 'employeeId、accountId、storeId、roleCodes、shareRoleCodes。',
      interactionDesc: '被过滤对象不展示，不进入全选和二维码冻结范围。',
      judgeRule: '允许分享角色为空表示无人可分享。',
      exceptionRule: '无任何命中活动时展示空业务态；无权限时入口不展示。',
      otherDesc: '活动选择数量不设业务上限。切换到“选择商品”可生成独立的商品码，商城商品不使用活动准入等级。'
    }
  }, {
    id: 2,
    target: '[data-generate-qr]',
    title: '生成前选择有效期',
    position: {placement:'top-right',offsetX:-10,offsetY:8},
    sections: {
      functionName: '二维码有效期抽屉',
      functionDesc: '生成前从后台候选项选择固定时长或长期有效，默认值预选。',
      permissionScope: '当前有分享权限的员工。',
      dataSource: '后台二维码参数配置。',
      valueLogic: '可选5分钟、1天、长期有效，初始默认5分钟。长期有效的二维码在所选活动全部结束时失效。',
      fieldDesc: '有效期模式、时长、预计失效时间。',
      interactionDesc: '确认后生成；取消不生成。',
      judgeRule: '不可自由输入。',
      exceptionRule: '重新生成时再次选择。',
      otherDesc: '生成时冻结员工、账号、全部角色、主角色、命中角色、门店与活动集合。'
    }
  }, {
    id: 3,
    target: '.employee-quick-entry',
    title: '本人业务快捷入口',
    position: {placement:'bottom-right',offsetX:-8,offsetY:8},
    sections: {
      functionName: '二维码与数据双入口',
      functionDesc: '点击“我的二维码”查看活动码或商品码，点击“我的分享数据”查看本人统计。',
      permissionScope: '当前服务助手登录员工。',
      dataSource: '当前账号二维码记录与本人分享报表。',
      valueLogic: '我的二维码展示当前账号记录；我的分享数据仅统计当前账号。',
      fieldDesc: '有效二维码数、活动参与、领券、核销、商品扫码数与下单数。',
      interactionDesc: '在“我的分享数据”中打开“商品”，查看累计数据和各商品的扫码数、下单数。',
      judgeRule: '两个入口同级，不使用更多菜单二次收纳。',
      exceptionRule: '有权限但无可分享活动时仍可查看历史二维码和本人数据。',
      otherDesc: '无分享权限状态不展示本业务入口。'
    }
  }],
  'sa-qr-list': [{
    id: 1,
    target: '.qr-history-list',
    title: '我的二维码',
    position: {placement:'top-right',offsetX:-10,offsetY:8},
    sections: {
      functionName: '本人二维码记录',
      functionDesc: '展示当前员工账号生成的活动码、商品码及其有效状态。',
      permissionScope: '当前员工账号。',
      dataSource: '二维码生成记录与冻结快照。',
      valueLogic: '员工主数据变化不回写历史记录。',
      fieldDesc: '生成时间、时长、有效状态、活动数或商品数。',
      interactionDesc: '活动码可查看海报与活动快照。商品码可查看所选商品、本码扫码数和下单数，有效时可保存二维码或复制链接。',
      judgeRule: '回看或保存二维码不会生成新码，也不计用户扫码。',
      exceptionRule: '本期不支持手动作废。',
      otherDesc: '移动端无导出。'
    }
  }],
  'sa-qr-detail': [{
    id: 1,
    target: '.qr-share-effect-card',
    title: '二维码客户分享效果',
    position: {placement:'top-right',offsetX:-10,offsetY:8},
    sections: {
      functionName: '历史二维码海报预览',
      functionDesc: '二维码详情默认展示客户收到的完整海报，并可切换查看纯二维码。',
      permissionScope: '当前二维码所属员工账号。',
      dataSource: '二维码生成记录、海报文案与来源员工/门店冻结快照。',
      valueLogic: '海报与二维码保持同一sceneId、活动数和来源快照；有效期仅在内部信息区查看。',
      fieldDesc: '标题、副标题、引导语、二维码、活动数、员工姓名、门店。',
      interactionDesc: '默认海报效果；点击二维码后在原区域切换，不跳转新页。',
      judgeRule: '客户海报不展示员工角色、二维码有效期、员工ID、账号ID或sceneId。',
      exceptionRule: '过期记录仍可查看原海报，但海报明确显示已过期。',
      otherDesc: '内部冻结信息在海报下方单独展示。'
    }
  }],
  'sa-poster-editor': [{
    id: 1,
    target: '.poster-rule-source-note',
    title: '读取后台海报规则',
    position: {placement:'bottom-right',offsetX:-10,offsetY:8},
    sections: {
      functionName: '海报默认规则读取',
      functionDesc: '打开员工端海报编辑页时，读取后台当前已生效的默认背景和三段文案。',
      permissionScope: '当前员工账号。',
      dataSource: '活动中心后台分享海报规则配置及当前sceneId。',
      valueLogic: '默认值只作为员工编辑起点；员工端现有编辑、预览、微信分享和保存流程不变。',
      fieldDesc: 'configId、configStatus、defaultBackground、defaultTitle、defaultSubtitle、defaultGuide。',
      interactionDesc: '员工可继续上传底图、修改文案并即时预览。',
      judgeRule: '原型读取一套已生效配置；正式配置粒度、模板数量与发布/生效版本待确认。',
      exceptionRule: '员工端继续沿用现有上传校验和异常提示。',
      otherDesc: '海报编辑不影响 SA分享配置中的适用门店和允许分享角色。'
    }
  }],
  'sa-coupon-list': [{
    id: 1,
    target: '.report-list',
    title: '卡券列表到期提醒',
    position: {placement:'top-right',offsetX:-8,offsetY:8},
    sections: {
      functionName: '即将到期Tag',
      functionDesc: '对当前员工来源券实例汇总，券模板下有距到期日0至7个自然日的符合券时展示Tag。',
      permissionScope: '当前服务助手登录员工本人。',
      dataSource: '功能上线后的券实例状态与到期日。',
      valueLogic: '最小演示按券模板聚合Tag数量。',
      fieldDesc: 'templateId、expiresAt、couponStatus、redemptionStatus。',
      interactionDesc: 'Tag仅做列表提醒，点击卡片仍进入现有卡券详情。',
      judgeRule: '已核销、已过期、已失效或已作废券不展示Tag。',
      exceptionRule: '同一客户多张券的正式聚合与排序待确认。',
      otherDesc: '本期仅前端Tag，不包含Push、短信、消息通知或待办。'
    }
  }],
  'activity-aggregation-unbound': [{
    id: 1,
    target: '.combo-activity-card',
    title: '组合活动绑车前状态',
    position: {placement:'top-right',offsetX:-10,offsetY:8},
    sections: {
      functionName: '组合活动单卡片',
      functionDesc: '绑车前展示大活动基本信息，卡券区域整体不渲染。',
      permissionScope: '扫码用户。',
      dataSource: '二维码冻结活动与组合活动基本信息。',
      valueLogic: '没有VIN时不判断人群包。',
      fieldDesc: '活动名、期限和去绑车入口；无卡券占位区。',
      interactionDesc: '不可勾选，可去绑车。',
      judgeRule: '不展示人群包、具体券或待解锁占位。',
      exceptionRule: '绑车完成后不回跳，需重新扫码。',
      otherDesc: '用户侧不展示活动等级分区。'
    }
  }],
  'activity-aggregation': [{
    id: 1,
    target: '.source-card',
    title: '分享员工公开信息',
    position: {placement:'bottom-left',offsetX:8,offsetY:8},
    sections: {
      functionName: '扫码来源展示',
      functionDesc: '仅展示“由{门店}·{员工姓名}分享”和活动数量。',
      permissionScope: '扫码用户。',
      dataSource: 'sceneId内冻结的来源快照。',
      valueLogic: '最终归属在活动成功执行时按最后触点确认。',
      fieldDesc: '门店、员工姓名、活动数量。',
      interactionDesc: '只读展示。',
      judgeRule: '不展示员工角色、二维码有效期、工号、手机号或账号ID。',
      exceptionRule: '历史SA数据仅在后台报表标记。',
      otherDesc: '渠道枚举仍为SA动态二维码。'
    }
  }, {
    id: 2,
    target: '.combo-activity-card',
    title: '组合活动VIN匹配结果',
    position: {placement:'top-right',offsetX:-10,offsetY:8},
    sections: {
      functionName: '组合活动动态卡券',
      functionDesc: '绑车后在原卡片内汇总当前VIN命中的全部卡券。',
      permissionScope: '扫码用户。',
      dataSource: '组合活动、当前VIN和各子活动人群包匹配结果。',
      valueLogic: '组合活动唯一键为组合活动ID + VIN。',
      fieldDesc: '命中子活动数、全部专属卡券和权益。',
      interactionDesc: '切换VIN后刷新原卡片。',
      judgeRule: '同一VIN满足多个子活动时全部执行，无优先级和顺序。',
      exceptionRule: '多重命中不阻断且不记异常。',
      otherDesc: '用户看一张大卡片，报表按子活动拆开。'
    }
  }],
  'sa-customer-list': [{
    id: 1,
    target: '.customer-search',
    title: '客户查询与跟进',
    position: {placement:'bottom-right',offsetX:-8,offsetY:8},
    sections: {
      functionName: '客户列表',
      functionDesc: '默认显示全部客户，可切换到“商品扫码”或“活动领券”。扫过有效商品码即可进入列表，无需下单或领券。',
      permissionScope: '当前服务助手登录员工本人。',
      dataSource: '本人的商品扫码记录、模拟订单、上线后归属本人的券实例及核销记录。',
      valueLogic: '按当前员工账号和客户 oneID 合并记录。同一客户只计一人，不展示 oneID。手机号和 VIN 脱敏显示。',
      fieldDesc: '可按脱敏手机号、客户编号或 VIN 后四位查询。商品扫码客户的手机号下方展示脱敏 VIN，多车去重，未关联车辆时显示“暂无关联车辆”。商品扫码支持商品名称及下单状态，活动领券支持卡券名称及卡券状态。',
      interactionDesc: '点击查询后选择客户查看明细。返回列表保留筛选条件，点击重置清除条件。',
      judgeRule: '先按名称筛选商品，再按匹配商品的订单笔数判断客户是否下单。卡券名称和状态须同时匹配同一张券。',
      exceptionRule: '已失效、已作废的券不参与统计。同次扫码访问刷新或返回商品列表不重复计数。',
      otherDesc: '无本地扫码记录时展示标有“示例”的商品扫码数据。首次扫码后由本浏览器的记录替换。示例不计入商品报表。'
    }
  }],
  'sa-customer-detail': [{
    id: 1,
    target: '.customer-share-rule',
    title: '从客户详情再次分享',
    position: {placement:'bottom-right',offsetX:-8,offsetY:8},
    sections: {
      functionName: '发起活动分享',
      functionDesc: '详情含卡券时，员工可从底部按钮进入普通活动分享流程。仅有商品扫码记录时不显示该按钮。',
      permissionScope: '所有当前仍有活动分享权限的员工角色。',
      dataSource: '当前员工账号可分享活动池。',
      valueLogic: '新二维码不绑定当前客户，可被转发，不建立原券到新券的特殊链路。',
      fieldDesc: '券实例、来源普通/组合活动、子活动、VIN、参与记录、核销状态。',
      interactionDesc: '点击底部按钮回到活动选择页，再走时长、二维码、海报和微信分享流程。',
      judgeRule: '生成时按普通分享规则校验；实际参与前再次校验准入、互斥和参与唯一性。',
      exceptionRule: '新码仅进入我的二维码；实际领券记录归属于真实扫码参与客户。',
      otherDesc: '系统不定义长期未核销阈值、频控或待跟进任务。'
    }
  }, {
    id: 2,
    target: '.customer-coupon-list',
    title: '券实例到期提醒',
    position: {placement:'top-left',offsetX:8,offsetY:8},
    sections: {
      functionName: '单券即将到期Tag',
      functionDesc: '在客户详情券实例上展示即将到期Tag与到期日。',
      permissionScope: '当前员工本人的来源客户。',
      dataSource: '券实例到期日与生命周期状态。',
      valueLogic: '按券实例独立判定。从筛选后的客户列表进入时，详情和数量只包含符合条件的券。',
      fieldDesc: 'couponId、expiresAt、couponStatus、redemptionStatus。',
      interactionDesc: 'Tag无独立动作，不改变现有再次分享入口。',
      judgeRule: '参考日至到期日为0至7个自然日，且未核销、未过期、未失效、未作废。',
      exceptionRule: '缺失到期日或状态不符合时不展示Tag。',
      otherDesc: '不扩展自动补券、定向发券、Push、短信、消息或待办。'
    }
  }, {
    id: 3,
    target: '.customer-detail-hero',
    title: '客户详情',
    position: {placement:'top-right',offsetX:-8,offsetY:8},
    sections: {
      functionName: '商品扫码与活动领券明细',
      functionDesc: '查看该客户扫过的商品及领取的活动券。详情沿用列表的筛选条件。',
      permissionScope: '当前员工本人的来源客户。',
      dataSource: '本浏览器的商品扫码记录、模拟订单及活动领券记录。',
      valueLogic: '同一商品合并展示。一次扫码包含多件商品时，每件商品各计一次，每笔订单只计入所购商品。',
      fieldDesc: '商品图片、商品名称、最近扫码时间、扫码数、下单数。卡券按张展示来源、时间和核销状态。',
      interactionDesc: '返回列表时保留原查询条件。',
      judgeRule: '同次访问刷新或返回不重复计数，购买多件也按实际订单笔数统计。',
      exceptionRule: '只扫商品码、没有领券或下单的客户仍可查看商品明细。',
      otherDesc: '手机号和 VIN 脱敏显示，不展示 oneID，不提供移动端导出。'
    }
  }]
};
