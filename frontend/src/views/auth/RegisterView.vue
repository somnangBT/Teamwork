<template>
  <div class="auth-canvas">
    <!-- Full-Screen Salon Background -->
    <img
      src="/images/salon_hero.jpg"
      alt="Tiki Tiki Beauty Salon ambiance"
      class="auth-bg-image"
    />
    <div class="auth-bg-veil" aria-hidden="true"></div>

    <!-- Centered Frosted Glass Register Card -->
    <main class="auth-center-stage">
      <section class="glass-auth-card" aria-label="Create account">
        <div class="card-heading">
          <h1 class="auth-title">Create Account</h1>
          <p class="auth-subtitle">Join Tiki Tiki Beauty Salon for instant bookings &amp; VIP rewards.</p>
        </div>

        <form @submit.prevent="handleRegister" class="glass-form-wrap d-flex flex-column gap-3">
          <BaseInput
            id="register-name"
            name="name"
            v-model="form.name"
            autocomplete="name"
            enterkeyhint="next"
            label="Full Name"
            placeholder="e.g. Alisa Gitten"
            required
          />
          <BaseInput
            id="register-email"
            name="email"
            v-model="form.email"
            type="email"
            autocomplete="email"
            spellcheck="false"
            enterkeyhint="next"
            label="Email Address"
            placeholder="you@example.com"
            required
          />
          <BaseInput
            id="register-phone"
            name="phone"
            v-model="form.phone"
            type="tel"
            autocomplete="tel"
            enterkeyhint="next"
            label="Phone Number"
            placeholder="+855 12 345 678"
            required
          />
          <BaseInput
            id="register-password"
            name="password"
            v-model="form.password"
            type="password"
            autocomplete="new-password"
            enterkeyhint="done"
            label="Password"
            placeholder="At least 6 characters"
            required
          />

          <button type="submit" class="primary-pill-btn mt-1" :disabled="isSubmitting">
            <span>{{ isSubmitting ? 'Creating Account...' : 'Create Account' }}</span>
            <ArrowRight v-if="!isSubmitting" :size="16" />
          </button>
        </form>

        <div class="card-links">
          <p class="switch-line">
            Already have an account?
            <router-link to="/login" class="switch-link">Sign In</router-link>
          </p>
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
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight } from '@lucide/vue'
import { useProfile } from '@/composables/useProfile'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

const router = useRouter()
const authStore = useAuthStore()
const { setAccountFromBackend } = useProfile()
const toastStore = useToastStore()
const currentYear = new Date().getFullYear()
const isSubmitting = ref(false)

const form = reactive({
  name: '',
  email: '',
  phone: '',
  password: ''
})

const handleRegister = async () => {
  if (form.password.length < 6) {
    toastStore.showToast('Password must be at least 6 characters.', 'danger')
    return
  }

  isSubmitting.value = true
  try {
    const result = await authStore.register({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password
    })

    if (!result) return

    if (result.user) {
      setAccountFromBackend(result.user)
    }
    router.push('/profile')
  } finally {
    isSubmitting.value = false
  }
}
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

.auth-bg-veil {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  background:
    radial-gradient(circle at 50% 18%, rgba(255, 250, 244, 0.72) 0%, rgba(255, 248, 241, 0.36) 55%, rgba(246, 236, 226, 0.52) 100%),
    linear-gradient(180deg, rgba(255, 252, 248, 0.52) 0%, rgba(255, 247, 238, 0.22) 50%, rgba(245, 234, 222, 0.56) 100%);
}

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

.auth-center-stage {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: auto 0;
  padding: 20px 0;
}

.glass-auth-card {
  width: 100%;
  max-width: 416px;
  padding: 30px 30px 24px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.68);
  border: 1px solid rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(22px) saturate(150%);
  -webkit-backdrop-filter: blur(22px) saturate(150%);
}

@media (max-width: 480px) {
  .glass-auth-card {
    padding: 24px 20px 20px;
    border-radius: 20px;
  }
}

.card-heading {
  text-align: center;
  margin-bottom: 20px;
}

.auth-title {
  font-size: 1.45rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px 0;
  letter-spacing: -0.02em;
}

.auth-subtitle {
  font-size: 0.83rem;
  color: #475569;
  margin: 0;
  line-height: 1.45;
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
.glass-form-wrap :deep(input[type="tel"]),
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

.glass-form-wrap :deep(input:focus) {
  background: #ffffff !important;
  border-color: var(--primary-color, #ea7a38) !important;
}

.primary-pill-btn {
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

.primary-pill-btn:hover:not(:disabled) {
  filter: brightness(0.96);
  transform: translateY(-1px);
}

.primary-pill-btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.card-links {
  text-align: center;
  margin-top: 16px;
}

.switch-line {
  margin: 0;
  font-size: 0.8rem;
  color: #475569;
}

.switch-link {
  font-weight: 600;
  color: var(--primary-color, #d46222);
  text-decoration: none;
  margin-left: 3px;
}

.switch-link:hover {
  text-decoration: underline;
}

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
