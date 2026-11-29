<template>
  <div class="product-detail-page">
    <div class="app-container py-4">
      <!-- Top Breadcrumb & Back Bar -->
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <nav aria-label="breadcrumb" class="small text-muted d-flex align-items-center gap-2 flex-wrap">
          <router-link to="/" class="text-muted text-decoration-none">{{ t('nav.home') }}</router-link>
          <span>›</span>
          <router-link to="/products" class="text-muted text-decoration-none">{{ t('nav.products') }}</router-link>
          <span>›</span>
          <span class="fw-semibold detail-heading text-truncate" style="max-width: 260px;">
            {{ product ? product.name : 'Not Found' }}
          </span>
        </nav>

        <router-link to="/products" class="btn-back-pill text-decoration-none d-inline-flex align-items-center gap-2 small fw-semibold">
          <ArrowLeft :size="15" />
          <span>Back to Products</span>
        </router-link>
      </div>

      <!-- Product Found View -->
      <template v-if="product">
        <!-- Primary Product Showcase Card -->
        <section class="detail-surface rounded-4 p-3 p-md-4 mb-4">
          <div class="row g-4 align-items-center">
            <!-- Left Image -->
            <div class="col-12 col-lg-5">
              <div class="detail-image-box rounded-4 overflow-hidden position-relative">
                <img :src="product.image" :alt="product.name" class="w-100 h-100 object-fit-cover d-block" />
                <span
                  v-if="product.tag"
                  class="position-absolute top-0 start-0 m-3 badge rounded-pill text-white px-3 py-2 fw-semibold"
                  style="background: var(--primary-color, #EA7A38);"
                >
                  {{ product.tag }}
                </span>
              </div>
            </div>

            <!-- Right Details & Actions -->
            <div class="col-12 col-lg-7 d-flex flex-column gap-3">
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                <span class="chip-pill chip-soft">{{ product.category }}</span>
                <BaseBadge :status="product.status || 'In Stock'" size="sm" />
              </div>

              <div>
                <h1 class="detail-heading fs-2 fw-bold mb-2">{{ product.name }}</h1>
                <div class="d-flex align-items-baseline gap-3">
                  <span class="fs-2 fw-bolder text-primary">{{ product.price }}</span>
                  <span class="text-muted small">{{ product.stock }} units available</span>
                </div>
              </div>

              <p class="text-muted mb-0" style="line-height: 1.7;">
                {{ product.description }}
              </p>

              <!-- Care & Quality Highlights -->
              <div class="row g-2 pt-1">
                <div class="col-12 col-sm-4">
                  <div class="meta-mini-box rounded-3 p-2 px-3 d-flex align-items-center gap-2 small">
                    <ShieldCheck :size="16" class="text-primary flex-shrink-0" />
                    <span class="fw-medium">Salon Approved</span>
                  </div>
                </div>
                <div class="col-12 col-sm-4">
                  <div class="meta-mini-box rounded-3 p-2 px-3 d-flex align-items-center gap-2 small">
                    <Truck :size="16" class="text-primary flex-shrink-0" />
                    <span class="fw-medium">Fast Local Delivery</span>
                  </div>
                </div>
                <div class="col-12 col-sm-4">
                  <div class="meta-mini-box rounded-3 p-2 px-3 d-flex align-items-center gap-2 small">
                    <Sparkles :size="16" class="text-primary flex-shrink-0" />
                    <span class="fw-medium">Natural Botanical</span>
                  </div>
                </div>
              </div>

              <!-- Purchase Row -->
              <div class="d-flex flex-wrap align-items-center gap-2 pt-2">
                <div class="qty-box d-flex align-items-center rounded-pill px-2 py-1 gap-2">
                  <button
                    type="button"
                    class="btn btn-sm border-0 fw-bold qty-btn"
                    aria-label="Decrease quantity"
                    @click="quantity = Math.max(1, quantity - 1)"
                  >
                    -
                  </button>
                  <span class="fw-bold px-2 detail-heading">{{ quantity }}</span>
                  <button
                    type="button"
                    class="btn btn-sm border-0 fw-bold qty-btn"
                    aria-label="Increase quantity"
                    @click="quantity = Math.min(Math.max(1, product.stock), quantity + 1)"
                  >
                    +
                  </button>
                </div>

                <BaseButton
                  variant="primary"
                  class="flex-grow-1 rounded-pill py-2"
                  :disabled="product.stock <= 0"
                  @click="handleAddToBag"
                >
                  <ShoppingBag :size="17" />
                  <span>{{ product.stock <= 0 ? t('products.outOfStock') : t('products.addToBag') }}</span>
                </BaseButton>

                <button
                  type="button"
                  class="btn-fav-outline rounded-circle d-flex align-items-center justify-content-center"
                  :class="{ 'is-fav': isFav }"
                  :aria-label="isFav ? 'Remove from favorites' : 'Save to favorites'"
                  @click="handleFavorite(product)"
                >
                  <Heart :size="18" :fill="isFav ? 'currentColor' : 'none'" />
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Related Products -->
        <section v-if="relatedProducts.length > 0">
          <div class="d-flex align-items-center justify-content-between mb-3">
            <h3 class="detail-heading fs-5 fw-bold m-0">More Care Essentials</h3>
            <router-link to="/products" class="small fw-semibold text-primary text-decoration-none">
              View All →
            </router-link>
          </div>
          <div v-if="isLoading" class="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 g-xl-4">
            <div class="col" v-for="n in 4" :key="n">
              <ProductCardSkeleton />
            </div>
          </div>
          <div v-else class="row row-cols-1 row-cols-sm-2 row-cols-xl-4 g-3 g-xl-4">
            <div class="col" v-for="item in relatedProducts" :key="item.id">
              <ProductCard
                :product="item"
                @buy="handleRelatedBuy"
                @favorite="handleFavorite"
                @view="goToProduct"
              />
            </div>
          </div>
        </section>
      </template>

      <!-- Not Found State -->
      <div v-else class="detail-surface rounded-4 p-5 text-center my-4">
        <div class="fs-1 mb-3">📦</div>
        <h2 class="detail-heading fw-bold mb-2">Product Not Found</h2>
        <p class="text-muted small mb-4">The item you are looking for may have been removed or is unavailable.</p>
        <router-link to="/products" class="btn-tnak-primary text-decoration-none px-4 py-2 d-inline-block">
          Browse Products
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft, ShoppingBag, Heart, Sparkles,
  ShieldCheck, Truck
} from '@lucide/vue'
import ProductCard from '../../../components/ProductCard.vue'
import ProductCardSkeleton from '../../../components/skeletons/ProductCardSkeleton.vue'
import BaseBadge from '../../../components/base/BaseBadge.vue'
import BaseButton from '../../../components/base/BaseButton.vue'
import { useProducts } from '../../../composables/useProducts'
import { useCart } from '../../../composables/useCart'
import { useProfile } from '../../../composables/useProfile'
import { useI18n } from '../../../composables/useI18n'
import { useToastStore } from '../../../stores/toast'

