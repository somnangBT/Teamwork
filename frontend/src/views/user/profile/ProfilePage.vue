<template>
  <div class="profile-layout-container">
    <div class="app-container pb-5">
      <!-- ========================================== -->
      <!-- 1. UNIFIED COMPACT PROFILE HERO + STATS    -->
      <!-- ========================================== -->
      <div class="profile-hero-card rounded-4 border mb-4">
        <div class="profile-hero-top">
          <!-- Left: Avatar + Identity -->
          <div class="hero-left">
            <div
              class="hero-avatar-frame position-relative cursor-pointer flex-shrink-0 overflow-hidden"
              @click="openEditAccountModal"
              title="ចុចដើម្បីកែប្រែ ឬកាត់តម្រឹមរូប"
            >
              <img
                :src="account.avatar"
                :alt="account.name"
                class="w-100 h-100 object-fit-cover d-block"
              />
              <div class="avatar-hover-overlay position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center text-white bg-dark bg-opacity-50 opacity-0">
                <Camera :size="20" />
              </div>
              <span class="hero-camera-badge" aria-hidden="true">
                <Camera :size="11" />
              </span>
            </div>

            <div class="hero-identity min-w-0">
              <div class="hero-name-row">
                <h1 class="hero-user-name heading-text mb-0">{{ account.name }}</h1>
                <span class="vip-pill">
                  <Star :size="11" fill="currentColor" />
                  <span>{{ t('profile.role') }}</span>
                </span>
              </div>

              <div class="hero-meta-row">
                <span v-if="account.phone" class="meta-chip">
                  <Phone :size="13" class="text-salon" />
                  <span class="font-monospace">{{ account.phone }}</span>
                </span>
                <span v-if="account.email" class="meta-chip">
                  <Mail :size="13" class="text-salon" />
                  <span>{{ account.email }}</span>
                </span>
                <span v-if="primaryAddress" class="meta-chip">
                  <MapPin :size="13" class="text-salon" />
                  <span>{{ primaryAddress.city }}</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Right: Actions -->
          <div class="hero-actions">
            <button
              type="button"
              class="btn-salon-icon"
              :title="t('profile.support')"
              @click="openSupportTab"
            >
              <MessageCircle :size="16" />
            </button>
            <button
              type="button"
              class="btn-salon-primary"
              @click="openEditAccountModal"
            >
              <Edit :size="14" />
              <span>{{ t('profile.editProfile') }}</span>
            </button>
            <button
              type="button"
              class="btn-salon-logout"
              @click="showLogoutModal = true"
            >
              <LogOut :size="14" />
              <span class="d-none d-sm-inline">{{ t('profile.logout') }}</span>
            </button>
          </div>
        </div>

        <!-- Integrated 4-Column Stats Bar -->
        <div class="hero-stats-bar">
          <div class="hero-stat-item">
            <div class="stat-icon icon-warm">
              <Award :size="17" />
            </div>
            <div>
              <div class="stat-num heading-text">{{ loyaltyPoints }}</div>
              <div class="stat-label">{{ t('profile.loyaltyPoints') }}</div>
            </div>
          </div>

          <button type="button" class="hero-stat-item hero-stat-btn" @click="activeTab = 'appointments'">
            <div class="stat-icon icon-amber">
              <Calendar :size="17" />
            </div>
            <div class="text-start">
              <div class="stat-num heading-text">{{ bookings.length }}</div>
              <div class="stat-label">{{ t('profile.appointments') }}</div>
            </div>
          </button>

          <button type="button" class="hero-stat-item hero-stat-btn" @click="activeTab = 'orders'">
            <div class="stat-icon icon-slate">
              <ShoppingBag :size="17" />
            </div>
            <div class="text-start">
              <div class="stat-num heading-text">{{ customerOrders.length }}</div>
              <div class="stat-label">{{ t('profile.ordersCount') }}</div>
            </div>
          </button>

          <button type="button" class="hero-stat-item hero-stat-btn" @click="activeTab = 'vouchers'">
            <div class="stat-icon icon-emerald">
              <Ticket :size="17" />
            </div>
            <div class="text-start">
              <div class="stat-num text-salon">{{ vouchers.length }}</div>
              <div class="stat-label">{{ t('profile.vouchersCount') }}</div>
            </div>
          </button>
        </div>
      </div>

      <!-- ========================================== -->
      <!-- 2. BALANCED 2-COLUMN WORKSPACE (8 / 4)     -->
      <!-- ========================================== -->
      <div class="row g-4 align-items-start">
        <!-- LEFT MAIN COLUMN: Tabs & Activity (8/12) -->
        <div class="col-12 col-lg-8">
          <div class="profile-ref-card rounded-4 border">
            <!-- Navigation Tabs -->
            <div class="tabs-navigation-strip mb-4 overflow-x-auto">
              <button
                type="button"
                class="btn-tab-pill border-0 text-nowrap"
                :class="{ active: activeTab === 'appointments' }"
                @click="activeTab = 'appointments'"
              >
                <Calendar :size="15" />
                <span>{{ t('profile.myAppointments') }}</span>
                <span class="tab-count-badge" :class="activeTab === 'appointments' ? 'badge-active' : 'badge-idle'">
                  {{ bookings.length }}
                </span>
              </button>

              <button
                type="button"
                class="btn-tab-pill border-0 text-nowrap"
                :class="{ active: activeTab === 'orders' }"
                @click="activeTab = 'orders'"
              >
                <ShoppingBag :size="15" />
                <span>{{ t('profile.orders') }}</span>
                <span class="tab-count-badge" :class="activeTab === 'orders' ? 'badge-active' : 'badge-idle'">
                  {{ customerOrders.length }}
                </span>
              </button>

              <button
                type="button"
                class="btn-tab-pill border-0 text-nowrap"
                :class="{ active: activeTab === 'vouchers' }"
                @click="activeTab = 'vouchers'"
              >
                <Ticket :size="15" />
                <span>{{ t('profile.vouchers') }}</span>
                <span class="tab-count-badge" :class="activeTab === 'vouchers' ? 'badge-active' : 'badge-idle'">
                  {{ vouchers.length }}
                </span>
              </button>
            </div>

            <!-- TAB 1: APPOINTMENTS -->
            <div v-if="activeTab === 'appointments'" class="d-flex flex-column gap-3">
              <div class="d-flex align-items-center justify-content-between pb-3 border-bottom">
                <div>
                  <h2 class="fw-bold fs-5 m-0 heading-text">{{ t('profile.myAppointments') }}</h2>
                  <span class="text-muted small">{{ t('profile.myAppointmentsSub') }}</span>
                </div>
                <router-link
                  v-if="bookings.length > 0"
                  to="/booking"
                  class="btn-salon-primary btn-salon-sm text-decoration-none d-inline-flex align-items-center gap-1"
                >
                  <Sparkles :size="13" />
                  <span>{{ t('profile.bookSession') }}</span>
                </router-link>
              </div>

              <!-- Appointments List -->
              <div v-if="bookings.length > 0" class="d-flex flex-column gap-3">
                <div
                  v-for="b in bookings"
                  :key="b.id"
                  class="user-appointment-card p-3 rounded-4 border bg-white d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3"
                >
                  <div class="d-flex align-items-center gap-3 min-w-0">
                    <img
                      :src="b.specialistAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80'"
                      :alt="b.specialistName"
                      class="rounded-circle object-fit-cover border flex-shrink-0"
                      style="width: 48px; height: 48px;"
                    />
                    <div class="min-w-0">
                      <div class="d-flex align-items-center gap-2 mb-1">
                        <span class="badge-time-pill rounded-pill px-2.5 py-0.5 small">
                          <Clock :size="11" class="me-1" />
                          {{ b.time || '10:00 AM' }}
                        </span>
                        <span class="text-muted small" style="font-size: 0.76rem;">{{ b.date || 'Today' }}</span>
                      </div>
                      <h4 class="fw-bold small heading-text m-0 text-truncate" style="font-size: 0.95rem;">
                        {{ b.serviceTitle || b.service?.title || 'Signature Hair Treatment' }}
                      </h4>
                      <div class="text-muted small mt-0.5" style="font-size: 0.78rem;">
                        Specialist: <strong class="heading-text">{{ b.specialistName || 'Elena Rostova' }}</strong>
                        <span v-if="b.price || b.servicePrice" class="ms-2 text-salon fw-semibold">${{ b.price || b.servicePrice }}</span>
                      </div>
                    </div>
                  </div>

                  <div class="d-flex align-items-center gap-2 flex-shrink-0 align-self-end align-self-sm-center">
                    <BaseBadge :status="b.status || 'Confirmed'" size="md" />

                    <button
                      v-if="b.status !== 'Cancelled' && b.status !== 'Done'"
                      type="button"
                      class="btn btn-sm btn-outline-danger rounded-pill px-2.5 py-1 small fw-semibold"
                      @click="handleCancelBooking(b.id)"
                    >
                      {{ t('profile.cancelBooking') }}
                    </button>
                    <router-link
                      v-else
                      to="/booking"
                      class="btn-salon-outline btn-salon-sm text-decoration-none"
                    >
                      {{ t('profile.bookAgain') }}
                    </router-link>
                  </div>
                </div>
              </div>

              <!-- Empty State -->
              <div v-else class="empty-state-box text-center py-5 px-3 rounded-4 border">
                <div class="empty-icon-circle mx-auto mb-3">
                  <Calendar :size="24" />
                </div>
                <h4 class="fs-6 fw-bold heading-text mb-1">{{ t('profile.noAppointments') }}</h4>
                <p class="text-muted small mb-4">You don't have any booked sessions right now. Treat yourself to a relaxing salon visit.</p>
                <router-link to="/booking" class="btn-salon-primary text-decoration-none d-inline-flex align-items-center gap-1.5">
                  <Sparkles :size="14" />
                  <span>{{ t('profile.bookSession') }}</span>
                </router-link>
              </div>
            </div>

            <!-- TAB 2: ORDERS -->
            <div v-else-if="activeTab === 'orders'" class="d-flex flex-column gap-3">
              <div class="d-flex align-items-center justify-content-between pb-3 border-bottom">
                <div>
                  <h2 class="fw-bold fs-5 m-0 heading-text">{{ t('profile.recentPurchases') }}</h2>
                  <span class="text-muted small">Salon products and home haircare orders</span>
                </div>
                <router-link to="/products" class="btn-salon-outline btn-salon-sm text-decoration-none">
                  {{ t('profile.shopEssentials') }} →
                </router-link>
              </div>

              <div v-if="customerOrders.length > 0" class="d-flex flex-column gap-3">
                <div
                  v-for="ord in customerOrders"
                  :key="ord.id"
                  class="user-appointment-card p-3 rounded-4 border bg-white d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3"
                >
                  <div class="d-flex align-items-center gap-3 min-w-0">
                    <div class="order-icon-box d-flex align-items-center justify-content-center flex-shrink-0">
                      <Package :size="20" />
                    </div>
                    <div class="min-w-0">
                      <div class="d-flex align-items-center gap-2 mb-0.5">
                        <strong class="heading-text font-monospace small">{{ ord.orderNumber }}</strong>
                        <span class="text-muted small" style="font-size: 0.74rem;">&bull; {{ ord.createdAt ? new Date(ord.createdAt).toLocaleDateString() : 'Recent' }}</span>
                      </div>
                      <div class="text-muted small text-truncate" style="font-size: 0.8rem;">
                        {{ ord.items?.map(i => i.name).join(', ') || 'Botanical Haircare Pack' }}
                      </div>
                      <div class="small mt-0.5">
                        <strong class="text-salon">${{ ord.total }}</strong>
                        <span class="text-muted ms-1" style="font-size: 0.74rem;">({{ ord.items?.length || 1 }} items &bull; {{ ord.paymentMethod || 'Paid' }})</span>
                      </div>
                    </div>
                  </div>

                  <div class="d-flex align-items-center gap-2 flex-shrink-0 align-self-end align-self-sm-center">
                    <BaseBadge :status="ord.status || 'Delivered'" size="md" />
                    <router-link to="/products" class="text-salon fw-semibold text-decoration-none small ms-1">
                      Buy Again
                    </router-link>
                  </div>
                </div>
              </div>

              <div v-else class="empty-state-box text-center py-5 px-3 rounded-4 border">
                <div class="empty-icon-circle mx-auto mb-3">
                  <ShoppingBag :size="24" />
                </div>
                <h4 class="fs-6 fw-bold heading-text mb-1">{{ t('profile.noOrders') }}</h4>
                <p class="text-muted small mb-4">Explore our curated botanical shampoos, scalp oils, and beauty essentials.</p>
                <router-link to="/products" class="btn-salon-primary text-decoration-none d-inline-flex align-items-center gap-1.5">
                  <span>{{ t('profile.shopEssentials') }}</span>
                </router-link>
              </div>
            </div>

            <!-- TAB 3: VOUCHERS -->
            <div v-else-if="activeTab === 'vouchers'" class="d-flex flex-column gap-3">
              <div class="d-flex align-items-center justify-content-between pb-3 border-bottom">
                <div>
                  <h2 class="fw-bold fs-5 m-0 heading-text">{{ t('profile.activeVouchers') }}</h2>
                  <span class="text-muted small">Promotional beauty codes and store discounts</span>
                </div>
                <button
                  type="button"
                  class="btn-salon-primary btn-salon-sm d-inline-flex align-items-center gap-1"
                  @click="showVoucherModal = true"
                >
                  <Ticket :size="13" />
                  <span>{{ t('profile.claimCode') }}</span>
                </button>
              </div>

              <div class="row g-3">
                <div v-for="v in vouchers" :key="v.id" class="col-12 col-md-6">
                  <div class="voucher-card p-3 rounded-4 border bg-white d-flex flex-column justify-content-between gap-3 h-100">
                    <div class="d-flex align-items-start justify-content-between gap-2">
                      <div class="d-flex align-items-center gap-2">
                        <div class="voucher-icon-box flex-shrink-0">
                          <Ticket :size="17" />
                        </div>
                        <div>
                          <strong class="heading-text d-block small">{{ v.title }}</strong>
                          <span class="text-muted" style="font-size: 0.72rem;">Min. spend ${{ v.minSpend }}</span>
                        </div>
                      </div>
                      <span class="badge-code-pill px-2.5 py-1 rounded-pill fw-bold font-monospace" style="font-size: 0.75rem;">
                        {{ v.code }}
                      </span>
                    </div>

                    <p class="text-muted small mb-0" style="font-size: 0.78rem; line-height: 1.45;">
                      {{ v.description || 'Save on your salon appointments or storefront beauty essentials.' }}
                    </p>

                    <div class="d-flex align-items-center justify-content-between pt-2 border-top">
                      <span class="text-success fw-bold fs-6">${{ v.discountAmount }} OFF</span>
                      <button
                        type="button"
                        class="btn-salon-outline btn-salon-sm"
                        @click="applyVoucherToCart(v.code)"
                      >
                        {{ t('profile.useInCart') }} →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT SIDE COLUMN: Saved Addresses & Billing (4/12) -->
        <div class="col-12 col-lg-4 d-flex flex-column gap-4">
          <!-- Saved Addresses -->
          <div class="profile-ref-card rounded-4 border">
            <div class="d-flex align-items-center justify-content-between mb-3">
              <div class="d-flex align-items-center gap-2">
                <MapPin :size="16" class="text-salon" />
                <h3 class="fw-bold fs-6 m-0 heading-text">{{ t('profile.addresses') }}</h3>
              </div>
              <button
                type="button"
                class="btn btn-sm btn-link text-salon p-0 small fw-bold text-decoration-none"
                @click="openAddAddressModal"
              >
                + {{ t('profile.addAddress') }}
              </button>
            </div>

            <div v-if="addresses.length > 0" class="d-flex flex-column gap-2.5">
              <div
                v-for="addr in addresses"
                :key="addr.id"
                class="side-item-box p-3 rounded-3 border d-flex align-items-start justify-content-between gap-2"
              >
                <div class="min-w-0">
                  <div class="d-flex align-items-center gap-2 mb-1">
                    <strong class="heading-text small">{{ addr.label || 'Home' }}</strong>
                    <span v-if="addr.isDefault" class="default-pill">Default</span>
                  </div>
                  <div class="text-muted small" style="font-size: 0.78rem; line-height: 1.4;">{{ addr.street }}, {{ addr.city }}</div>
                </div>
                <button
                  type="button"
                  class="btn btn-sm btn-link text-danger p-1 border-0 flex-shrink-0 opacity-75"
                  @click="deleteAddress(addr.id)"
                  title="Remove Address"
                >
                  <Trash2 :size="14" />
                </button>
              </div>
            </div>
            <div v-else class="side-item-box p-3 rounded-3 border text-center text-muted small">
              No saved addresses yet.
            </div>
          </div>

          <!-- Payment Methods -->
          <div class="profile-ref-card rounded-4 border">
            <div class="d-flex align-items-center justify-content-between mb-3">
              <div class="d-flex align-items-center gap-2">
                <CreditCard :size="16" class="text-salon" />
                <h3 class="fw-bold fs-6 m-0 heading-text">{{ t('profile.billing') }}</h3>
              </div>
              <span class="verified-pill">Verified</span>
            </div>

            <div class="d-flex flex-column gap-2.5">
              <div
                v-for="method in billingMethods"
                :key="method.id"
                class="side-item-box p-3 rounded-3 border d-flex align-items-center justify-content-between gap-2"
              >
                <div class="d-flex align-items-center gap-2.5">
                  <div class="pay-icon-box" :class="method.brand === 'ABA PayWay' ? 'text-success' : 'text-salon'">
                    <CheckCircle2 v-if="method.brand === 'ABA PayWay'" :size="15" />
                    <CreditCard v-else :size="15" />
                  </div>
                  <div>
                    <strong class="heading-text small d-block" style="line-height: 1.25;">{{ method.brand }}</strong>
                    <span class="text-muted" style="font-size: 0.74rem;">
                      {{ method.brand === 'ABA PayWay' ? 'KHQR Ready' : `•••• ${method.last4} · Exp ${method.expiry}` }}
                    </span>
                  </div>
                </div>
                <span v-if="method.isDefault" class="default-pill">Primary</span>
                <span v-else class="text-muted small" style="font-size: 0.72rem;">Ready</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================== -->
    <!-- MODALS SECTION -->
    <!-- ========================================== -->
    <!-- EDIT ACCOUNT MODAL WITH AVATAR UPLOAD -->
    <BaseModal v-model="isEditAccountModalOpen" title="Edit Profile Details" size="sm">
      <form @submit.prevent="saveAccountDetails">
        <!-- Avatar Upload Section (Large Square "ធំបែបជ្រុង" + Auto Cropper) -->
        <div class="mb-4 p-4 rounded-4 bg-surface-subtle border text-center">
          <input
            type="file"
            ref="avatarFileInput"
            accept="image/*"
            class="d-none"
            @change="handleAvatarUpload"
          />

          <!-- Avatar Preview with Camera Overlay (Square "បែបជ្រុង") -->
          <div
            class="ref-modal-avatar-wrapper position-relative mx-auto mb-3 cursor-pointer overflow-hidden"
            @click="triggerAvatarUpload"
            title="ចុចដើម្បីជ្រើសរើសរូបភាពថ្មី"
          >
            <img
              :src="editAccountForm.avatar || account.avatar"
              :alt="editAccountForm.name"
              class="w-100 h-100 object-fit-cover d-block"
            />
            <div
              v-if="isCompressingAvatar"
              class="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-60 d-flex align-items-center justify-content-center text-white"
            >
              <div class="spinner-border spinner-border-sm text-light" role="status"></div>
            </div>
            <div
              v-else
              class="modal-avatar-overlay position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center text-white bg-dark bg-opacity-40"
            >
              <Camera :size="22" class="mb-1" />
              <span style="font-size: 0.72rem; font-weight: 600;">ប្តូររូប</span>
            </div>
          </div>

          <!-- Upload Button (BaseButton) -->
          <div class="d-flex align-items-center justify-content-center">
            <BaseButton
              type="button"
              variant="primary"
              :is-loading="isCompressingAvatar"
              @click="triggerAvatarUpload"
            >
              <UploadCloud :size="16" />
              <span>{{ isCompressingAvatar ? 'កំពុងដំណើរការ...' : 'ផ្ទុកឡើងរូបភាព (Upload)' }}</span>
            </BaseButton>
          </div>
        </div>

        <div class="d-flex flex-column gap-3 mb-4">
          <BaseInput v-model="editAccountForm.name" label="Full Name" required />
          <BaseInput v-model="editAccountForm.email" label="Email Address" type="email" required />
          <BaseInput v-model="editAccountForm.phone" label="Phone Number" type="tel" />
        </div>

        <div class="d-flex justify-content-end gap-2">
          <BaseButton type="button" variant="outline-secondary" @click="isEditAccountModalOpen = false">Cancel</BaseButton>
          <BaseButton type="submit" variant="primary" :is-loading="isSavingAccount" :disabled="isCompressingAvatar">Save Changes</BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- IMAGE CROPPER MODAL -->
    <ImageCropperModal
      v-model="isCropperModalOpen"
      :image-src="cropperImageSrc"
      @crop="handleCropComplete"
    />

    <!-- ADD ADDRESS MODAL -->
    <BaseModal v-model="isAddressModalOpen" title="Add Delivery Address" size="sm">
      <form @submit.prevent="saveAddressDetails">
        <div class="d-flex flex-column gap-3 mb-4">
          <BaseInput v-model="addressForm.label" label="Address Label (e.g. Home, Studio)" required />
          <BaseInput v-model="addressForm.street" label="Street & Building" required />
          <BaseInput v-model="addressForm.city" label="City" required />
          <BaseInput v-model="addressForm.phone" label="Contact Phone" />
        </div>
        <div class="d-flex justify-content-end gap-2">
          <BaseButton type="button" variant="outline-secondary" @click="isAddressModalOpen = false">Cancel</BaseButton>
          <BaseButton type="submit" variant="primary">Save Address</BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- CLAIM VOUCHER MODAL -->
    <BaseModal v-model="showVoucherModal" title="Claim Beauty Voucher" size="sm">
      <form @submit.prevent="submitVoucherCode">
        <p class="text-muted small mb-3">Enter an active promotional voucher code to add it to your salon wallet.</p>
        <div class="mb-4">
          <BaseInput v-model="voucherInput" label="Voucher Code" placeholder="e.g. TIKIWELCOME, GLOW15" required />
        </div>
        <div class="d-flex justify-content-end gap-2">
          <BaseButton type="button" variant="outline-secondary" @click="showVoucherModal = false">Cancel</BaseButton>
          <BaseButton type="submit" variant="primary">Claim Code</BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- LOGOUT MODAL -->
    <BaseModal v-model="showLogoutModal" title="Confirm Logout" size="sm">
      <p class="mb-0 text-muted small">Are you sure you want to log out of your account?</p>
      <template #footer>
        <BaseButton variant="outline-secondary" class="flex-grow-1" @click="showLogoutModal = false">Cancel</BaseButton>
        <BaseButton variant="danger" class="flex-grow-1" @click="confirmLogout">Log out</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Mail, Phone, MapPin, Edit, MessageCircle, Sparkles,
  Ticket, ShoppingBag, Clock, Star, Award,
  Package, LogOut, Calendar, Trash2, CreditCard, CheckCircle2,
  Camera, UploadCloud
} from '@lucide/vue'
import BaseModal from '../../../components/base/BaseModal.vue'
import BaseButton from '../../../components/base/BaseButton.vue'
import BaseInput from '../../../components/base/BaseInput.vue'
import BaseBadge from '../../../components/base/BaseBadge.vue'
import ImageCropperModal from '../../../components/common/ImageCropperModal.vue'
import { compressImage, formatBytes } from '@/utils/imageCompressor'
import { uploadImageToServer } from '@/utils/uploadImage'
import { useProfile } from '../../../composables/useProfile'
import { useAdmin } from '../../../composables/useAdmin'
import { useBooking } from '../../../composables/useBooking'
import { useCart } from '../../../composables/useCart'
import { useI18n } from '../../../composables/useI18n'
import { useAuthStore } from '../../../stores/auth'
import { useToastStore } from '../../../stores/toast'

