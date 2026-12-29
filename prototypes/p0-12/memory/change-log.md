# 项目变更记录

## 2026-12-29

- [活动适用门店](https://shevy-z.github.io/activity-center-prototypes/p12/)改用站内短链接。打开原链接会转到对应页面，保留网址中的参数和页面定位。从员工分享入口打开[SA 活动池校验](https://shevy-z.github.io/activity-center-prototypes/p12/?sidebar=employee-sharing#sa-pool)时，保留员工分享侧栏和选中的菜单。

## 2026-12-25

- 从员工分享入口进入“SA活动池校验”时，共用侧栏的“活动分享配置”更名为“SA分享配置”。点击后进入 V003 的配置列表，常规入口的侧栏保持不变。 [SA 活动池](../index.html?sidebar=employee-sharing#sa-pool) · [SA分享配置](../../../version-12-prototype-act-cou/V003_20260827_fc5b2da/离线预览/backend/index.html#sa-placement-manage) · [46e42d8](https://github.com/Shevy-Z/activity-center-prototypes/commit/46e42d8)

## 2026-12-21

- 活动表单、选择门店和清空确认弹窗、SA 活动池及门店范围说明统一提示。适用门店为空时，默认品牌对应的全部门店可参与。选店弹窗打开时暂时隐藏悬浮的返回首页按钮，避免遮挡确认操作。 [活动表单](../index.html#activity-form) · [SA 活动池](../index.html?sidebar=employee-sharing#sa-pool) · [79c8d00](https://github.com/Shevy-Z/activity-center-prototypes/commit/79c8d00)
- 通过员工分享入口打开 SA 活动池校验时，左侧使用组合活动列表的完整菜单并高亮“SA活动池校验”。普通入口的侧栏保持不变。点击“保客活动创建”先打开活动列表，点击“新增”进入基本信息。点击“组合活动列表”打开组合活动列表。 [活动池校验](../index.html?sidebar=employee-sharing#sa-pool) · [290b991](https://github.com/Shevy-Z/activity-center-prototypes/commit/290b991)
- 从 V001 左侧的“保客活动”展开“活动设置”，点击“SA活动池校验”即可打开 P0-12 的活动池校验页，显示员工分享后台侧栏并选中“SA活动池校验”。 [V001 活动列表](../../activity-coupon-access/V001_20261208/activity-list.html) · [活动池校验](../index.html?sidebar=employee-sharing#sa-pool) · [bf54e77](https://github.com/Shevy-Z/activity-center-prototypes/commit/bf54e77)
- 从 SA 后台打开活动池校验时，共享侧栏的“保客活动创建”和“组合活动列表”分别进入 V001 基本信息页和组合活动列表。“保客活动互斥关系”只显示名称，不再跳转。常规入口的菜单保持原样。
- 对应发布提交为 [ca91d72](https://github.com/Shevy-Z/activity-center-prototypes/commit/ca91d72)。

## 2026-12-18

- SA 活动池校验移除顶部的“SA 活动配置”“SA 活动池校验”“SA 活动报表”三个页签，保留侧栏和正常视图、规则校验视图。
- 从 SA 侧栏进入活动池校验时，“返回首页”回到 SA 原型首页。从常规入口进入时，回到“活动适用门店”首页。
- “活动适用门店”的说明页通过“返回首页”回到本模块首页，模块首页可返回活动中心总首页。
- 对应发布提交为 [b7f8c04](https://github.com/Shevy-Z/activity-center-prototypes/commit/b7f8c04)。

## 2026-11-23

- SA活动池校验右上方功能说明接入“SA个人动态二维码获客与归因”的当前页字段文档；仅展示本校验页的身份、门店、候选、命中、视图、范围及分享预览字段。
- 逐项列出所属模块、必填、编辑权限、数据类型、业务出处、取值和逻辑；明确本页只演示门店校验，不将其写成已完成V003完整角色权限过滤。
- 功能说明浮层关闭后保留当前SA、校验视图和员工后台侧栏；原有独立来源说明保留供追溯。
- 对应发布提交：[b94904b](https://github.com/Shevy-Z/activity-center-prototypes/commit/b94904b)。

## 2026-11-18

- 从员工分享后台菜单进入时复用后台完整左侧菜单，并选中“SA 活动池校验”；功能说明返回后保留该菜单。独立 SA 校验入口仍仅展示当前菜单。
- SA 活动池校验的“功能说明”入口调整至页面右上方，打开独立的 SA 活动池校验功能说明。
- 员工分享与二次运营的“后台运营端”模块增加 SA 活动池校验入口。

## 2026-08-10

- 创建项目基础框架。
- 固化通用适用门店与 SA 门店过滤需求、决策、业务规则和待确认边界。
- 建立两条原型路由、内联导航回退、活动/门店/SA Mock 数据与共享状态。
- 实现创建态与编辑态、全活动通用「适用门店」字段、树形门店选择、搜索、分组选择、停业禁选、零选择回全部门店和清空确认。
- 实现 SA 身份切换、活动池三层过滤、正常/规则校验视图、门店命中原因、分享禁用、范围查看和静态二维码分享反馈。
- 补充功能说明、影响分析、待确认问题、README 和双击启动器；保留空标注数据，未自动生成业务标注点。
- 调整标注显隐按钮位置，避免遮挡品牌区；完成桌面、390px、资源、语法、交互与全局交付验证。
- 按评审反馈将门店选择器收敛为仅展示可用门店；暂停营业、已停业门店不进入列表，并移除选择器与范围详情中的门店状态标签。
