<template>
  <div class="auth-page">
    <div class="auth-card">
      <h2 class="page-title">注册账户</h2>

      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="username">用户名:</label>
          <input
            id="username"
            v-model.trim="form.username"
            type="text"
            placeholder="请输入用户名"
          />
        </div>

        <div class="form-group">
          <label for="email">邮箱:</label>
          <input id="email" v-model.trim="form.email" type="email" placeholder="请输入邮箱" />
        </div>

        <div class="form-group">
          <label for="password">密码:</label>
          <input
            id="password"
            v-model.trim="form.password"
            type="password"
            placeholder="请输入密码"
          />
        </div>

        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

        <button type="submit" class="auth-btn">注册并登录</button>
      </form>

      <p class="auth-link">已有账户？<router-link to="/login">返回登录</router-link></p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const form = ref({ username: '', email: '', password: '' })
const errorMessage = ref('')

const handleRegister = () => {
  errorMessage.value = ''

  if (userStore.register(form.value.username, form.value.email, form.value.password)) {
    form.value = { username: '', email: '', password: '' }
    const redirect = route.query.redirect
    const target =
      typeof redirect === 'string' && redirect && redirect !== '/login' ? redirect : '/user'
    router.push(target)
  } else {
    errorMessage.value = '请填写用户名、邮箱和密码'
  }
}
</script>

<style scoped>
.auth-page {
  display: flex;
  justify-content: center;
  padding: 20px 0 40px;
}

.auth-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}

.page-title {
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

.error-message {
  color: #f44336;
  font-size: 13px;
  margin: -8px 0 12px;
  text-align: left;
}

.auth-btn {
  width: 100%;
  padding: 12px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}

.auth-btn:hover {
  background-color: #45a049;
}

.auth-link {
  text-align: center;
  font-size: 14px;
  color: #666;
  margin: 20px 0 0;
}

.auth-link a {
  color: #4caf50;
  text-decoration: none;
  font-weight: 600;
}
</style>
