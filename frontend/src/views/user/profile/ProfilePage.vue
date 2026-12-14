<template>
  <div class="profile-layout-container position-relative">
    <div class="bg-decorative-blob blob-bottom-right pointer-events-none" aria-hidden="true"></div>

    <div class="app-container position-relative z-1 pt-3 pb-5">
      <!-- Breadcrumb & Top Bar -->
      <div class="profile-header-group mb-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <nav class="breadcrumb-nav" aria-label="breadcrumb">
          <router-link to="/" class="breadcrumb-link d-inline-flex align-items-center gap-1 text-decoration-none">
            <span class="text-muted">‹ {{ t('nav.home') }}</span>
            <span class="text-muted opacity-50">/</span>
            <span class="heading-text fw-semibold">{{ t('profile.title') }}</span>
          </router-link>
        </nav>

        <div class="d-flex align-items-center gap-2">
          <router-link to="/booking" class="btn btn-sm btn-primary rounded-pill px-3 py-1.5 fw-semibold text-decoration-none d-inline-flex align-items-center gap-1.5 shadow-sm">
            <Sparkles :size="14" />
            <span>+ {{ t('nav.bookNow') }}</span>
          </router-link>
          <button
            type="button"
            class="btn btn-outline-danger btn-sm rounded-pill d-inline-flex align-items-center gap-1.5 px-3 py-1.5"
            @click="showLogoutModal = true"
          >
            <LogOut :size="14" />
            <span class="d-none d-sm-inline">{{ t('profile.logout') }}</span>
          </button>
        </div>
      </div>

      <!-- MAIN 2-COLUMN DASHBOARD (100% User-Focused) -->
      <div class="row g-4 align-items-start">
        <!-- ========================================== -->
        <!-- LEFT COLUMN: User Identity + Saved Info (4/12) -->
        <!-- ========================================== -->
        <div class="col-12 col-lg-4 col-xl-4 d-flex flex-column gap-4">
          <!-- 1. IDENTITY CARD -->
          <div class="profile-ref-card rounded-4 p-4 border text-center shadow-sm">
            <!-- Avatar Frame (Large & Square / Cornered "ធំបែបជ្រុង") -->
            <div class="ref-avatar-box mx-auto mb-3 overflow-hidden position-relative cursor-pointer" @click="openEditAccountModal" title="ចុចដើម្បីកែប្រែ ឬកាត់តម្រឹមរូប">
              <img
                :src="account.avatar"
                :alt="account.name"
                class="w-100 h-100 object-fit-cover d-block"
              />
              <span class="ref-online-status position-absolute bottom-0 end-0 m-2.5 rounded-circle border border-white" aria-hidden="true"></span>
              <div class="avatar-hover-overlay position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center text-white bg-dark bg-opacity-40 opacity-0 transition-opacity">
                <Camera :size="26" class="mb-1" />
                <span style="font-size: 0.75rem; font-weight: 600;">ប្តូររូប / Crop</span>
              </div>
            </div>

            <!-- Name & Customer VIP Status (Same Row, #TK-89210 Removed) -->
            <div class="d-flex align-items-center justify-content-center gap-2 mb-3 flex-wrap">
              <h2 class="ref-user-name fw-bold mb-0 fs-5 heading-text">{{ account.name }}</h2>
              <div class="d-inline-flex align-items-center gap-1 px-2.5 py-0.5 rounded-pill bg-warning-subtle text-warning-emphasis small fw-bold flex-shrink-0" style="font-size: 0.74rem;">
                <Star :size="12" fill="currentColor" />
                <span>{{ t('profile.role') }}</span>
              </div>
            </div>

            <!-- Contact Information: Phone, Email & Address (All in matching row style) -->
            <div class="d-flex flex-column gap-2 text-start small mb-4">
              <!-- Phone row (styled like email) -->
              <div class="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 bg-surface-subtle border">
                <span class="text-muted d-inline-flex align-items-center gap-1.5 flex-shrink-0">
                  <Phone :size="14" class="text-primary" />
                  <span>{{ t('profile.phone') }}</span>
                </span>
                <strong class="heading-text font-monospace small">{{ account.phone || '+4 079 355 05 86' }}</strong>
              </div>

              <!-- Email row -->
              <div class="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 bg-surface-subtle border">
                <span class="text-muted d-inline-flex align-items-center gap-1.5 flex-shrink-0">
                  <Mail :size="14" class="text-primary" />
                  <span>{{ t('profile.email') }}</span>
                </span>
                <strong class="heading-text text-truncate small" :title="account.email">{{ account.email }}</strong>
              </div>

              <!-- Address row -->
              <div class="d-flex align-items-start justify-content-between gap-2 p-2 rounded-3 bg-surface-subtle border">
                <span class="text-muted d-inline-flex align-items-center gap-1.5 flex-shrink-0">
                  <MapPin :size="14" class="text-primary" />
                  <span>{{ t('profile.address') }}</span>
                </span>
                <span class="heading-text text-end small" style="line-height: 1.35; max-width: 170px;">
                  {{ primaryAddress ? `${primaryAddress.street}, ${primaryAddress.city}` : '42 Orchid Blossom Ave, Phnom Penh' }}
                </span>
              </div>
            </div>

            <!-- Action Buttons: Message + Edit Profile -->
            <div class="d-flex align-items-center gap-2">
              <button
                type="button"
                class="btn-ref-icon-circle rounded-circle border d-flex align-items-center justify-content-center flex-shrink-0"
                :title="t('profile.support')"
                @click="openSupportTab"
              >
                <MessageCircle :size="16" />
              </button>

              <button
                type="button"
                class="btn-ref-primary-action flex-grow-1 rounded-pill py-2 px-3 fw-semibold small d-inline-flex align-items-center justify-content-center gap-2 text-white border-0 shadow-sm"
                @click="openEditAccountModal"
              >
                <Edit :size="14" />
                <span>{{ t('profile.editProfile') }}</span>
              </button>
            </div>
          </div>

          <!-- 2. SAVED ADDRESSES CARD -->
          <div class="profile-ref-card rounded-4 p-4 border shadow-sm">
            <div class="d-flex align-items-center justify-content-between mb-3 px-1">
              <div class="d-flex align-items-center gap-2">
                <MapPin :size="16" class="text-primary" />
                <h3 class="fw-bold fs-6 m-0 heading-text">{{ t('profile.addresses') }}</h3>
              </div>
              <button
                type="button"
                class="btn btn-sm btn-link text-primary p-0 small fw-bold text-decoration-none"
                @click="openAddAddressModal"
              >
                + {{ t('profile.addAddress') }}
              </button>
            </div>

            <div class="d-flex flex-column gap-3">
              <div
                v-for="addr in addresses"
                :key="addr.id"
                class="p-3 rounded-3 border bg-surface-subtle d-flex align-items-start justify-content-between gap-3"
              >
                <div class="min-w-0">
                  <div class="d-flex align-items-center gap-2 mb-1">
                    <strong class="heading-text small">{{ addr.label || 'Home' }}</strong>
                    <span v-if="addr.isDefault" class="badge bg-primary-subtle text-primary rounded-pill px-2 py-0.5" style="font-size: 0.68rem;">Default</span>
                  </div>
                  <div class="text-muted small text-truncate" style="font-size: 0.78rem;">{{ addr.street }}, {{ addr.city }}</div>
                </div>
                <button
                  type="button"
                  class="btn btn-sm btn-link text-danger p-1 border-0 flex-shrink-0 opacity-75 hover-opacity-100"
                  @click="deleteAddress(addr.id)"
                  title="Remove Address"
                >
                  <Trash2 :size="14" />
                </button>
              </div>
            </div>
          </div>

          <!-- 3. PAYMENT METHODS CARD -->
          <div class="profile-ref-card rounded-4 p-4 border shadow-sm">
            <div class="d-flex align-items-center justify-content-between mb-3 px-1">
              <div class="d-flex align-items-center gap-2">
                <CreditCard :size="16" class="text-primary" />
                <h3 class="fw-bold fs-6 m-0 heading-text">{{ t('profile.billing') }}</h3>
              </div>
              <span class="badge bg-success-subtle text-success rounded-pill px-2.5 py-1" style="font-size: 0.68rem;">Verified</span>
            </div>

            <div class="d-flex flex-column gap-3">
              <div class="p-3 rounded-3 border bg-surface-subtle d-flex align-items-center justify-content-between gap-3">
                <div class="d-flex align-items-center gap-2.5">
                  <div class="rounded-2 p-1.5 bg-white border d-flex align-items-center justify-content-center text-primary flex-shrink-0" style="width: 36px; height: 28px;">
                    <CreditCard :size="16" />
                  </div>
                  <div>
                    <strong class="heading-text small d-block" style="line-height: 1.25;">Visa Card</strong>
                    <span class="text-muted" style="font-size: 0.75rem;">•••• 4242 · Exp 09/28</span>
                  </div>
                </div>
                <span class="badge bg-primary-subtle text-primary rounded-pill px-2.5 py-1" style="font-size: 0.68rem;">Primary</span>
              </div>

              <div class="p-3 rounded-3 border bg-surface-subtle d-flex align-items-center justify-content-between gap-3">
                <div class="d-flex align-items-center gap-2.5">
                  <div class="rounded-2 p-1.5 bg-white border d-flex align-items-center justify-content-center text-success flex-shrink-0" style="width: 36px; height: 28px;">
                    <CheckCircle2 :size="16" />
                  </div>
                  <div>
                    <strong class="heading-text small d-block" style="line-height: 1.25;">ABA PayWay</strong>
                    <span class="text-muted" style="font-size: 0.75rem;">Account Linked</span>
                  </div>
                </div>
                <span class="text-muted small pe-1" style="font-size: 0.72rem;">Ready</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ========================================== -->
        <!-- RIGHT COLUMN: User Dashboard (Width 8/12) -->
        <!-- ========================================== -->
        <div class="col-12 col-lg-8 col-xl-8">
          <div class="profile-ref-card rounded-4 p-4 border shadow-sm">
            <!-- 1. TOP 4 REAL USER STATS (Clean 4-col strip) -->
            <div class="stats-user-grid mb-4 pb-4 border-bottom">
              <!-- Stat 1: Loyalty Points -->
              <div class="ref-stat-user-card">
                <div class="ref-stat-user-icon text-primary">
                  <Award :size="18" />
                </div>
                <div class="min-w-0">
                  <div class="ref-stat-user-num heading-text">850</div>
                  <div class="ref-stat-user-label">{{ t('profile.loyaltyPoints') }}</div>
                </div>
              </div>

              <!-- Stat 2: Appointments -->
              <div class="ref-stat-user-card">
                <div class="ref-stat-user-icon text-info">
                  <Calendar :size="18" />
                </div>
                <div class="min-w-0">
                  <div class="ref-stat-user-num heading-text">{{ bookings.length }}</div>
                  <div class="ref-stat-user-label">{{ t('profile.appointments') }}</div>
                </div>
              </div>

              <!-- Stat 3: Orders -->
              <div class="ref-stat-user-card">
                <div class="ref-stat-user-icon text-secondary">
                  <ShoppingBag :size="18" />
                </div>
                <div class="min-w-0">
                  <div class="ref-stat-user-num heading-text">{{ customerOrders.length }}</div>
                  <div class="ref-stat-user-label">{{ t('profile.ordersCount') }}</div>
                </div>
              </div>

              <!-- Stat 4: Vouchers -->
              <div class="ref-stat-user-card cursor-pointer" @click="showVoucherModal = true">
                <div class="ref-stat-user-icon text-success">
                  <Ticket :size="18" />
                </div>
                <div class="min-w-0">
                  <div class="ref-stat-user-num text-primary">{{ vouchers.length }}</div>
                  <div class="ref-stat-user-label">{{ t('profile.vouchersCount') }}</div>
                </div>
              </div>
            </div>

            <!-- 2. USER NAVIGATION TABS -->
            <div class="tabs-navigation-strip d-flex align-items-center gap-1.5 mb-4 overflow-x-auto">
              <button
                type="button"
                class="btn-tab-pill border-0 d-inline-flex align-items-center gap-2 text-nowrap"
                :class="{ active: activeTab === 'appointments' }"
                @click="activeTab = 'appointments'"
              >
                <Calendar :size="15" />
                <span>{{ t('profile.myAppointments') }}</span>
                <span class="tab-count-badge ms-1" :class="activeTab === 'appointments' ? 'bg-white text-primary' : 'bg-secondary-subtle text-muted'">
                  {{ bookings.length }}
                </span>
              </button>

              <button
                type="button"
                class="btn-tab-pill border-0 d-inline-flex align-items-center gap-2 text-nowrap"
                :class="{ active: activeTab === 'orders' }"
                @click="activeTab = 'orders'"
              >
                <ShoppingBag :size="15" />
                <span>{{ t('profile.orders') }}</span>
                <span class="tab-count-badge ms-1" :class="activeTab === 'orders' ? 'bg-white text-primary' : 'bg-secondary-subtle text-muted'">
                  {{ customerOrders.length }}
                </span>
              </button>

              <button
                type="button"
                class="btn-tab-pill border-0 d-inline-flex align-items-center gap-2 text-nowrap"
                :class="{ active: activeTab === 'vouchers' }"
                @click="activeTab = 'vouchers'"
              >
                <Ticket :size="15" />
                <span>{{ t('profile.vouchers') }}</span>
                <span class="tab-count-badge ms-1" :class="activeTab === 'vouchers' ? 'bg-white text-primary' : 'bg-secondary-subtle text-muted'">
                  {{ vouchers.length }}
                </span>
              </button>
            </div>

            <!-- 3. TAB CONTENT -->
            <!-- ========================= -->
            <!-- TAB 1: APPOINTMENTS -->
            <!-- ========================= -->
            <div v-if="activeTab === 'appointments'" class="d-flex flex-column gap-3">
              <div class="d-flex align-items-center justify-content-between pb-2 border-bottom">
                <div>
                  <h3 class="fw-bold fs-5 m-0 heading-text">{{ t('profile.myAppointments') }}</h3>
                  <span class="text-muted small">{{ t('profile.myAppointmentsSub') }}</span>
                </div>
                <router-link to="/booking" class="btn btn-sm btn-primary rounded-pill px-3 py-1 fw-semibold text-decoration-none d-inline-flex align-items-center gap-1 shadow-sm">
                  <Sparkles :size="13" />
                  <span>+ {{ t('profile.bookSession') }}</span>
                </router-link>
              </div>

              <!-- Appointments List -->
              <div v-if="bookings.length > 0" class="d-flex flex-column gap-3">
                <div
                  v-for="b in bookings"
                  :key="b.id"
                  class="user-appointment-card p-3 rounded-4 border bg-white d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 shadow-xs"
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
                        <span v-if="b.price" class="ms-2 text-primary fw-semibold">${{ b.price }}</span>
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
                      class="btn btn-sm btn-outline-primary rounded-pill px-2.5 py-1 small fw-semibold text-decoration-none"
                    >
                      {{ t('profile.bookAgain') }}
                    </router-link>
                  </div>
                </div>
              </div>

              <!-- Empty State -->
              <div v-else class="text-center py-5 rounded-4 border bg-surface-subtle">
                <Calendar :size="36" class="text-muted opacity-40 mb-2" />
                <h4 class="fs-6 fw-bold heading-text mb-1">{{ t('profile.noAppointments') }}</h4>
                <p class="text-muted small mb-3">You don't have any booked sessions right now.</p>
                <router-link to="/booking" class="btn btn-sm btn-primary rounded-pill px-4 py-1.5 fw-semibold text-decoration-none">
                  + {{ t('profile.bookSession') }}
                </router-link>
              </div>
            </div>

            <!-- ========================= -->
            <!-- TAB 2: ORDERS -->
            <!-- ========================= -->
            <div v-else-if="activeTab === 'orders'" class="d-flex flex-column gap-3">
              <div class="d-flex align-items-center justify-content-between pb-2 border-bottom">
                <div>
                  <h3 class="fw-bold fs-5 m-0 heading-text">{{ t('profile.recentPurchases') }}</h3>
                  <span class="text-muted small">Salon products and home haircare orders</span>
                </div>
                <router-link to="/products" class="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 fw-semibold text-decoration-none">
                  {{ t('profile.shopEssentials') }} →
                </router-link>
              </div>

              <!-- Orders List -->
              <div v-if="customerOrders.length > 0" class="d-flex flex-column gap-3">
                <div
                  v-for="ord in customerOrders"
                  :key="ord.id"
                  class="p-3 rounded-4 border bg-white d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 shadow-xs"
                >
                  <div class="d-flex align-items-center gap-3 min-w-0">
                    <div class="rounded-3 p-2.5 bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0" style="width: 44px; height: 44px;">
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
                        <strong class="text-primary">${{ ord.total }}</strong>
                        <span class="text-muted ms-1" style="font-size: 0.74rem;">({{ ord.items?.length || 1 }} items &bull; {{ ord.paymentMethod || 'Paid' }})</span>
                      </div>
                    </div>
                  </div>

                  <div class="d-flex align-items-center gap-2 flex-shrink-0 align-self-end align-self-sm-center">
                    <BaseBadge :status="ord.status || 'Delivered'" size="md" />
                    <router-link to="/products" class="btn btn-sm btn-link text-primary p-0 fw-semibold text-decoration-none small">
                      Buy Again
                    </router-link>
                  </div>
                </div>
              </div>

              <div v-else class="text-center py-5 rounded-4 border bg-surface-subtle">
                <ShoppingBag :size="36" class="text-muted opacity-40 mb-2" />
                <h4 class="fs-6 fw-bold heading-text mb-1">{{ t('profile.noOrders') }}</h4>
                <p class="text-muted small mb-3">Explore our curated botanical shampoos, scalp oils, and beauty essentials.</p>
                <router-link to="/products" class="btn btn-sm btn-primary rounded-pill px-4 py-1.5 fw-semibold text-decoration-none">
                  {{ t('profile.shopEssentials') }}
                </router-link>
              </div>
            </div>

            <!-- ========================= -->
            <!-- TAB 3: VOUCHERS -->
            <!-- ========================= -->
            <div v-else-if="activeTab === 'vouchers'" class="d-flex flex-column gap-3">
              <div class="d-flex align-items-center justify-content-between pb-2 border-bottom">
                <div>
                  <h3 class="fw-bold fs-5 m-0 heading-text">{{ t('profile.activeVouchers') }}</h3>
                  <span class="text-muted small">Promotional beauty codes and store discounts</span>
                </div>
                <button
                  type="button"
                  class="btn btn-sm btn-primary rounded-pill px-3 py-1 fw-semibold d-inline-flex align-items-center gap-1 shadow-sm"
                  @click="showVoucherModal = true"
                >
                  <Ticket :size="13" />
                  <span>{{ t('profile.claimCode') }}</span>
                </button>
              </div>

              <!-- Vouchers Grid -->
              <div class="row g-3">
                <div v-for="v in vouchers" :key="v.id" class="col-12 col-md-6">
                  <div class="p-3 rounded-4 border bg-white d-flex flex-column justify-content-between gap-3 h-100 shadow-xs position-relative overflow-hidden">
                    <div class="d-flex align-items-start justify-content-between gap-2">
                      <div class="d-flex align-items-center gap-2">
                        <div class="rounded-3 p-2 bg-success-subtle text-success flex-shrink-0">
                          <Ticket :size="18" />
                        </div>
                        <div>
                          <strong class="heading-text d-block">{{ v.title }}</strong>
                          <span class="text-muted" style="font-size: 0.74rem;">Min. spend ${{ v.minSpend }}</span>
                        </div>
                      </div>
                      <span class="badge-code-pill px-2.5 py-1 rounded fw-bold font-monospace" style="font-size: 0.8rem;">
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
                        class="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 fw-semibold small"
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
  vouchers,
  fetchAccountFromBackend,
  updateAccount,
  addAddress,
  deleteAddress,
  claimVoucher
} = useProfile()

