<template>
  <div class="admin-products-view">
    <!-- Top Action Bar: Category Tabs with Background for high contrast & readability -->
    <div class="card border-0 p-3 mb-3" style="background-color: var(--surface-ground);">
      <div class="d-flex align-items-center justify-content-between gap-3">
        <div class="overflow-auto py-1 flex-grow-1" style="min-width: 0;">
          <BaseFilter v-model="selectedCategory" :options="categoryTabOptions" style="min-width: max-content;" />
        </div>
        <BaseButton variant="outline-primary" size="sm" class="flex-shrink-0" @click="showCategoryModal = true">
          <FolderPlus :size="16" />
          <span class="d-none d-sm-inline">Manage Categories</span>
        </BaseButton>
      </div>
    </div>

    <div class="card p-3" style="background-color: var(--surface-ground);">
      <div class="mb-3 d-flex flex-column flex-xl-row align-items-xl-center justify-content-between gap-2">
        <div class="flex-grow-1 overflow-auto pb-1 pb-xl-0" style="min-width: 0;">
          <BaseFilter v-model="selectedStatus" :options="statusFilterOptions" style="min-width: max-content;" />
        </div>
        <div class="d-flex align-items-center gap-2 flex-wrap flex-sm-nowrap flex-shrink-0">
          <div style="min-width: 240px;">
            <BaseInput v-model="searchQuery" placeholder="Search products..." :prefixIcon="Search" clearable class="w-100" />
          </div>
          <BaseButton variant="outline-primary" class="flex-shrink-0" @click="showCategoryModal = true">
            <FolderPlus :size="17" />
            <span class="d-none d-sm-inline">Categories</span>
          </BaseButton>
          <BaseButton variant="primary" class="flex-shrink-0" @click="openCreateModal">
            <Plus :size="17" />
            <span class="d-none d-sm-inline">Add Product</span>
          </BaseButton>
        </div>
      </div>

      <BaseTable
        :columns="colDefs"
        :rows="paginatedProducts"
        :total-records="filteredProducts.length"
        v-model:page="page"
        v-model:per-page="perPage"
        v-model:sort-by="sortBy"
        v-model:sort-order="sortOrder"
      >
        <template #name="{ data }">
          <div class="d-flex align-items-center gap-2">
            <img :src="data.image" :alt="data.name" class="rounded-3 object-fit-cover flex-shrink-0" style="width: 38px; height: 38px;" />
            <div class="min-w-0">
              <div class="fw-semibold text-truncate" style="max-width: 240px; color: var(--text-heading-color);">{{ data.name }}</div>
              <small v-if="data.tag" class="text-primary fw-semibold">{{ data.tag }}</small>
            </div>
          </div>
        </template>

        <template #price="{ data }">
          <span class="fw-bold text-primary">{{ data.price }}</span>
        </template>

        <template #stock="{ data }">
          <span class="fw-semibold">{{ data.stock }} units</span>
        </template>

        <template #status="{ data }">
          <BaseBadge :status="data.status || 'In Stock'" size="sm" />
        </template>

        <template #action="{ data }">
          <BaseActionMenu :items="getActionItems(data)" />
        </template>
      </BaseTable>
    </div>

    <!-- Product Modal -->
    <BaseModal v-model="showModal" :title="editingId ? 'Edit Product' : 'Add New Product'" size="md">
      <form @submit.prevent="saveProduct">
        <div class="row g-3 mb-3">
          <div class="col-12">
            <BaseInput v-model="form.name" label="Product Name" required />
          </div>
          <div class="col-md-4">
            <div class="d-flex align-items-center justify-content-between mb-1">
              <label class="form-label mb-0 fw-semibold" style="font-size: 0.875rem;">Category *</label>
              <button type="button" class="btn btn-link p-0 text-primary small text-decoration-none" @click="showCategoryModal = true">
                + New
              </button>
            </div>
            <BaseSelect
              v-model="form.category"
              required
              :options="categories.filter(c => c !== 'All').map(c => ({ label: c, value: c }))"
            />
          </div>
          <div class="col-md-4">
            <BaseInput v-model="form.rawPrice" type="number" label="Price ($)" required />
          </div>
          <div class="col-md-4">
            <BaseInput v-model="form.stock" type="number" label="Stock Quantity" required />
          </div>
          <div class="col-12">
            <BaseInput v-model="form.tag" label="Highlight Tag" placeholder="Best Seller, Top Rated" />
          </div>

          <!-- Image Upload with Auto-compression <= 500 KB -->
          <div class="col-12">
            <label class="form-label fw-semibold mb-1" style="font-size: 0.875rem;">
              Product Image
              <span class="text-muted fw-normal small ms-1">(Auto-compressed &le; 500 KB HD)</span>
            </label>

            <div class="product-image-uploader p-3 rounded-3 border" :class="{ 'has-image': form.image }">
              <div v-if="form.image" class="d-flex align-items-center gap-3 flex-wrap flex-sm-nowrap">
                <img
                  :src="form.image"
                  alt="Product Preview"
                  class="rounded-3 object-fit-cover border shadow-sm flex-shrink-0"
                  style="width: 72px; height: 72px;"
                />
                <div class="min-w-0 flex-grow-1">
                  <div class="d-flex align-items-center gap-2 mb-1 flex-wrap">
                    <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill px-2 py-1 small">
                      <CheckCircle2 :size="12" class="me-1 inline-block" />
                      {{ compressionInfo ? `Optimized: ${compressionInfo}` : 'Image Attached' }}
                    </span>
                    <span v-if="isCompressing" class="badge bg-warning-subtle text-warning small">
                      Compressing...
                    </span>
                  </div>
                  <div class="d-flex align-items-center gap-2 mt-1">
                    <label class="btn btn-sm btn-outline-primary py-1 px-2.5 rounded-2 cursor-pointer mb-0">
                      <Upload :size="13" class="me-1" />
                      <span>Upload New Image</span>
                      <input type="file" accept="image/*" class="d-none" @change="handleImageUpload" />
                    </label>
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-danger py-1 px-2 rounded-2"
                      @click="removeImage"
                      title="Remove image"
                    >
                      <Trash2 :size="13" />
                    </button>
                  </div>
                </div>
              </div>

              <!-- Upload Drag & Drop Trigger -->
              <div v-else class="text-center py-3 cursor-pointer" @click="$refs.fileInputRef?.click()">
                <input
                  type="file"
                  ref="fileInputRef"
                  accept="image/*"
                  class="d-none"
                  @change="handleImageUpload"
                />
                <div class="upload-icon-circle mx-auto mb-2 rounded-circle d-flex align-items-center justify-content-center bg-primary-soft text-primary" style="width: 44px; height: 44px;">
                  <UploadCloud :size="22" />
                </div>
                <div class="fw-semibold small text-heading">Click to upload image</div>
                <div class="text-muted" style="font-size: 0.75rem;">
                  Any size supported &bull; Automatically compressed to &le; 500 KB while preserving HD quality
                </div>
              </div>

              <div class="d-flex align-items-center justify-content-between mt-2 pt-2 border-top">
                <span class="text-muted" style="font-size: 0.72rem;">Or use image URL:</span>
                <button
                  type="button"
                  class="btn btn-link btn-sm p-0 text-decoration-none text-muted"
                  style="font-size: 0.75rem;"
                  @click="showUrlInput = !showUrlInput"
                >
                  {{ showUrlInput ? 'Hide URL input' : 'Paste Image URL' }}
                </button>
              </div>

              <div v-if="showUrlInput" class="mt-2">
                <BaseInput
                  v-model="form.image"
                  placeholder="https://images.unsplash.com/..."
                  clearable
                />
              </div>
            </div>
          </div>
          <div class="col-12">
            <BaseInput v-model="form.description" type="textarea" :rows="3" label="Description" required />
          </div>
        </div>

        <div class="d-flex justify-content-end gap-2 pt-2 border-top">
          <BaseButton type="button" variant="outline-secondary" @click="showModal = false">Cancel</BaseButton>
          <BaseButton type="submit" variant="primary">{{ editingId ? 'Save Changes' : 'Add Product' }}</BaseButton>
        </div>
      </form>
    </BaseModal>

    <!-- Category Management Modal -->
    <BaseModal v-model="showCategoryModal" title="Manage Product Categories" size="md">
      <div class="d-flex flex-column gap-3">
        <!-- New Category Input -->
        <div>
          <label class="form-label fw-semibold small text-muted mb-1">Create New Category</label>
          <div class="d-flex align-items-center gap-2">
            <div class="flex-grow-1">
              <BaseInput
                v-model="newCategoryName"
                placeholder="e.g. Body & Spa, Essential Oils..."
                @keyup.enter="handleCreateCategory"
              />
            </div>
            <BaseButton variant="primary" @click="handleCreateCategory" :disabled="!newCategoryName.trim()">
              <Plus :size="16" />
              <span>Add</span>
            </BaseButton>
          </div>
        </div>

        <!-- Categories List -->
        <div>
          <label class="form-label fw-semibold small text-muted mb-2">Existing Categories</label>
          <div class="list-group rounded-3 border overflow-hidden">
            <div
              v-for="cat in categories.filter(c => c !== 'All')"
              :key="cat"
              class="list-group-item d-flex align-items-center justify-content-between py-2.5 px-3"
            >
              <div class="d-flex align-items-center gap-2">
                <span class="fw-semibold text-heading">{{ cat }}</span>
                <span class="badge bg-secondary-subtle text-secondary small rounded-pill">
                  {{ products.filter(p => p.category === cat).length }} items
                </span>
              </div>
              <button
                type="button"
                class="btn btn-sm btn-outline-danger py-1 px-2 rounded-2"
                @click="handleDeleteCategory(cat)"
                title="Delete Category"
                :disabled="categories.filter(c => c !== 'All').length <= 1"
              >
                <Trash2 :size="14" />
              </button>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="outline-secondary" @click="showCategoryModal = false">Close</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { Plus, Search, RotateCcw, Edit, PackagePlus, Trash2, Upload, UploadCloud, CheckCircle2, FolderPlus } from '@lucide/vue'
