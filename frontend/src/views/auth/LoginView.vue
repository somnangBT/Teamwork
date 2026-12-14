<template>
  <div class="auth-canvas">
    <!-- Full-Screen Salon Background -->
    <img
      src="/images/salon_hero.jpg"
      alt="Tiki Tiki Beauty Salon ambiance"
      class="auth-bg-image"
    />
    <div class="auth-bg-veil" aria-hidden="true"></div>

    <!-- Centered Frosted Glass Login Card -->
    <main class="auth-center-stage">
      <section class="glass-login-card" aria-label="Sign in">
        <div class="card-heading">
          <h1 class="login-title">Login</h1>
          <p class="login-subtitle">Nice to see you again!</p>
        </div>

        <!-- Pill Form Inputs -->
        <div class="glass-form-wrap">
          <LoginForm ref="loginFormRef" @submit="handleValidSubmit" />
        </div>

        <!-- Pill Sign In Button -->
        <button
          type="submit"
          form="login-form"
          class="signin-pill-btn"
          :disabled="isLoading"
        >
          <span>{{ isLoading ? 'Signing in...' : 'Sign In' }}</span>
          <ArrowRight v-if="!isLoading" :size="16" />
        </button>

        <!-- Minimal OR Divider -->
        <div class="or-divider" role="separator">
          <span>OR</span>
        </div>

        <!-- Telegram Quick Sign-In Pill -->
        <div class="social-stack">
          <div
            v-if="canUseTelegramWidget"
            ref="telegramWidgetContainer"
            class="telegram-widget-box"
          ></div>

          <button
            type="button"
            class="social-pill-btn"
            :disabled="isTelegramLoading"
            @click="handleDirectTelegramAuth"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" class="tg-icon" aria-hidden="true">
              <path
                d="M21.928 2.54a1.326 1.326 0 0 0-1.397-.205L2.348 10.457a1.326 1.326 0 0 0 .07 2.457l5.064 1.777 1.933 6.072a1.327 1.327 0 0 0 2.23.473l2.87-2.73 4.988 3.684a1.326 1.326 0 0 0 2.083-.757L23.957 3.96a1.326 1.326 0 0 0-.25-1.077 1.326 1.326 0 0 0-.82-.343zM8.32 13.918l-.513 3.48-1.04-3.268 11.23-7.07-9.677 6.858z"
                fill="currentColor"
              />
            </svg>
            <span>{{ isTelegramLoading ? 'Waiting for Telegram...' : 'Login with Telegram' }}</span>
          </button>

          <div v-if="isWaitingTelegram" class="tg-wait-hint">
            <span>Press <strong>START</strong> in Telegram (@{{ botUsername }}) to confirm.</span>
            <button type="button" class="tg-cancel-link" @click="cancelTelegramPolling">Cancel</button>
          </div>
        </div>

        <!-- Centered Footer Links -->
        <div class="card-links">
          <router-link to="/forgot-password" class="forgot-link">
            Forgot Password?
          </router-link>
          <p class="signup-line">
            New to Tiki Tiki?
            <router-link to="/register" class="signup-link">Sign Up</router-link>
          </p>
        </div>

        <!-- Subtle Inline Quick Demo Fill -->
        <div class="demo-bar">
          <span class="demo-label">Demo:</span>
          <button type="button" class="demo-link" @click="quickDemo('customer')">Customer</button>
          <span class="demo-dot" aria-hidden="true">·</span>
          <button type="button" class="demo-link" @click="quickDemo('admin')">Admin</button>
          <span class="demo-dot" aria-hidden="true">·</span>
          <button
            type="button"
            class="demo-link"
            :disabled="isTelegramLoading"
            @click="quickTelegramDemo"
          >
            Telegram
          </button>
        </div>
      </section>
    </main>

    <!-- Bottom Minimal Footer -->
    <footer class="auth-bottom-footer">
      <router-link to="/" class="footer-link">Storefront</router-link>
      <router-link to="/services" class="footer-link">Services</router-link>
      <router-link to="/booking" class="footer-link">Booking</router-link>
      <span class="footer-copy">© {{ currentYear }} Tiki Tiki Salon All Rights Reserved</span>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowRight } from '@lucide/vue'