const router = useRouter()
const authStore = useAuthStore()
const toastStore = useToastStore()
const { t } = useI18n()
const { orders } = useAdmin()
const { bookings, cancelBooking, fetchBookingsFromBackend } = useBooking()
const { applyPromo } = useCart()

const {
  account,
  addresses,
  billingMethods,
  vouchers,
  fetchAccountFromBackend,
  updateAccount,
  addAddress,
  deleteAddress,
  claimVoucher
} = useProfile()

const activeTab = ref('appointments')
const primaryAddress = computed(() => (addresses.value && addresses.value.length > 0 ? addresses.value[0] : null))

// Only show orders belonging to the currently logged-in user
const customerOrders = computed(() => {
  const list = orders.value || []
  const myId = account.value?.id
  const myEmail = String(account.value?.email || '').trim().toLowerCase()
  if (!myId && !myEmail) return []

  return list.filter((ord) => {
    if (myId && ord.customerId !== undefined && ord.customerId !== null) {
      return String(ord.customerId) === String(myId)
    }
    const ordEmail = String(ord.customerEmail || '').trim().toLowerCase()
    return Boolean(myEmail && ordEmail && ordEmail === myEmail)
  })
})

const loyaltyPoints = computed(() => {
  return bookings.value.length * 50 + customerOrders.value.length * 100
})

