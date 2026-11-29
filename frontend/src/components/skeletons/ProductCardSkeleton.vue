<template>
  <article class="product-skeleton-card d-flex flex-column h-100">
    <!-- Image Skeleton Area -->
    <div class="skeleton-thumb-wrap mb-3 position-relative overflow-hidden">
      <Skeleton width="100%" height="100%" class="skeleton-thumb-inner" />
      <!-- Top-right favorite circle skeleton -->
      <div class="position-absolute top-0 end-0 m-2">
        <Skeleton shape="circle" size="32px" />
      </div>
    </div>

    <!-- Body Skeleton -->
    <div class="d-flex flex-column flex-grow-1 px-1">
      <!-- Title -->
      <Skeleton width="85%" height="1.2rem" class="mb-1.5 rounded-2" />
      <Skeleton width="58%" height="0.85rem" class="mb-2.5 rounded-2" />

      <!-- Meta Line: Price & Stock -->
      <div class="d-flex align-items-center gap-2 mb-3">
        <Skeleton width="40%" height="1.05rem" class="rounded-pill" />
        <Skeleton width="28%" height="0.85rem" class="rounded-pill" />
      </div>

      <!-- Tag Pills -->
      <div class="d-flex flex-wrap gap-1.5 mb-3">
        <Skeleton width="68px" height="22px" class="rounded-pill" />
        <Skeleton width="82px" height="22px" class="rounded-pill" />
      </div>

      <!-- Rounded Action Button -->
      <Skeleton width="100%" height="40px" class="rounded-pill mt-auto" />
    </div>
  </article>
</template>

<script setup>
import Skeleton from 'primevue/skeleton'
</script>

<style scoped>
.product-skeleton-card {
  background-color: var(--storefront-surface, #ffffff);
  border: var(--border-width, 1.5px) solid var(--border-clr, #e2e8f0);
  border-radius: 16px;
  padding: 12px;
  box-shadow: none !important;
  min-height: 380px;
}

.skeleton-thumb-wrap {
  aspect-ratio: 4 / 3;
  width: 100%;
  border-radius: 12px;
  background-color: var(--surface-ground, #f1f5f9);
  position: relative;
}

.skeleton-thumb-inner {
  position: absolute;
  top: 0;
  left: 0;
  width: 100% !important;
  height: 100% !important;
  border-radius: 12px;
}
</style>