import LoginForm from '@/components/forms/LoginForm.vue'
import api from '@/api/api'
import { useAuthStore } from '@/stores/auth'
import { useProfile } from '@/composables/useProfile'
import { useToastStore } from '@/stores/toast'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const toastStore = useToastStore()
const { setAccountFromBackend } = useProfile()

const currentYear = new Date().getFullYear()
const loginFormRef = ref(null)
const isLoading = ref(false)
const demoTarget = ref('customer')

const botUsername = import.meta.env.VITE_TELEGRAM_BOT_USERNAME || 'salonauthbot'
const telegramWidgetContainer = ref(null)
const isTelegramLoading = ref(false)
const isWaitingTelegram = ref(false)
let telegramPollTimer = null

// Telegram Login Widget only works on public HTTPS domains configured in @BotFather (/setdomain)
const isLocalhost =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1', '0.0.0.0'].includes(window.location.hostname)
const canUseTelegramWidget =
  typeof window !== 'undefined' &&
  window.location.protocol === 'https:' &&
  !isLocalhost &&
  !window.location.hostname.endsWith('.trycloudflare.com')

const quickDemo = (target) => {
  demoTarget.value = target
  if (loginFormRef.value) {
    loginFormRef.value.setFieldValue(
      'email',
      target === 'admin' ? 'admin@tikisalon.com' : 'alisa.gitten2910@gmail.com'
    )
    loginFormRef.value.setFieldValue('password', 'password123')
  }
}

const handleValidSubmit = async (values) => {
  isLoading.value = true
  try {
    const result = await authStore.login({
      email: values.email.trim(),
      password: values.password.trim()
    })

    if (!result) return

    if (result.user) {
      setAccountFromBackend(result.user)
    }

    const roleName = result.user?.role?.name || result.user?.role || ''
    if (route.query.redirect) {
      router.push(String(route.query.redirect))
    } else if (roleName === 'ADMIN' || demoTarget.value === 'admin' || values.email.includes('admin')) {
      router.push('/admin/dashboard')
    } else {
      router.push('/profile')
    }
  } finally {
    isLoading.value = false
  }
}