import { useProducts } from '@/composables/useProducts'
import { useToastStore } from '@/stores/toast'
import { compressImage, formatBytes } from '@/utils/imageCompressor'
import { uploadImageToServer } from '@/utils/uploadImage'
import DashboardPageTitle from '@/components/common/DashboardPageTitle.vue'

const toastStore = useToastStore()
const { products, categories, addCategory, deleteCategory, addProduct, updateProduct, deleteProduct, resetProducts } = useProducts()

const showCategoryModal = ref(false)
const newCategoryName = ref('')

const handleCreateCategory = () => {
  try {
    const created = addCategory(newCategoryName.value)
    toastStore.showToast(`Category "${created}" created successfully`, 'success')
    newCategoryName.value = ''
  } catch (err) {
    toastStore.showToast(err.message || 'Failed to create category', 'error')
  }
}

const handleDeleteCategory = (catName) => {
  if (confirm(`Are you sure you want to delete category "${catName}"? Products in this category will be reassigned.`)) {
    deleteCategory(catName)
    toastStore.showToast(`Category "${catName}" deleted`, 'success')
  }
}

const selectedStatus = ref('All')
const selectedCategory = ref('All')
const searchQuery = ref('')
const page = ref(1)
const perPage = ref(10)
const sortBy = ref('id')
const sortOrder = ref('asc')