const route = useRoute()
const router = useRouter()
const { products } = useProducts()
const { addToCart } = useCart()
const { isProductFavorite, toggleFavoriteProduct } = useProfile()
const { t } = useI18n()
const toastStore = useToastStore()

const isLoading = ref(true)
const quantity = ref(1)

const product = computed(() => {
  return products.value.find(p => String(p.id) === String(route.params.id)) || null
})

const isFav = computed(() => (product.value ? isProductFavorite(product.value.id) : false))

const relatedProducts = computed(() => {
  if (!product.value) return []
  const others = products.value.filter(p => String(p.id) !== String(product.value.id))
  const sameCat = others.filter(p => p.category === product.value.category)
  const diffCat = others.filter(p => p.category !== product.value.category)
  return [...sameCat, ...diffCat].slice(0, 4)
})

watch(() => route.params.id, () => {
  quantity.value = 1
  window.scrollTo({ top: 0, behavior: 'smooth' })
})

const handleAddToBag = () => {
  if (!product.value || product.value.stock <= 0) return
  addToCart(product.value, quantity.value)
  toastStore.showToast(`${product.value.name} — ${t('products.addedToast')}`, 'success')
}

const handleRelatedBuy = (item) => {
  if (item.stock <= 0) {
    toastStore.showToast(`${item.name} is currently out of stock.`, 'warning')
    return
  }
  addToCart(item, 1)
  toastStore.showToast(`${item.name} — ${t('products.addedToast')}`, 'success')
}

