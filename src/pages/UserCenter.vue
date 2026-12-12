<template>
  <div class="user-center">
    <h2 class="page-title">个人中心</h2>

    <div v-if="isLoggedIn" class="user-container">
      <aside class="user-sidebar">
        <div class="user-card">
          <div class="user-avatar">👤</div>
          <h3 class="user-name">{{ userStore.user?.name }}</h3>
          <p class="user-email">{{ userStore.user?.email }}</p>
          <button class="logout-btn" @click="logout">退出登录</button>
        </div>
      </aside>

      <main class="user-content">
        <section class="user-section">
          <h3 class="section-title">我的订单</h3>

          <div class="order-tabs">
            <button
              v-for="tab in statusTabs"
              :key="tab.value"
              :class="['tab-btn', { active: activeStatus === tab.value }]"
              @click="activeStatus = tab.value"
            >
              {{ tab.label }}
            </button>
          </div>

          <div v-if="filteredOrders.length > 0" class="orders-list">
            <div v-for="order in filteredOrders" :key="order.id" class="order-item">
              <div class="order-header">
                <span class="order-id">订单号: {{ order.id }}</span>
                <span :class="['order-status', order.status]">{{ getStatusText(order.status) }}</span>
              </div>

              <div class="order-content">
                <span class="order-date">{{ order.date }}</span>
                <span class="order-amount">¥{{ order.amount.toFixed(2) }}</span>
              </div>

              <div class="order-action">
                <button class="detail-btn" @click="viewOrderDetail(order.id)">查看详情</button>
                <button
                  v-if="order.status === 'pending' || order.status === 'processing'"
                  class="cancel-btn"
                  @click="cancelOrder(order.id)"
                >
                  取消订单
                </button>
              </div>
            </div>
          </div>

          <div v-else class="no-orders">
            暂无{{ activeStatus === 'all' ? '' : getStatusText(activeStatus) }}订单
            <router-link to="/" class="shop-link">去购物</router-link>
          </div>
        </section>

        <section class="user-section">
          <h3 class="section-title">账户信息</h3>

          <div class="user-info">
            <div class="info-item">
              <span class="label">姓名:</span>
              <span class="value">{{ userStore.user?.name }}</span>
            </div>
            <div class="info-item">
              <span class="label">邮箱:</span>
              <span class="value">{{ userStore.user?.email }}</span>
            </div>
            <div class="info-item">
              <span class="label">电话:</span>
              <span class="value">{{ userStore.user?.phone }}</span>
            </div>
            <div class="info-item">
              <span class="label">地址:</span>
              <span class="value">{{ userStore.user?.address }}</span>
            </div>
          </div>

          <button class="edit-btn" @click="editProfile">编辑个人信息</button>
        </section>
      </main>
    </div>

    <div v-else class="login-container">
      <div class="login-form">
        <h3>登录账户</h3>

        <div class="form-group">
          <label>邮箱或用户名:</label>
          <input v-model="loginForm.username" type="text" placeholder="请输入邮箱或用户名" />
        </div>

        <div class="form-group">
          <label>密码:</label>
          <input v-model="loginForm.password" type="password" placeholder="请输入密码" />
        </div>

        <button class="login-btn" @click="login">登录</button>

        <p class="signup-link">
          没有账户？<router-link to="/register">注册新账户</router-link>
        </p>
      </div>
    </div>

    <!-- 订单详情弹窗 -->
    <div v-if="selectedOrder" class="modal-overlay" @click.self="selectedOrder = null">
      <div class="modal">
        <div class="modal-header">
          <h3>订单详情</h3>
          <button class="modal-close" @click="selectedOrder = null">×</button>
        </div>

        <div class="modal-body">
          <div class="detail-row">
            <span>订单号</span>
            <span>{{ selectedOrder.id }}</span>
          </div>
          <div class="detail-row">
            <span>下单时间</span>
            <span>{{ selectedOrder.date }}</span>
          </div>
          <div class="detail-row">
            <span>订单状态</span>
            <span :class="['order-status', selectedOrder.status]">
              {{ getStatusText(selectedOrder.status) }}
            </span>
          </div>
          <div class="detail-row">
            <span>收货地址</span>
            <span>{{ selectedOrder.shippingAddress }}</span>
          </div>
          <div v-if="selectedOrder.trackingNumber" class="detail-row">
            <span>物流单号</span>
            <span>{{ selectedOrder.trackingNumber }}</span>
          </div>

          <h4 class="detail-subtitle">商品清单</h4>
          <div v-for="item in selectedOrder.items" :key="item.id" class="detail-item">
            <span>{{ item.name }} × {{ item.quantity }}</span>
            <span>¥{{ (item.price * item.quantity).toFixed(2) }}</span>
          </div>

          <div class="detail-total">
            <span>实付金额</span>
            <span class="detail-amount">¥{{ selectedOrder.amount.toFixed(2) }}</span>
          </div>
        </div>

        <div class="modal-footer">
          <button
            v-if="selectedOrder.status === 'pending' || selectedOrder.status === 'processing'"
            class="cancel-btn"
            @click="cancelOrder(selectedOrder.id)"
          >
            取消订单
          </button>
          <button class="modal-btn" @click="selectedOrder = null">关闭</button>
        </div>
      </div>
    </div>

    <!-- 编辑资料弹窗 -->
    <div v-if="isEditingProfile" class="modal-overlay" @click.self="isEditingProfile = false">
      <div class="modal">
        <div class="modal-header">
          <h3>编辑个人信息</h3>
          <button class="modal-close" @click="isEditingProfile = false">×</button>
        </div>

        <div class="modal-body">
          <div class="form-group">
            <label>姓名:</label>
            <input v-model="profileForm.name" type="text" />
          </div>
          <div class="form-group">
            <label>邮箱:</label>
            <input v-model="profileForm.email" type="email" />
          </div>
          <div class="form-group">
            <label>电话:</label>
            <input v-model="profileForm.phone" type="tel" />
          </div>
          <div class="form-group">
            <label>地址:</label>
            <input v-model="profileForm.address" type="text" />
          </div>
        </div>

        <div class="modal-footer">
          <button class="modal-btn" @click="isEditingProfile = false">取消</button>
          <button class="edit-btn" @click="saveProfile">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useUserStore } from '../stores/user'
