<template>
  <BaseModal
    v-model="isOpen"
    title=""
    size="sm"
    contentClass="p-0 overflow-hidden aba-modal-content"
    :preventClose="isProcessing"
  >
    <div class="aba-payway-container">
      <!-- Minimalist Header Banner -->
      <div class="aba-header py-3 px-4 text-white text-center">
        <div class="d-flex align-items-center justify-content-center gap-2">
          <div class="aba-badge fw-bold px-2 py-0.5 rounded-1">
            ABA <span class="text-info fw-normal">PAYWAY</span>
          </div>
          <span class="text-white-50">|</span>
          <div class="khqr-badge fw-bold px-1.5 py-0.5 rounded-1">
            KHQR
          </div>
        </div>
      </div>

      <!-- Main QR & Payment Content -->
      <div class="p-3 text-center">
        <!-- Big Clean Amount -->
        <div class="mb-3">
          <div class="fs-2 fw-bolder text-primary">${{ formattedAmount }}</div>
        </div>

        <!-- Clean QR Card -->
        <div class="khqr-frame mx-auto mb-3 p-3 rounded-3 shadow-xs">
          <!-- Loading Spinner or QR Image -->
          <div v-if="isLoading" class="d-flex flex-column align-items-center justify-content-center py-4">
            <div class="spinner-border text-primary spinner-border-sm mb-2" role="status"></div>
            <span class="small text-muted" style="font-size: 0.8rem;">កំពុងបង្កើត QR...</span>
          </div>

          <div v-else-if="qrImage" class="qr-image-wrapper">
            <img :src="qrImage" alt="ABA PayWay KHQR" class="img-fluid rounded-2 qr-code-img" />
          </div>

          <div v-else class="text-danger small py-3">
            មិនអាចទាញយក QR បានទេ
          </div>

          <!-- Merchant Name -->
          <div class="mt-2 fw-semibold text-dark" style="font-size: 0.85rem;">
            ឆ្លៀត រៀន
          </div>
        </div>

        <!-- Simple Status Indicator -->
        <div class="d-flex align-items-center justify-content-center gap-2 mb-3">
          <span class="status-pulse-dot" :class="isPaid ? 'bg-success' : 'bg-warning'"></span>
          <span v-if="isPaid" class="text-success fw-bold small">ទូទាត់ជោគជ័យ!</span>
          <span v-else class="text-muted small" style="font-size: 0.82rem;">
            រង់ចាំការទូទាត់... <span class="font-monospace text-secondary" v-if="countdown > 0">({{ formattedCountdown }})</span>
          </span>
        </div>

        <!-- Clean Action Buttons -->
        <div class="d-flex flex-column gap-2">
          <!-- Deep Link for ABA Mobile app -->
          <a
            v-if="abapayDeeplink"
            :href="abapayDeeplink"
            class="btn btn-aba-deep rounded-2 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2"
            style="font-size: 0.9rem;"
          >
            <Smartphone :size="16" />
            <span>បើកក្នុង ABA Mobile App</span>
          </a>

          <!-- Verification & Demo Test -->
          <div class="d-flex gap-2">
            <button
              type="button"
              class="btn btn-outline-secondary flex-grow-1 rounded-2 py-1.5 small fw-semibold d-flex align-items-center justify-content-center gap-1"
              :disabled="isChecking || isPaid"
              @click="checkStatus(true)"
              style="font-size: 0.82rem;"
            >
              <RefreshCw :size="13" :class="{ 'spin-anim': isChecking }" />
              <span>{{ isChecking ? 'កំពុងពិនិត្យ...' : 'ផ្ទៀងផ្ទាត់' }}</span>
            </button>

            <button
              type="button"
              class="btn btn-outline-success flex-grow-1 rounded-2 py-1.5 small fw-semibold"
              :disabled="isPaid"
              @click="simulatePaymentSuccess"
              style="font-size: 0.82rem;"
            >
              ⚡ តេស្ត Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  </BaseModal>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Smartphone, RefreshCw } from '@lucide/vue'
