<template>
  <div class="checkout">
    <h2 class="page-title">订单结算</h2>

    <div v-if="cartStore.isEmpty" class="empty-checkout">
      <p>购物车为空，请先选购商品。</p>
      <router-link to="/" class="back-link">返回首页</router-link>
    </div>

    <div v-else class="checkout-container">
      <!-- 收货信息 + 配送方式 -->
      <section class="info-card">
        <h3 class="card-title">收货信息</h3>

        <form class="shipping-form" @submit.prevent="submitOrder">
          <div class="form-field">
            <label for="receiver">收货人姓名</label>
            <input
              id="receiver"
              v-model.trim="form.name"
              type="text"
              placeholder="请输入收货人姓名"
            />
          </div>

          <div class="form-field">
            <label for="phone">手机号</label>
            <input
              id="phone"
              v-model.trim="form.phone"
              type="tel"
              maxlength="11"
              placeholder="11 位手机号"
            />
          </div>

          <div class="form-field">
            <label for="city">所在城市</label>
            <input
              id="city"
              v-model.trim="form.city"
              type="text"
              placeholder="请输入城市"
            />
          </div>

          <div class="form-field">
            <label for="address">详细地址</label>
            <input
              id="address"
              v-model.trim="form.address"
              type="text"
              placeholder="街道、门牌号等"
            />
          </div>

          <h3 class="card-title delivery-title">配送方式</h3>
          <div class="delivery-options">
            <label class="delivery-option">
              <input v-model="deliveryMethod" type="radio" value="standard" />
              <span>标准配送（免费）</span>
            </label>
            <label class="delivery-option">
              <input v-model="deliveryMethod" type="radio" value="express" />
              <span>快速配送（¥10.00）</span>
            </label>
          </div>
        </form>
      </section>

      <!-- 订单明细 + 金额计算 -->
      <aside class="summary-card">
        <h3 class="card-title">订单明细</h3>

        <div class="order-items">
          <div v-for="item in cartStore.items" :key="item.id" class="order-item">
            <span class="item-name">{{ item.name }} <span class="item-qty">× {{ item.quantity }}</span></span>
            <span class="item-price">¥{{ (item.price * item.quantity).toFixed(2) }}</span>
          </div>
        </div>

        <div class="summary-divider"></div>

        <div class="summary-row">
          <span>商品总价</span>
          <span>¥{{ cartStore.cartTotal.toFixed(2) }}</span>
        </div>

        <div v-if="cartStore.discountAmount > 0" class="summary-row">
          <span>优惠（{{ cartStore.couponCode }}）</span>
          <span class="discount-amount">-¥{{ cartStore.discountAmount.toFixed(2) }}</span>
        </div>

        <div class="summary-row">
          <span>配送费</span>
          <span>{{ shippingFee === 0 ? '免费' : `¥${shippingFee.toFixed(2)}` }}</span>
        </div>

        <div class="summary-divider"></div>

        <div class="summary-total">
          <span>应付总额</span>
          <span class="payable">¥{{ payableTotal.toFixed(2) }}</span>
        </div>

        <p v-if="formError" class="form-error">{{ formError }}</p>

        <button type="button" class="submit-btn" @click="submitOrder">提交订单</button>
        <router-link to="/cart" class="back-cart">返回购物车</router-link>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useOrderStore } from '../stores/orders'
import { useUserStore } from '../stores/user'

const router = useRouter()
const cartStore = useCartStore()
const orderStore = useOrderStore()
const userStore = useUserStore()

const form = ref({
  name: userStore.user?.name ?? '',
  phone: '',
  city: '',
  address: ''
})
const deliveryMethod = ref<'standard' | 'express'>('standard')
const formError = ref('')

// 标准配送免费，快速配送 10 元
const shippingFee = computed(() => (deliveryMethod.value === 'express' ? 10 : 0))

// 应付总额 = 购物车金额（已扣优惠券）+ 配送费
const payableTotal = computed(() => cartStore.finalTotal + shippingFee.value)

const submitOrder = () => {
  formError.value = ''

  if (!form.value.name) {
    formError.value = '请填写收货人姓名'
    return
  }
  if (!/^1[3-9]\d{9}$/.test(form.value.phone)) {
    formError.value = '请输入 11 位手机号'
    return
  }
  if (!form.value.city) {
    formError.value = '请填写所在城市'
    return
  }
  if (!form.value.address) {
    formError.value = '请填写详细地址'
    return
  }

  const order = orderStore.createOrder(
    cartStore.items.map(({ id, name, price, quantity }) => ({ id, name, price, quantity })),
    payableTotal.value,
    `${form.value.city} ${form.value.address}`
  )

  cartStore.clearCart()
  cartStore.removeCoupon()

  alert(`订单提交成功！订单号：${order.id}`)
  router.push('/user')
}
</script>

<style scoped>
.checkout {
  max-width: 900px;
  margin: 0 auto;
  padding-bottom: 20px;
}

.page-title {
  text-align: center;
  font-size: 30px;
  font-weight: 600;
  color: #333;
  margin: 0 0 30px;
}

.checkout-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  align-items: start;
}

.info-card,
.summary-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 30px 28px;
}

.card-title {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 22px;
}

.form-field {
  margin-bottom: 18px;
}

.form-field label {
  display: block;
  text-align: center;
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
}

.form-field input {
  box-sizing: border-box;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
  background-color: #fff;
}

.form-field input::placeholder {
  color: #aaa;
}

.delivery-title {
  margin-top: 26px;
  margin-bottom: 16px;
}

.delivery-options {
  display: flex;
  justify-content: center;
  gap: 24px;
  flex-wrap: wrap;
}

.delivery-option {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #333;
  cursor: pointer;
}

.delivery-option input {
  accent-color: #4caf50;
  margin: 0;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  font-size: 14px;
  color: #333;
}

.item-qty {
  color: #666;
}

.item-price {
  white-space: nowrap;
}

.summary-divider {
  height: 1px;
  background-color: #e0e0e0;
  margin: 16px 0;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

.discount-amount {
  color: #f44336;
  font-weight: 600;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
}

.payable {
  color: #ff5252;
  font-size: 22px;
  font-weight: 700;
}

.form-error {
  color: #f44336;
  font-size: 13px;
  margin: -8px 0 12px;
}

.submit-btn {
  width: 100%;
  padding: 12px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 14px;
}

.submit-btn:hover {
  background-color: #45a049;
}

.back-cart {
  display: block;
  text-align: center;
  color: #4caf50;
  font-size: 14px;
  text-decoration: none;
}

.back-cart:hover {
  color: #45a049;
  text-decoration: underline;
}

.empty-checkout {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  padding: 60px 20px;
  text-align: center;
  color: #999;
}

.back-link {
  color: #4caf50;
  text-decoration: none;
}

@media (max-width: 768px) {
  .checkout-container {
    grid-template-columns: 1fr;
  }

  .info-card,
  .summary-card {
    padding: 24px 20px;
  }
}
</style>