// Image upload and compression state
const fileInputRef = ref(null)
const isCompressing = ref(false)
const compressionInfo = ref('')
const showUrlInput = ref(false)

const handleImageUpload = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  isCompressing.value = true
  try {
    // Compress to strictly <= 500 KB while retaining HD resolution & quality
    const result = await compressImage(file, 500 * 1024, 1600)
    try {
      const uploaded = await uploadImageToServer(result.dataUrl, 'products')
      form.image = uploaded.url
    } catch (uploadErr) {
      console.warn('Product image upload to backend failed, using local fallback:', uploadErr)
      form.image = result.dataUrl
    }
    compressionInfo.value = `${formatBytes(result.compressedSize)} (from ${formatBytes(result.originalSize)})`
    toastStore.showToast(`Image uploaded (${formatBytes(result.compressedSize)}, ${result.savedPercent}% saved)`, 'success')
  } catch (err) {
    console.error('Compression error:', err)
    toastStore.showToast('Failed to process image. Please try another.', 'error')
  } finally {
    isCompressing.value = false
    if (event.target) event.target.value = ''
  }
}

const removeImage = () => {
  form.image = ''
  compressionInfo.value = ''
}

watch([selectedStatus, selectedCategory, searchQuery], () => {
  page.value = 1
})

const categoryTabOptions = computed(() => {
  const list = Array.isArray(categories) ? categories : (categories?.value || [])
  return list.map(c => ({
    label: c === 'All' ? 'All Categories' : c,
    value: c,
    badge: c === 'All'
      ? products.value.length
      : products.value.filter(p => p.category === c).length
  }))
})

