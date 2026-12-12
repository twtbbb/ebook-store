# 阶段 17-任务6.6-价格计算与优惠券功能

**对应子任务**：任务6.6 价格计算与优惠券功能
**阶段类型**：代码·扩展

## 本阶段状态

汇总区支持输入优惠码，折扣与应付总额实时联动；结算页按收货信息、配送方式和订单明细完整展示价格计算，并可提交订单。

## 相对上一阶段的变化

- cart.ts 增加优惠券 state/getter/action（discountAmount、finalTotal、applyCoupon）
- Cart.vue 优惠券输入区 + 折扣行 + 应付总额改用 finalTotal
- Checkout.vue 订单结算页：收货信息表单、标准/快速配送（0 / ¥10）、订单明细与应付总额实时计算、提交订单并生成订单记录
- 新增 Login.vue / Register.vue 独立登录注册页；路由使用 meta.requiresAuth + beforeEach 守卫，未登录访问结算/个人中心自动跳转登录页并携带 redirect 回跳地址
- UserCenter.vue 完善订单管理：状态筛选、订单详情弹窗、取消订单、个人信息编辑弹窗

## 运行

```bash
cd 17-任务6.6-价格计算与优惠券功能
npm run dev
```

> 完整演进说明见项目根目录《模块5-6项目代码递进式拆解.md》。