// Handle Booking Cancellation
const handleCancelBooking = (bookingId) => {
  cancelBooking(bookingId)
  toastStore.showToast('Appointment cancelled.', 'info')
}

// Account Modal & Avatar Upload + Cropper
const isEditAccountModalOpen = ref(false)
const editAccountForm = ref({ ...account.value })
const avatarFileInput = ref(null)
const isCompressingAvatar = ref(false)
const isSavingAccount = ref(false)

// Cropper State
const isCropperModalOpen = ref(false)
const cropperImageSrc = ref('')

const openEditAccountModal = () => {
  editAccountForm.value = { ...account.value }
  isEditAccountModalOpen.value = true
}

const triggerAvatarUpload = () => {
  avatarFileInput.value?.click()
}

// When user selects a file from disk/camera -> Open Cropper directly!
const handleAvatarUpload = (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    cropperImageSrc.value = e.target.result
    isCropperModalOpen.value = true
  }
  reader.readAsDataURL(file)

  if (event.target) event.target.value = ''
}

// When Cropper finishes cropping
const handleCropComplete = async (croppedDataUrl) => {
  isCropperModalOpen.value = false
  isCompressingAvatar.value = true

  try {
    let dataUrlToUpload = croppedDataUrl
    let sizeLabel = ''

    try {
      const res = await fetch(croppedDataUrl)
      const blob = await res.blob()
      const result = await compressImage(blob, 500 * 1024, 800)
      dataUrlToUpload = result.dataUrl
      sizeLabel = ` (${formatBytes(result.compressedSize)})`
    } catch (compressErr) {
      console.warn('Avatar compress fallback:', compressErr)
    }

    try {
      const uploaded = await uploadImageToServer(dataUrlToUpload, 'avatars')
      editAccountForm.value.avatar = uploaded.url
      toastStore.showToast(`បានផ្ទុកឡើងរូបភាពជោគជ័យ!${sizeLabel}`, 'success')
    } catch (uploadErr) {
      console.error('Avatar upload error:', uploadErr)
      editAccountForm.value.avatar = dataUrlToUpload
      toastStore.showToast('បានកាត់តម្រឹមរូបភាពរួចរាល់ (រក្សាទុកក្នុងម៉ាស៊ីន)', 'warning')
    }
  } finally {
    isCompressingAvatar.value = false
  }
}