const handleTelegramUser = async (tgUser) => {
  isTelegramLoading.value = true
  try {
    const result = await authStore.loginWithTelegram(tgUser)
    if (!result) return

    if (result.user) {
      setAccountFromBackend(result.user)
    } else {
      const fullName =
        [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') ||
        tgUser.username ||
        'Telegram User'
      const email = tgUser.username
        ? `${tgUser.username}@telegram.org`
        : `tg_${tgUser.id}@telegram.org`
      setAccountFromBackend({
        name: fullName,
        email,
        avatar: tgUser.photo_url || undefined
      })
    }

    if (route.query.redirect) {
      router.push(String(route.query.redirect))
    } else {
      router.push('/profile')
    }
  } finally {
    isTelegramLoading.value = false
  }
}

const stopTelegramPolling = () => {
  if (telegramPollTimer) {
    clearInterval(telegramPollTimer)
    telegramPollTimer = null
  }
  isWaitingTelegram.value = false
  isTelegramLoading.value = false
}

const cancelTelegramPolling = () => {
  stopTelegramPolling()
}

const handleDirectTelegramAuth = async () => {
  stopTelegramPolling()
  isTelegramLoading.value = true

  try {
    const res = await api.post('/auth/telegram/session')
    const session = res?.data?.data
    if (!session?.sessionId || !session?.deepLink) {
      throw new Error('Could not initialize Telegram login session')
    }

    isWaitingTelegram.value = true
    window.open(session.deepLink, '_blank', 'noopener,noreferrer')

    telegramPollTimer = setInterval(async () => {
      try {
        const pollRes = await api.get(`/auth/telegram/session/${session.sessionId}`)
        const statusData = pollRes?.data?.data

        if (statusData?.status === 'APPROVED' && statusData?.token) {
          stopTelegramPolling()
          authStore.setTokens({ access: statusData.token })
          if (statusData.user) {
            authStore.user = statusData.user
            setAccountFromBackend(statusData.user)
          }
          toastStore.showToast('Logged in with Telegram successfully!', 'success')

          const roleName = statusData.user?.role?.name || statusData.user?.role || ''
          if (route.query.redirect) {
            router.push(String(route.query.redirect))
          } else if (roleName === 'ADMIN') {
            router.push('/admin/dashboard')
          } else {
            router.push('/profile')
          }
        } else if (statusData?.status === 'EXPIRED') {
          stopTelegramPolling()
          toastStore.showToast('Telegram login session expired. Please try again.', 'warning')
        }
      } catch {
        // Keep polling on transient network errors
      }
    }, 2000)
  } catch (err) {
    console.error('Telegram session init failed:', err)
    stopTelegramPolling()
    toastStore.showToast('Could not connect to backend for Telegram login.', 'danger')
  }
}

const quickTelegramDemo = () => {
  handleTelegramUser({
    id: 9297918091,
    first_name: 'Salon',
    last_name: 'Customer',
    username: 'salonauthbot',
    photo_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    auth_date: Math.floor(Date.now() / 1000)
  })
}

onMounted(() => {
  window.onTelegramAuth = (user) => {
    handleTelegramUser(user)
  }

  if (canUseTelegramWidget && telegramWidgetContainer.value) {
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://telegram.org/js/telegram-widget.js?22'
    script.setAttribute('data-telegram-login', botUsername)
    script.setAttribute('data-size', 'large')
    script.setAttribute('data-radius', '20')
    script.setAttribute('data-request-access', 'write')
    script.setAttribute('data-userpic', 'true')
    script.setAttribute('data-onauth', 'onTelegramAuth(user)')
    telegramWidgetContainer.value.appendChild(script)
  }
})

onUnmounted(() => {
  stopTelegramPolling()
  if (window.onTelegramAuth) {
    delete window.onTelegramAuth
  }
})
</script>

<style scoped>
.auth-canvas {
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 28px 20px 24px;
  background-color: #f4efe9;
}

/* Full-Bleed Salon Background */
.auth-bg-image {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transform: scale(1.03);
  filter: saturate(0.95) brightness(1.04);
  pointer-events: none;
  z-index: 0;
}

/* Soft bright airy veil so the salon photo shines softly behind the glass card */
.auth-bg-veil {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  background:
    radial-gradient(circle at 50% 18%, rgba(255, 250, 244, 0.72) 0%, rgba(255, 248, 241, 0.36) 55%, rgba(246, 236, 226, 0.52) 100%),
    linear-gradient(180deg, rgba(255, 252, 248, 0.52) 0%, rgba(255, 247, 238, 0.22) 50%, rgba(245, 234, 222, 0.56) 100%);
}

/* Top Centered Brand */
.auth-top-brand {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: center;
}

.brand-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: #1e293b;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.58);
  border: 1px solid rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.brand-pill:hover {
  background: rgba(255, 255, 255, 0.82);
  transform: translateY(-1px);
}

.brand-icon {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: linear-gradient(135deg, #ea7a38 0%, #c9581b 100%);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.brand-title {
  font-weight: 700;
  font-size: 0.98rem;
  letter-spacing: -0.01em;
  color: #0f172a;
}

/* Centered Glass Card */
.auth-center-stage {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: auto 0;
  padding: 24px 0;
}

.glass-login-card {
  width: 100%;
  max-width: 396px;
  padding: 32px 30px 26px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.68);
  border: 1px solid rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(22px) saturate(150%);
  -webkit-backdrop-filter: blur(22px) saturate(150%);
}

@media (max-width: 480px) {
  .glass-login-card {
    padding: 26px 20px 22px;
    border-radius: 20px;
  }
}

.card-heading {
  text-align: center;
  margin-bottom: 20px;
}

.login-title {
  font-size: 1.45rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px 0;
  letter-spacing: -0.02em;
}

.login-subtitle {
  font-size: 0.84rem;
  color: #475569;
  margin: 0;
}

/* Social Pill Stack */
.social-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.telegram-widget-box {
  display: flex;
  justify-content: center;
}

.telegram-widget-box:empty {
  display: none;
}

.social-pill-btn {
  width: 100%;
  height: 42px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.94);
  color: #0f172a;
  font-size: 0.86rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  cursor: pointer;
  transition: background-color 0.18s ease, transform 0.18s ease, border-color 0.18s ease;
}