import BaseModal from '../base/BaseModal.vue'
import paymentApi from '../../api/paymentApi'
import { useToastStore } from '../../stores/toast'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  amount: {
    type: [Number, String],
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  orderInfo: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:modelValue', 'paid', 'cancel'])
const toastStore = useToastStore()

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const isLoading = ref(false)
const isChecking = ref(false)
const isProcessing = ref(false)
const isPaid = ref(false)

const tranId = ref('')
const qrImage = ref('')
const qrString = ref('')
const abapayDeeplink = ref('')
const countdown = ref(900) // 15 minutes countdown

let pollTimer = null
let countdownInterval = null

const formattedAmount = computed(() => {
  return Number(props.amount || 0).toFixed(2)
})

const formattedCountdown = computed(() => {
  const mins = Math.floor(countdown.value / 60)
  const secs = countdown.value % 60
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`
})

const startCountdown = () => {
  clearInterval(countdownInterval)
  countdown.value = 900 // 15 mins
  countdownInterval = setInterval(() => {
    if (countdown.value > 0) {
      countdown.value--
    } else {
      clearInterval(countdownInterval)
      stopPolling()
    }
  }, 1000)
}

const startPolling = () => {
  stopPolling()
  // Poll every 3.5 seconds
  pollTimer = setInterval(() => {
    if (!isPaid.value && tranId.value) {
      checkStatus(false)
    }
  }, 3500)
}

const stopPolling = () => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

/**
 * Initialize ABA PayWay Transaction
 */
const initTransaction = async () => {
  isLoading.value = true
  isPaid.value = false
  tranId.value = `TXN${Date.now()}`

  try {
    const payload = {
      amount: props.amount,
      currency: props.currency,
      tranId: tranId.value,
      firstname: props.orderInfo?.customerName?.split(' ')[0] || 'Salon',
      lastname: props.orderInfo?.customerName?.split(' ').slice(1).join(' ') || 'Customer',
      email: props.orderInfo?.customerEmail || 'customer@salon.com',
      phone: props.orderInfo?.customerPhone || '012345678',
      items: props.orderInfo?.items || [],
      shipping: props.orderInfo?.shippingFee || 0
    }

    const res = await paymentApi.createAbaPurchase(payload)
    if (res && res.data) {
      const data = res.data
      tranId.value = data.tranId || tranId.value
      qrImage.value = data.qrImage || ''
      qrString.value = data.qrString || ''
      abapayDeeplink.value = data.abapayDeeplink || ''

      startCountdown()
      startPolling()
    } else {
      toastStore.showToast('Could not initialize ABA PayWay session.', 'danger')
    }
  } catch (error) {
    console.error('ABA PayWay init error:', error)
    toastStore.showToast(error.message || 'Error connecting to ABA PayWay.', 'danger')
  } finally {
    isLoading.value = false
  }
}

/**
 * Check payment status
 */
const checkStatus = async (isManual = false) => {
  if (!tranId.value || isChecking.value || isPaid.value) return

  if (isManual) isChecking.value = true

  try {
    const res = await paymentApi.checkAbaPayment(tranId.value)
    if (res && res.data && res.data.isPaid) {
      handlePaymentSuccess()
    } else if (isManual) {
      toastStore.showToast('Payment not yet detected. Please scan and pay with ABA Mobile.', 'info')
    }
  } catch (err) {
    if (isManual) {
      console.warn('Check transaction error:', err)
      toastStore.showToast('Unable to check payment status right now.', 'warning')
    }
  } finally {
    if (isManual) isChecking.value = false
  }
}

/**
 * Simulate payment success (Sandbox demo helper)
 */
const simulatePaymentSuccess = async () => {
  try {
    await paymentApi.simulateSuccess(tranId.value)
    handlePaymentSuccess()
  } catch {
    handlePaymentSuccess()
  }
}

const handlePaymentSuccess = () => {
  isPaid.value = true
  stopPolling()
  clearInterval(countdownInterval)

  toastStore.showToast('Payment received successfully via ABA PayWay!', 'success')

  // Short delay to let user see the green success status
  setTimeout(() => {
    emit('paid', {
      tranId: tranId.value,
      amount: props.amount,
      currency: props.currency,
      paymentMethod: 'ABA PayWay'
    })
    isOpen.value = false
  }, 1200)
}

watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      initTransaction()
    } else {
      stopPolling()
      clearInterval(countdownInterval)
    }
  }
)

onUnmounted(() => {
  stopPolling()
  clearInterval(countdownInterval)
})
</script>

<style scoped>
.aba-payway-container {
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
}

.aba-header {
  background: linear-gradient(135deg, #003B5C 0%, #005A8C 100%);
}

.aba-badge {
  background: rgba(255, 255, 255, 0.15);
  letter-spacing: 0.5px;
  font-size: 0.85rem;
}

.khqr-badge {
  background: #E31837;
  color: #ffffff;
  font-size: 0.75rem;
  letter-spacing: 0.5px;
}

.khqr-frame {
  max-width: 250px;
  background: #ffffff;
  border: 2px solid #E2E8F0;
}

.khqr-red-dot {
  width: 8px;
  height: 8px;
  background: #E31837;
  border-radius: 50%;
  display: inline-block;
}

.qr-code-img {
  width: 190px;
  height: 190px;
  object-fit: contain;
  display: block;
  margin: 0 auto;
}

.btn-aba-deep {
  background: #003B5C;
  color: #ffffff;
  border: none;
  transition: all 0.2s ease;
}

.btn-aba-deep:hover {
  background: #002b44;
  color: #ffffff;
}

.status-pulse-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  animation: pulse 1.8s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(234, 122, 56, 0.7);
  }
  70% {
    transform: scale(1.15);
    box-shadow: 0 0 0 8px rgba(234, 122, 56, 0);
  }
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(234, 122, 56, 0);
  }
}

.spin-anim {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

@media (max-width: 576px) {
  .aba-header {
    padding: 1.25rem 1rem !important;
  }
  .aba-header h5 {
    font-size: 1.05rem !important;
  }
  .khqr-frame {
    max-width: 220px;
    padding: 0.75rem !important;
  }
  .qr-code-img {
    width: 170px;
    height: 170px;
  }
}
</style>