const saveAccountDetails = async () => {
  if (isSavingAccount.value || isCompressingAvatar.value) return
  isSavingAccount.value = true
  try {
    await updateAccount(editAccountForm.value)
    isEditAccountModalOpen.value = false
    toastStore.showToast('Profile updated!', 'success')
  } catch (err) {
    console.error('Save profile error:', err)
    toastStore.showToast('Failed to update profile.', 'error')
  } finally {
    isSavingAccount.value = false
  }
}

// Address Modal
const isAddressModalOpen = ref(false)
const addressForm = ref({
  label: 'Home',
  street: '',
  city: 'Phnom Penh',
  phone: ''
})
const openAddAddressModal = () => {
  addressForm.value = {
    label: 'Home',
    street: '',
    city: 'Phnom Penh',
    phone: account.value.phone || ''
  }
  isAddressModalOpen.value = true
}
const saveAddressDetails = () => {
  if (!addressForm.value.street.trim()) return
  addAddress({ ...addressForm.value })
  isAddressModalOpen.value = false
  toastStore.showToast('Address added!', 'success')
}

// Vouchers
const showVoucherModal = ref(false)
const voucherInput = ref('')
const submitVoucherCode = () => {
  if (!voucherInput.value.trim()) return
  const res = claimVoucher(voucherInput.value)
  toastStore.showToast(res.message, res.success ? 'success' : 'danger')
  if (res.success) {
    voucherInput.value = ''
    showVoucherModal.value = false
  }
}