.social-pill-btn:hover:not(:disabled) {
  background: #ffffff;
  border-color: rgba(34, 158, 217, 0.35);
  transform: translateY(-1px);
}

.social-pill-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.tg-icon {
  color: #229ed9;
}

.tg-wait-hint {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(34, 158, 217, 0.1);
  border: 1px solid rgba(34, 158, 217, 0.25);
  font-size: 0.75rem;
  color: #0c4a6e;
}

.tg-cancel-link {
  background: none;
  border: none;
  padding: 0;
  color: #0369a1;
  font-weight: 700;
  font-size: 0.74rem;
  cursor: pointer;
  flex-shrink: 0;
}

.tg-cancel-link:hover {
  text-decoration: underline;
}

/* Minimal OR Divider */
.or-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 16px 0 14px;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: #64748b;
}

/* Pill-styled Inputs inside LoginForm */
.glass-form-wrap {
  margin-bottom: 18px;
}

.glass-form-wrap :deep(label),
.glass-form-wrap :deep(.form-label) {
  font-size: 0.78rem !important;
  font-weight: 600 !important;
  color: #334155 !important;
  margin-bottom: 5px !important;
}

.glass-form-wrap :deep(input.form-control),
.glass-form-wrap :deep(.form-control),
.glass-form-wrap :deep(.p-inputtext),
.glass-form-wrap :deep(input[type="email"]),
.glass-form-wrap :deep(input[type="password"]),
.glass-form-wrap :deep(input[type="text"]) {
  height: 42px;
  border-radius: 999px !important;
  background: rgba(255, 255, 255, 0.94) !important;
  border: 1px solid rgba(15, 23, 42, 0.09) !important;
  padding-left: 16px !important;
  padding-right: 40px !important;
  font-size: 0.86rem !important;
  color: #0f172a !important;
}

.glass-form-wrap :deep(input.form-control:focus),
.glass-form-wrap :deep(.form-control:focus) {
  background: #ffffff !important;
  border-color: var(--primary-color, #ea7a38) !important;
}

/* Primary Pill Sign In Button */
.signin-pill-btn {
  width: 100%;
  height: 43px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #ea7a38 0%, #d46222 100%);
  color: #ffffff;
  font-size: 0.88rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  cursor: pointer;
  transition: filter 0.18s ease, transform 0.18s ease;
}

.signin-pill-btn:hover:not(:disabled) {
  filter: brightness(0.96);
  transform: translateY(-1px);
}

.signin-pill-btn:active:not(:disabled) {
  transform: translateY(0);
}

.signin-pill-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

/* Centered Links */
.card-links {
  text-align: center;
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.forgot-link {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--primary-color, #d46222);
  text-decoration: none;
}

.forgot-link:hover {
  text-decoration: underline;
}

.signup-line {
  margin: 0;
  font-size: 0.8rem;
  color: #475569;
}

.signup-link {
  font-weight: 600;
  color: var(--primary-color, #d46222);
  text-decoration: none;
  margin-left: 3px;
}

.signup-link:hover {
  text-decoration: underline;
}

/* Subtle Inline Quick Demo Bar */
.demo-bar {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(15, 23, 42, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 0.74rem;
}

.demo-label {
  color: #64748b;
  font-weight: 600;
}

.demo-dot {
  color: #94a3b8;
}

.demo-link {
  background: none;
  border: none;
  padding: 0;
  font-size: 0.74rem;
  font-weight: 600;
  color: #334155;
  cursor: pointer;
  transition: color 0.15s ease;
}

.demo-link:hover:not(:disabled) {
  color: var(--primary-color, #ea7a38);
  text-decoration: underline;
}

.demo-link:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Minimal Bottom Footer */
.auth-bottom-footer {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 0.76rem;
  color: #334155;
}

.footer-link {
  color: #334155;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.15s ease;
}

.footer-link:hover {
  color: var(--primary-color, #ea7a38);
}

.footer-copy {
  color: #475569;
}
</style>