const activeTab = ref('appointments')
const primaryAddress = computed(() => (addresses.value && addresses.value.length > 0 ? addresses.value[0] : null))
const customerOrders = computed(() => orders.value || [])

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
  padding-top: 74px;
  background-color: color-mix(in srgb, var(--storefront-bg, #f4f6f9) 76%, transparent);
}

.heading-text {
  color: var(--text-heading-color, #0f172a);
}

.profile-ref-card {
  background-color: var(--storefront-surface, #ffffff);
  border-color: var(--border-clr, #e2e8f0) !important;
  padding: 1.5rem !important;
}

/* IDENTITY CARD (Large & Square / Cornered "ធំបែបជ្រុង") */
.ref-avatar-box {
  width: 100%;
  max-width: 260px;
  aspect-ratio: 1 / 1;
  border-radius: 22px;
  background-color: var(--surface-ground, #f1f5f9);
  border: 2.5px solid var(--border-clr, #e2e8f0);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease, border-color 0.2s ease;
}

.ref-avatar-box:hover {
  transform: translateY(-2px);
  border-color: var(--primary-color, #EA7A38);
  box-shadow: 0 10px 28px rgba(234, 122, 56, 0.22);
}

.avatar-hover-overlay {
  transition: opacity 0.2s ease;
  backdrop-filter: blur(2px);
}

.ref-avatar-box:hover .avatar-hover-overlay {
  opacity: 1 !important;
}

.ref-online-status {
  width: 18px;
  height: 18px;
  background-color: #10b981;
  border: 3px solid #ffffff !important;
}

.btn-ref-icon-circle {
  width: 40px;
  height: 40px;
  background-color: var(--surface-ground, #f8fafc);
  border-color: var(--border-clr, #e2e8f0) !important;
  color: var(--text-heading-color, #0f172a);
  transition: all 0.2s ease;
}

.btn-ref-icon-circle:hover {
  background-color: var(--primary-color-soft, rgba(234, 122, 56, 0.12));
  color: var(--primary-color, #EA7A38);
}

.btn-ref-primary-action {
  background-color: var(--primary-color, #EA7A38);
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.btn-ref-primary-action:hover {
  background-color: var(--primary-color-dark, #D46222);
  transform: translateY(-1px);
}

/* 4 USER STATS STRIP */
.stats-user-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

@media (min-width: 992px) {
  .stats-user-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 1.25rem;
  }
}

.ref-stat-user-card {
  background-color: var(--surface-ground, #f8fafc);
  border: 1px solid var(--border-clr, #e2e8f0);
  border-radius: 14px;
  padding: 0.85rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  min-width: 0;
}

.ref-stat-user-card:hover {
  transform: translateY(-2px);
  border-color: var(--primary-color, #EA7A38);
  box-shadow: 0 4px 12px rgba(234, 122, 56, 0.08);
}

.ref-stat-user-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: 1px solid var(--border-clr, #e2e8f0);
  background-color: #ffffff;
}

.ref-stat-user-num {
  font-size: 1.25rem;
  font-weight: 800;
  line-height: 1.1;
  color: var(--text-heading-color, #0f172a);
}

.ref-stat-user-label {
  font-size: 0.75rem;
  color: var(--text-muted, #64748b);
  line-height: 1.25;
  margin-top: 2px;
  white-space: nowrap;
}

/* TAB PILLS */
.tabs-navigation-strip {
  background-color: var(--surface-ground, #f8fafc);
  border: 1px solid var(--border-clr, #e2e8f0);
  padding: 0.35rem;
  border-radius: 14px;
}

.btn-tab-pill {
  background-color: transparent;
  color: var(--text-muted, #64748b);
  font-size: 0.86rem;
  font-weight: 600;
  padding: 0.45rem 1rem;
  border-radius: 10px !important;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn-tab-pill:hover {
  color: var(--primary-color, #EA7A38);
  background-color: rgba(234, 122, 56, 0.08);
}

.btn-tab-pill.active {
  background-color: var(--primary-color, #EA7A38);
  color: #ffffff !important;
  box-shadow: 0 2px 8px rgba(234, 122, 56, 0.22);
}

.tab-count-badge {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.15rem 0.5rem;
  border-radius: 999px;
  line-height: 1.1;
}

/* APPOINTMENT CARD */
.user-appointment-card {
  border-color: var(--border-clr, #e2e8f0) !important;
  transition: all 0.2s ease;
}

.user-appointment-card:hover {
  border-color: var(--primary-color, #EA7A38) !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
}

.badge-time-pill {
  background-color: var(--primary-color-soft, rgba(234, 122, 56, 0.12));
  color: var(--primary-color, #EA7A38);
  font-weight: 600;
}

.badge-code-pill {
  background-color: var(--surface-ground, #f1f5f9);
  color: var(--primary-color, #EA7A38);
  border: 1px solid var(--border-clr, #e2e8f0);
}

.bg-surface-subtle {
  background-color: #fafbfc;
  border-color: var(--border-clr, #e2e8f0) !important;
}

.shadow-xs {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}

/* MODAL AVATAR UPLOAD (Square / Cornered "បែបជ្រុង") */
.ref-modal-avatar-wrapper {
  width: 120px;
  height: 120px;
  border-radius: 18px;
  border: 2.5px solid var(--primary-color, #EA7A38);
  box-shadow: 0 4px 16px rgba(234, 122, 56, 0.18);
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease;
}

.ref-modal-avatar-wrapper:hover {
  transform: scale(1.03);
  box-shadow: 0 6px 20px rgba(234, 122, 56, 0.28);
}

.modal-avatar-overlay {
  opacity: 0;
  transition: opacity 0.2s ease;
  backdrop-filter: blur(2px);
}

.ref-modal-avatar-wrapper:hover .modal-avatar-overlay {
  opacity: 1;
}
</style>
