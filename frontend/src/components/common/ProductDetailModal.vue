<template>
  <BaseModal
    v-model="visible"
    :title="product?.name || 'Product Details'"
    size="lg"
  >
    <div v-if="product" class="product-detail-modal-body">
      <div class="row g-4 align-items-center">
        <!-- LEFT: Image Preview -->
        <div class="col-12 col-md-5">
          <div class="product-modal-image-wrap rounded-4 overflow-hidden position-relative">
            <img
              :src="product.image"
              :alt="product.name"
              class="w-100 h-100 object-fit-cover d-block"
            />
            <span
              v-if="product.tag"
              class="position-absolute top-0 start-0 m-3 badge rounded-pill px-3 py-1.5 fw-semibold text-white shadow-sm"
              style="background: var(--primary-color, #EA7A38);"
            >
              {{ product.tag }}
            </span>

            <!-- Favorite Button -->
            <button
              type="button"
              class="btn-modal-fav position-absolute top-0 end-0 m-3 rounded-circle d-flex align-items-center justify-content-center shadow-sm"
              :class="{ 'is-fav': isFav }"
              :aria-label="isFav ? 'Remove from favorites' : 'Save to favorites'"
              @click="$emit('favorite', product)"
            >
              <Heart :size="17" :fill="isFav ? 'currentColor' : 'none'" />
            </button>
          </div>
        </div>

        <!-- RIGHT: Product Info -->
        <div class="col-12 col-md-7 d-flex flex-column gap-3">
          <!-- Category & Status -->
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span class="chip-category rounded-pill px-2.5 py-1 small fw-semibold">
              {{ product.category }}
            </span>
            <BaseBadge :status="product.status || 'In Stock'" size="sm" />
          </div>

          <!-- Title & Price -->
          <div>
            <h3 class="product-modal-title fw-bold mb-1.5">{{ product.name }}</h3>
            <div class="d-flex align-items-baseline gap-2.5">
              <span class="fs-2 fw-bolder text-primary">{{ product.price }}</span>
              <span class="text-muted small">
                {{ product.stock > 0 ? `${product.stock} units in stock` : 'Currently unavailable' }}
              </span>
            </div>
          </div>

          <!-- Description -->
          <p class="product-modal-desc text-muted mb-0">
            {{ product.description }}
          </p>

          <!-- Care Highlights -->
          <div class="row g-2 pt-1">
            <div class="col-6">
              <div class="modal-feature-box rounded-3 p-2 d-flex align-items-center gap-2 small">
                <ShieldCheck :size="15" class="text-primary flex-shrink-0" />
                <span class="fw-medium">Salon Approved</span>
              </div>
            </div>
            <div class="col-6">
              <div class="modal-feature-box rounded-3 p-2 d-flex align-items-center gap-2 small">
                <Truck :size="15" class="text-primary flex-shrink-0" />
                <span class="fw-medium">Fast Local Delivery</span>
              </div>
            </div>
          </div>

          <div class="main-divider my-1"></div>

          <!-- Actions: Quantity & Add to Cart -->
          <div class="d-flex flex-wrap align-items-center gap-2 pt-1">
            <div class="qty-pill-box d-flex align-items-center rounded-pill px-2 py-1 gap-2">
              <button
                type="button"
                class="btn btn-sm border-0 fw-bold qty-btn"
                aria-label="Decrease quantity"
                :disabled="quantity <= 1"
                @click="quantity = Math.max(1, quantity - 1)"
              >
                -
              </button>
              <span class="fw-bold px-2 qty-text">{{ quantity }}</span>
              <button
                type="button"
                class="btn btn-sm border-0 fw-bold qty-btn"
                aria-label="Increase quantity"
                :disabled="quantity >= product.stock"
                @click="quantity = Math.min(Math.max(1, product.stock), quantity + 1)"
              >
                +
              </button>
            </div>

            <BaseButton
              variant="primary"
              class="btn-modal-add-cart flex-grow-1 rounded-pill py-2.5 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 shadow-sm"
              :disabled="product.stock <= 0"
              @click="handleAddToBag"
            >
              <ShoppingBag :size="17" />
              <span>{{ product.stock <= 0 ? 'Out of Stock' : 'Add to Bag' }}</span>
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </BaseModal>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ShoppingBag, Heart, ShieldCheck, Truck } from '@lucide/vue'
import BaseModal from '../base/BaseModal.vue'
import BaseBadge from '../base/BaseBadge.vue'
import BaseButton from '../base/BaseButton.vue'
import { useProfile } from '../../composables/useProfile'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  product: { type: Object, default: null }
})