const statusFilterOptions = computed(() => [
  { label: 'All', value: 'All', badge: products.value.length },
  { label: 'In Stock', value: 'In Stock', variant: 'success', badge: products.value.filter(p => p.status === 'In Stock').length },
  { label: 'Low Stock', value: 'Low Stock', variant: 'warning', badge: products.value.filter(p => p.status === 'Low Stock').length },
  { label: 'Out of Stock', value: 'Out of Stock', variant: 'danger', badge: products.value.filter(p => p.status === 'Out of Stock').length }
])

const colDefs = [
  { field: 'name', header: 'Product', sortable: true },
  { field: 'category', header: 'Category', sortable: true },
  { field: 'price', header: 'Price', sortable: true },
  { field: 'stock', header: 'Stock', sortable: true },
  { field: 'status', header: 'Status', sortable: true },
  { field: 'action', header: 'Actions', sortable: false }
]

const filteredProducts = computed(() => {
  let list = [...products.value]
  if (selectedStatus.value !== 'All') {
    list = list.filter(p => p.status === selectedStatus.value)
  }
  if (selectedCategory.value !== 'All') {
    list = list.filter(p => p.category === selectedCategory.value)
  }
  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
  }
  return list
})

const paginatedProducts = computed(() => {
  const start = (page.value - 1) * perPage.value
  return filteredProducts.value.slice(start, start + perPage.value)
})

const showModal = ref(false)
const editingId = ref(null)
const form = reactive({
  name: '',
  category: 'Hair Care',
  rawPrice: 28.00,
  stock: 20,
  tag: '',
  image: '/images/shampoo.jpg',
  description: ''
})

const openCreateModal = () => {
  editingId.value = null
  form.name = ''
  form.category = 'Hair Care'
  form.rawPrice = 28.00
  form.stock = 20
  form.tag = ''
  form.image = '/images/shampoo.jpg'
  form.description = ''
  compressionInfo.value = ''
  showUrlInput.value = false
  showModal.value = true
}

const openEditModal = (prod) => {
  editingId.value = prod.id
  form.name = prod.name
  form.category = prod.category
  form.rawPrice = prod.rawPrice
  form.stock = prod.stock
  form.tag = prod.tag || ''
  form.image = prod.image
  form.description = prod.description || ''
  compressionInfo.value = ''
  showUrlInput.value = false
  showModal.value = true
}

const saveProduct = () => {
  if (editingId.value) {
    updateProduct(editingId.value, { ...form })
    toastStore.showToast(`Product "${form.name}" updated.`, 'success')
  } else {
    addProduct({ ...form })
    toastStore.showToast(`Product "${form.name}" added.`, 'success')
  }
  showModal.value = false
}

const handleReset = () => {
  resetProducts()
  toastStore.showToast('Inventory reset to defaults.', 'info')
}

const getActionItems = (prod) => [
  { label: 'Edit Product', icon: Edit, command: () => openEditModal(prod) },
  {
    label: 'Restock +10',
    icon: PackagePlus,
    command: () => {
      updateProduct(prod.id, { stock: (Number(prod.stock) || 0) + 10 })
      toastStore.showToast(`Restocked ${prod.name} (+10 units).`, 'success')
    }
  },
  {
    label: 'Delete',
    icon: Trash2,
    textClass: 'text-danger',
    iconClass: 'text-danger',
    command: () => {
      deleteProduct(prod.id)
      toastStore.showToast(`Deleted "${prod.name}".`, 'info')
    }
  }
]
</script>

<style scoped>
.product-image-uploader {
  background-color: var(--surface-ground);
  border: 1.5px dashed var(--border-color, #cbd5e1) !important;
  transition: all 0.2s ease;
}

.product-image-uploader:hover {
  border-color: var(--primary-color) !important;
}

.product-image-uploader.has-image {
  border-style: solid !important;
  background-color: var(--body-bg-color, #ffffff);
}

.upload-icon-circle {
  transition: transform 0.2s ease;
}

.product-image-uploader:hover .upload-icon-circle {
  transform: scale(1.08);
}

.cursor-pointer {
  cursor: pointer;
}
</style>