import { useOrderStore } from '../stores/orders'
import type { Order } from '../stores/orders'

const userStore = useUserStore()
const orderStore = useOrderStore()

// 使用stores中的状态
const isLoggedIn = userStore.isLoggedIn

const statusTabs: Array<{ label: string; value: Order['status'] | 'all' }> = [
  { label: '全部', value: 'all' },
  { label: '待支付', value: 'pending' },
  { label: '待发货', value: 'processing' },
  { label: '已发货', value: 'shipped' },
  { label: '已签收', value: 'delivered' }
]
const activeStatus = ref<Order['status'] | 'all'>('all')

const filteredOrders = computed(() =>
  activeStatus.value === 'all'
    ? orderStore.orders
    : orderStore.orders.filter(order => order.status === activeStatus.value)
)

const loginForm = ref({
  username: 'twt',
  password: ''
})

const selectedOrder = ref<Order | null>(null)
const isEditingProfile = ref(false)
const profileForm = ref({
  name: '',
  email: '',
  phone: '',
  address: ''
})

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待支付',
    processing: '待发货',
    shipped: '已发货',
    delivered: '已签收'
  }
  return statusMap[status] || '未知'
}

const login = () => {
  if (userStore.login(loginForm.value.username, loginForm.value.password)) {
    loginForm.value = { username: 'twt', password: '' }
  } else {
    alert('请输入用户名和密码')
  }
}

const logout = () => {
  userStore.logout()
}

const viewOrderDetail = (orderId: string) => {
  selectedOrder.value = orderStore.orderById(orderId) ?? null
}

const cancelOrder = (orderId: string) => {
  if (!window.confirm('确定要取消这个订单吗？')) return
  orderStore.cancelOrder(orderId)
  if (selectedOrder.value?.id === orderId) selectedOrder.value = null
}

const editProfile = () => {
  if (!userStore.user) return
  profileForm.value = { ...userStore.user }
  isEditingProfile.value = true
}

const saveProfile = () => {
  userStore.updateProfile({ ...profileForm.value })
  isEditingProfile.value = false
}
</script>

<style scoped>
.user-center {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px 40px;
}

.page-title {
  font-size: 32px;
  font-weight: 600;
  margin-bottom: 30px;
  color: #333;
}

.user-container {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 30px;
}

.user-sidebar {
  height: fit-content;
  position: sticky;
  top: 100px;
}