const applyVoucherToCart = (code) => {
  const res = applyPromo(code)
  toastStore.showToast(res.message, 'success')
  router.push('/cart')
}

const openSupportTab = () => {
  toastStore.showToast('Connecting you with the beauty concierge...', 'info')
}

// Logout
const showLogoutModal = ref(false)
const confirmLogout = async () => {
  showLogoutModal.value = false
  await authStore.logout()
  toastStore.showToast('Signed out.', 'info')
  router.push('/login')
}

onMounted(async () => {
  window.scrollTo(0, 0)
  await Promise.all([
    fetchAccountFromBackend(),
    fetchBookingsFromBackend()
  ])
  editAccountForm.value = { ...account.value }
})
</script>

<style scoped>
.profile-layout-container {
  min-height: 100vh;
  padding-top: 104px;
  background-color: var(--storefront-bg, #faf8f5);
}

.heading-text {
  color: var(--text-heading-color, #0f172a);
}

.text-salon {
  color: var(--primary-color, #ea7a38) !important;
}

/* ==========================================
   UNIFIED COMPACT PROFILE HERO + STATS
   ========================================== */
.profile-hero-card {
  background: linear-gradient(135deg, #ffffff 0%, #fffaf5 100%);
  border-color: var(--border-clr, #e8e2da) !important;
  overflow: hidden;
}

.profile-hero-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 24px 28px;
}

.hero-left {
  display: flex;
  align-items: center;
  gap: 18px;
  min-width: 0;
}

.hero-avatar-frame {
  width: 82px;
  height: 82px;
  border-radius: 22px;
  background-color: var(--surface-ground, #f4efe9);
  border: 2.5px solid rgba(234, 122, 56, 0.35);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.hero-avatar-frame:hover {
  transform: translateY(-2px);
  border-color: var(--primary-color, #ea7a38);
}

.hero-avatar-frame:hover .avatar-hover-overlay {
  opacity: 1 !important;
}

.hero-camera-badge {
  position: absolute;
  right: 5px;
  bottom: 5px;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: #ea7a38;
  color: #ffffff;
  border: 2px solid #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-identity {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.hero-name-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.hero-user-name {
  font-size: 1.38rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.vip-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(234, 122, 56, 0.12);
  color: #b85319;
  font-size: 0.72rem;
  font-weight: 700;
}

.hero-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}

.meta-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.82rem;
  color: #64748b;
}

.hero-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

/* Integrated 4-Column Stats Bar */
.hero-stats-bar {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  border-top: 1px solid var(--border-clr, #eee7de);
  background: rgba(250, 248, 245, 0.65);
}

@media (min-width: 768px) {
  .hero-stats-bar {
    grid-template-columns: repeat(4, 1fr);
  }
}

.hero-stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  border-right: 1px solid var(--border-clr, #eee7de);
  border-bottom: 1px solid var(--border-clr, #eee7de);
}

@media (min-width: 768px) {
  .hero-stat-item {
    border-bottom: none;
  }
  .hero-stat-item:last-child {
    border-right: none;
  }
}

.hero-stat-btn {
  background: transparent;
  border-top: none;
  border-left: none;
  cursor: pointer;
  transition: background-color 0.16s ease;
}

.hero-stat-btn:hover {
  background: rgba(234, 122, 56, 0.05);
}

.stat-icon {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-warm {
  background: rgba(234, 122, 56, 0.12);
  color: #d46222;
}

.icon-amber {
  background: rgba(245, 158, 11, 0.12);
  color: #b45309;
}

.icon-slate {
  background: rgba(100, 116, 139, 0.12);
  color: #475569;
}

.icon-emerald {
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
}

.stat-num {
  font-size: 1.2rem;
  font-weight: 800;
  line-height: 1.15;
}

.stat-label {
  font-size: 0.74rem;
  color: #64748b;
  margin-top: 2px;
}

/* ==========================================
   WARM SALON BUTTONS
   ========================================== */
.btn-salon-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 0.54rem 1.2rem;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #ea7a38 0%, #d46222 100%);
  color: #ffffff;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: filter 0.18s ease, transform 0.18s ease;
}

.btn-salon-primary:hover {
  filter: brightness(0.95);
  color: #ffffff;
  transform: translateY(-1px);
}

.btn-salon-outline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0.45rem 1rem;
  border-radius: 999px;
  border: 1.5px solid rgba(234, 122, 56, 0.38);
  background: rgba(234, 122, 56, 0.06);
  color: #c2571a;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

.btn-salon-outline:hover {
  background: rgba(234, 122, 56, 0.14);
  border-color: #ea7a38;
  color: #b24d14;
}

.btn-salon-sm {
  padding: 0.4rem 0.95rem;
  font-size: 0.78rem;
}

.btn-salon-icon {
  width: 38px;
  height: 38px;
  border-radius: 999px;
  border: 1.5px solid var(--border-clr, #e8e2da);
  background: #ffffff;
  color: var(--text-heading-color, #334155);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease;
}

.btn-salon-icon:hover {
  border-color: var(--primary-color, #ea7a38);
  color: var(--primary-color, #ea7a38);
}

.btn-salon-logout {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 0.52rem 1.05rem;
  border-radius: 999px;
  border: 1.5px solid rgba(220, 38, 38, 0.25);
  background: #ffffff;
  color: #dc2626;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease;
}

.btn-salon-logout:hover {
  background: rgba(220, 38, 38, 0.08);
  border-color: rgba(220, 38, 38, 0.45);
}

/* ==========================================
   WORKSPACE CARDS & TABS
   ========================================== */
.profile-ref-card {
  background-color: var(--storefront-surface, #ffffff);
  border-color: var(--border-clr, #e8e2da) !important;
  padding: 1.5rem;
}

.tabs-navigation-strip {
  display: flex;
  align-items: center;
  gap: 6px;
  background-color: var(--surface-ground, #f7f4f0);
  border: 1px solid var(--border-clr, #e8e2da);
  padding: 5px;
  border-radius: 14px;
}

.btn-tab-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background-color: transparent;
  color: var(--text-muted, #64748b);
  font-size: 0.85rem;
  font-weight: 600;
  padding: 0.5rem 1rem;
  border-radius: 10px !important;
  transition: all 0.2s ease;
}

.btn-tab-pill:hover {
  color: var(--primary-color, #ea7a38);
  background-color: rgba(234, 122, 56, 0.08);
}

.btn-tab-pill.active {
  background: linear-gradient(135deg, #ea7a38 0%, #d46222 100%);
  color: #ffffff !important;
}

.tab-count-badge {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.14rem 0.5rem;
  border-radius: 999px;
  line-height: 1.1;
}

.badge-active {
  background: rgba(255, 255, 255, 0.25);
  color: #ffffff;
}

.badge-idle {
  background: rgba(15, 23, 42, 0.07);
  color: #475569;
}

.user-appointment-card,
.voucher-card {
  border-color: var(--border-clr, #e8e2da) !important;
  transition: border-color 0.2s ease;
}

.user-appointment-card:hover,
.voucher-card:hover {
  border-color: rgba(234, 122, 56, 0.45) !important;
}

.order-icon-box,
.voucher-icon-box {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(234, 122, 56, 0.1);
  color: var(--primary-color, #ea7a38);
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state-box {
  background-color: var(--surface-ground, #faf8f5);
  border-color: var(--border-clr, #e8e2da) !important;
}

.empty-icon-circle {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: rgba(234, 122, 56, 0.1);
  color: var(--primary-color, #ea7a38);
  display: flex;
  align-items: center;
  justify-content: center;
}

.side-item-box {
  background-color: var(--surface-ground, #faf8f5);
  border-color: var(--border-clr, #e8e2da) !important;
}

.default-pill {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(234, 122, 56, 0.12);
  color: #c2571a;
  font-size: 0.68rem;
  font-weight: 700;
}

.verified-pill {
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
  font-size: 0.68rem;
  font-weight: 700;
}

.pay-icon-box {
  width: 34px;
  height: 30px;
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid var(--border-clr, #e8e2da);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.badge-time-pill {
  background-color: rgba(234, 122, 56, 0.12);
  color: #c2571a;
  font-weight: 600;
}

.badge-code-pill {
  background-color: var(--surface-ground, #f7f4f0);
  color: #c2571a;
  border: 1px solid var(--border-clr, #e8e2da);
}

.bg-surface-subtle {
  background-color: var(--surface-ground, #faf8f5);
  border-color: var(--border-clr, #e8e2da) !important;
}

/* MODAL AVATAR UPLOAD */
.ref-modal-avatar-wrapper {
  width: 120px;
  height: 120px;
  border-radius: 18px;
  border: 2.5px solid var(--primary-color, #ea7a38);
  transition: transform 0.2s ease;
}

.ref-modal-avatar-wrapper:hover {
  transform: scale(1.03);
}

.modal-avatar-overlay {
  opacity: 0;
  transition: opacity 0.2s ease;
  backdrop-filter: blur(2px);
}

.ref-modal-avatar-wrapper:hover .modal-avatar-overlay {
  opacity: 1;
}

.avatar-hover-overlay {
  transition: opacity 0.2s ease;
  backdrop-filter: blur(2px);
}
</style>