const emit = defineEmits(['update:modelValue', 'buy', 'favorite'])
const { isProductFavorite } = useProfile()

const quantity = ref(1)

watch(() => props.product, () => {
  quantity.value = 1
})

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v)
})

const isFav = computed(() => (props.product ? isProductFavorite(props.product.id) : false))

const handleAddToBag = () => {
  if (!props.product) return
  emit('buy', props.product, quantity.value)
  visible.value = false
}
</script>

<style scoped>
.product-detail-modal-body {
  padding: 0.25rem 0;
}

.product-modal-image-wrap {
  aspect-ratio: 1 / 1;
  background-color: var(--surface-ground, #f1f5f9);
  border: var(--border-width, 1.5px) solid var(--border-clr, #e2e8f0);
}

.btn-modal-fav {
  width: 38px;
  height: 38px;
  background-color: var(--storefront-surface, #ffffff);
  border: 1px solid var(--border-clr, #e2e8f0);
  color: var(--text-heading-color, #0f172a);
  transition: all 0.2s ease;
}

.btn-modal-fav:hover,
.btn-modal-fav.is-fav {
  border-color: #ef4444;
  color: #ef4444;
  transform: scale(1.05);
}

.chip-category {
  background-color: var(--surface-ground, #f1f5f9);
  color: var(--text-secondary-color, #475569);
  border: 1px solid var(--border-clr, #e2e8f0);
}

.product-modal-title {
  color: var(--text-heading-color, #0f172a);
  font-size: 1.35rem;
  line-height: 1.3;
}

.product-modal-desc {
  font-size: 0.88rem;
  line-height: 1.65;
}

.modal-feature-box {
  background-color: var(--surface-ground, #f8fafc);
  border: 1px solid var(--border-clr, #e2e8f0);
  color: var(--text-heading-color, #0f172a);
}

.qty-pill-box {
  background-color: var(--surface-ground, #f8fafc);
  border: var(--border-width, 1.5px) solid var(--border-clr, #e2e8f0);
}

.qty-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: var(--text-heading-color, #0f172a);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.qty-text {
  color: var(--text-heading-color, #0f172a);
  min-width: 20px;
  text-align: center;
}

/* Light Sweep Motion on Modal Add to Bag Button */
.btn-modal-add-cart {
  position: relative !important;
  overflow: hidden !important;
  transition: all 0.25s ease !important;
}

.btn-modal-add-cart::after {
  content: '';
  position: absolute;
  top: 0;
  left: -130%;
  width: 65%;
  height: 100%;
  background: linear-gradient(
    105deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.2) 20%,
    rgba(255, 255, 255, 0.75) 50%,
    rgba(255, 255, 255, 0.2) 80%,
    rgba(255, 255, 255, 0) 100%
  );
  transform: skewX(-24deg);
  pointer-events: none;
}

.btn-modal-add-cart:hover:not(:disabled)::after {
  animation: modalLightSweep 1.1s cubic-bezier(0.25, 0.9, 0.35, 1);
}

.btn-modal-add-cart:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(234, 122, 56, 0.35) !important;
}

@keyframes modalLightSweep {
  0% {
    left: -130%;
  }
  100% {
    left: 190%;
  }
}
</style>