const handleFavorite = (item) => {
  if (!item) return
  const added = toggleFavoriteProduct(item.id)
  toastStore.showToast(
    added ? `${item.name}: ${t('products.savedToast')}` : `${item.name}: ${t('products.removedFavToast')}`,
    'info'
  )
}

const goToProduct = (item) => {
  router.push({ name: 'product-detail', params: { id: item.id } })
}

onMounted(() => {
  window.scrollTo(0, 0)
  setTimeout(() => {
    isLoading.value = false
  }, 450)
})
</script>

<style scoped>
.product-detail-page {
  background-color: color-mix(in srgb, var(--storefront-bg, #f4f6f9) 76%, transparent);
  min-height: 100vh;
  padding-top: 74px;
  padding-bottom: 60px;
}

.detail-heading {
  color: var(--text-heading-color, #0f172a);
}

.detail-surface {
  background-color: var(--storefront-surface, #ffffff);
  border: var(--border-width, 1.5px) solid var(--border-clr, #e2e8f0);
  box-shadow: none !important;
}

.detail-image-box {
  aspect-ratio: 1 / 1;
  background-color: var(--surface-ground, #f1f5f9);
  border: var(--border-width, 1.5px) solid var(--border-clr, #e2e8f0);
}

.btn-back-pill {
  background-color: var(--storefront-surface, #ffffff);
  border: var(--border-width, 1.5px) solid var(--border-clr, #e2e8f0);
  color: var(--text-heading-color, #0f172a);
  padding: 0.45rem 0.9rem;
  border-radius: 9999px;
  transition: border-color 0.18s ease, color 0.18s ease;
}

.btn-back-pill:hover {
  border-color: var(--primary-color, #EA7A38);
  color: var(--primary-color, #EA7A38);
}

.chip-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.25rem 0.7rem;
  border-radius: 9999px;
}

.chip-soft {
  background-color: var(--surface-ground, #f1f5f9);
  color: var(--text-secondary-color, #475569);
  border: 1px solid var(--border-clr, #e2e8f0);
}

.chip-accent {
  background-color: var(--primary-color-soft, rgba(234, 122, 56, 0.12));
  color: var(--primary-color, #EA7A38);
  border: 1px solid var(--primary-color-border, rgba(234, 122, 56, 0.3));
}

.meta-mini-box {
  background-color: var(--surface-ground, #f8fafc);
  border: 1px solid var(--border-clr, #e2e8f0);
  color: var(--text-heading-color, #0f172a);
}

.qty-box {
  background-color: var(--surface-ground, #f8fafc);
  border: var(--border-width, 1.5px) solid var(--border-clr, #e2e8f0);
}

.qty-btn {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  color: var(--text-heading-color, #0f172a);
}

.btn-fav-outline {
  width: 44px;
  height: 44px;
  background-color: var(--storefront-surface, #ffffff);
  border: var(--border-width, 1.5px) solid var(--border-clr, #e2e8f0);
  color: var(--text-heading-color, #0f172a);
  flex-shrink: 0;
  transition: border-color 0.18s ease, color 0.18s ease;
}

.btn-fav-outline:hover,
.btn-fav-outline.is-fav {
  border-color: #ef4444;
  color: #ef4444;
}
</style>