.user-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 30px 20px;
  text-align: center;
}

.user-avatar {
  font-size: 64px;
  margin-bottom: 15px;
}

.user-name {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px;
  color: #333;
}

.user-email {
  font-size: 14px;
  color: #999;
  margin: 0 0 20px;
  word-break: break-all;
}

.logout-btn {
  width: 100%;
  padding: 10px;
  background-color: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  color: #666;
  cursor: pointer;
  font-size: 14px;
}

.logout-btn:hover {
  background-color: #ffebee;
  border-color: #f44336;
  color: #f44336;
}

.user-content {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.user-section {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 20px;
  color: #333;
}

.order-tabs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.tab-btn {
  padding: 6px 14px;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  color: #666;
  font-size: 13px;
  cursor: pointer;
}

.tab-btn.active {
  background-color: #4caf50;
  border-color: #4caf50;
  color: white;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.order-item:hover {
  background-color: #f9f9f9;
}

.order-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.order-id {
  font-weight: 600;
  color: #333;
}

.order-status {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  width: fit-content;
}

.order-status.pending {
  background-color: #fff3cd;
  color: #856404;
}

.order-status.processing {
  background-color: #d1ecf1;
  color: #0c5460;
}

.order-status.shipped,
.order-status.delivered {
  background-color: #d4edda;
  color: #155724;
}

.order-content {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex: 1;
  text-align: right;
}

.order-date {
  font-size: 12px;
  color: #999;
}

.order-amount {
  font-size: 16px;
  font-weight: 600;
  color: #ff6b6b;
}

.order-action {
  margin-left: 20px;
  display: flex;
  gap: 8px;
}

.detail-btn,
.modal-btn {
  padding: 8px 16px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.detail-btn:hover,
.modal-btn:hover {
  background-color: #45a049;
}

.cancel-btn {
  padding: 8px 16px;
  background-color: white;
  color: #f44336;
  border: 1px solid #f44336;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.cancel-btn:hover {
  background-color: #ffebee;
}

.no-orders {
  text-align: center;
  padding: 40px 20px;
  color: #999;
  font-size: 14px;
}

.shop-link {
  display: block;
  margin-top: 12px;
  color: #4caf50;
  text-decoration: none;
}

.user-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  font-weight: 600;
  color: #555;
  font-size: 14px;
}

.value {
  color: #333;
}

.edit-btn {
  padding: 10px 20px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.edit-btn:hover {
  background-color: #45a049;
}

.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.login-form {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}

.login-form h3 {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 30px;
  text-align: center;
  color: #333;
}

.form-group {
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  text-align: left;
}

.form-group label {
  font-weight: 600;
  margin-bottom: 8px;
  color: #555;
  font-size: 14px;
}

.form-group input {
  padding: 10px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  margin-bottom: 20px;
}

.login-btn:hover {
  background-color: #45a049;
}

.signup-link {
  text-align: center;
  font-size: 14px;
  color: #666;
  margin: 0;
}

.signup-link a {
  color: #4caf50;
  text-decoration: none;
  font-weight: 600;
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.45);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 200;
  padding: 20px;
}

.modal {
  background-color: white;
  border-radius: 8px;
  width: 100%;
  max-width: 480px;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  line-height: 1;
}

.modal-body {
  padding: 20px 24px;
  text-align: left;
}

.detail-row,
.detail-item {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 0;
  font-size: 14px;
  color: #555;
  border-bottom: 1px solid #f0f0f0;
}

.detail-row span:last-child,
.detail-item span:last-child {
  text-align: right;
  color: #333;
}

.detail-subtitle {
  margin: 20px 0 8px;
  font-size: 15px;
  color: #333;
}

.detail-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e0e0e0;
  font-weight: 600;
}

.detail-amount {
  color: #ff6b6b;
  font-size: 20px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e0e0e0;
}

@media (max-width: 768px) {
  .user-container {
    grid-template-columns: 1fr;
  }

  .user-sidebar {
    position: relative;
    top: 0;
  }

  .user-info {
    grid-template-columns: 1fr;
  }

  .order-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .order-content {
    align-items: flex-start;
    text-align: left;
  }

  .order-action {
    margin-left: 0;
    margin-top: 10px;
    width: 100%;
    display: flex;
    gap: 10px;
  }

  .detail-btn,
  .cancel-btn {
    flex: 1;
  }
}
</style>
