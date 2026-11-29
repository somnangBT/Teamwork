<template>
  <BaseModal
    :model-value="modelValue"
    title="កាត់តម្រឹមរូបភាព (Crop Profile Photo)"
    size="md"
    @update:model-value="onClose"
  >
    <div class="image-cropper-wrapper">
      <!-- CROPPER VIEWPORT WORKSPACE -->
      <div
        ref="viewportRef"
        class="cropper-viewport position-relative overflow-hidden rounded-4 bg-dark select-none"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @wheel.prevent="onWheel"
      >
        <!-- IMAGE TRANSFORM LAYER -->
        <div
          class="cropper-image-layer position-absolute"
          :style="imageLayerStyle"
        >
          <img
            ref="imageRef"
            :src="imageSrc"
            alt="Source for cropping"
            class="cropper-image d-block select-none pointer-events-none"
            :style="imageBaseStyle"
            @load="onImageLoad"
            draggable="false"
          />
        </div>

        <!-- MASK & GUIDES OVERLAY (Pointer-events none) -->
        <svg
          class="cropper-mask-svg position-absolute top-0 start-0 w-100 h-100 pointer-events-none"
          :viewBox="`0 0 ${viewportWidth} ${viewportHeight}`"
          preserveAspectRatio="none"
        >
          <defs>
            <mask id="salon-crop-square-mask">
              <!-- Everything white is opaque (dark mask shown) -->
              <rect :width="viewportWidth" :height="viewportHeight" fill="white" />
              <!-- Cutout: black rounded rectangle in center is transparent (hole for crop preview) -->
              <rect
                :x="cropBox.x"
                :y="cropBox.y"
                :width="cropBox.size"
                :height="cropBox.size"
                :rx="cropBox.radius"
                :ry="cropBox.radius"
                fill="black"
              />
            </mask>
          </defs>

          <!-- Dimmed backdrop with cutout mask -->
          <rect
            :width="viewportWidth"
            :height="viewportHeight"
            fill="rgba(11, 15, 25, 0.72)"
            mask="url(#salon-crop-square-mask)"
          />

          <!-- Rule of thirds grid lines inside the crop square -->
          <g :opacity="isDragging ? 0.45 : 0.25" stroke="#ffffff" stroke-width="1" stroke-dasharray="3 3">
            <!-- Vertical lines -->
            <line
              :x1="cropBox.x + cropBox.size / 3"
              :y1="cropBox.y"
              :x2="cropBox.x + cropBox.size / 3"
              :y2="cropBox.y + cropBox.size"
            />
            <line
              :x1="cropBox.x + (cropBox.size * 2) / 3"
              :y1="cropBox.y"
              :x2="cropBox.x + (cropBox.size * 2) / 3"
              :y2="cropBox.y + cropBox.size"
            />
            <!-- Horizontal lines -->
            <line
              :x1="cropBox.x"
              :y1="cropBox.y + cropBox.size / 3"
              :x2="cropBox.x + cropBox.size"
              :y2="cropBox.y + cropBox.size / 3"
            />
            <line
              :x1="cropBox.x"
              :y1="cropBox.y + (cropBox.size * 2) / 3"
              :x2="cropBox.x + cropBox.size"
              :y2="cropBox.y + (cropBox.size * 2) / 3"
            />
          </g>

          <!-- Outer glowing border of the crop square -->
          <rect
            :x="cropBox.x"
            :y="cropBox.y"
            :width="cropBox.size"
            :height="cropBox.size"
            :rx="cropBox.radius"
            :ry="cropBox.radius"
            fill="none"
            stroke="#EA7A38"
            stroke-width="2"
            stroke-dasharray="6 4"
          />
        </svg>

        <!-- Floating Hint Pill -->
        <div class="position-absolute bottom-0 start-50 translate-middle-x mb-2 px-2.5 py-1 rounded-pill bg-dark bg-opacity-70 text-white small pointer-events-none text-nowrap" style="font-size: 0.72rem; backdrop-filter: blur(4px);">
          អូសដើម្បីផ្លាស់ទី &bull; Scroll ដើម្បី Zoom
        </div>
      </div>

      <!-- CONTROLS TOOLBAR -->
      <div class="mt-3 p-3 rounded-4 bg-light border">
        <!-- Zoom Slider Row -->
        <div class="d-flex align-items-center gap-2 mb-2.5">
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary rounded-circle p-1 d-flex align-items-center justify-content-center"
            style="width: 30px; height: 30px;"
            @click="adjustZoom(-0.15)"
            title="Zoom Out"
          >
            <ZoomOut :size="15" />
          </button>

          <input
            type="range"
            class="form-range flex-grow-1 salon-zoom-slider"
            min="1"
            max="3.5"
            step="0.02"
            v-model.number="scale"
          />

          <button
            type="button"
            class="btn btn-sm btn-outline-secondary rounded-circle p-1 d-flex align-items-center justify-content-center"
            style="width: 30px; height: 30px;"
            @click="adjustZoom(0.15)"
            title="Zoom In"
          >
            <ZoomIn :size="15" />
          </button>

          <span class="badge bg-secondary-subtle text-secondary-emphasis fw-semibold font-monospace" style="font-size: 0.75rem; width: 44px; text-align: center;">
            {{ Math.round(scale * 100) }}%
          </span>
        </div>

        <!-- Rotate & Reset Actions -->
        <div class="d-flex align-items-center justify-content-between pt-2 border-top">
          <div class="d-flex align-items-center gap-2">
            <button
              type="button"
              class="btn btn-sm btn-outline-secondary rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1.5"
              @click="rotateClockwise"
            >
              <RotateCw :size="13" />
              <span style="font-size: 0.78rem;">បង្វិល 90°</span>
            </button>

            <button
              type="button"
              class="btn btn-sm btn-outline-secondary rounded-pill px-2.5 py-1 d-inline-flex align-items-center gap-1.5"
              @click="resetTransforms"
            >
              <RotateCcw :size="13" />
              <span style="font-size: 0.78rem;">កំណត់ដើម</span>
            </button>
          </div>

          <div class="text-muted small" style="font-size: 0.75rem;">
            ទម្រង់បែបជ្រុង (Square 1:1)
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL FOOTER ACTIONS -->
    <template #footer>
      <div class="d-flex align-items-center justify-content-end gap-2 w-100">
        <BaseButton
          type="button"
          variant="outline-secondary"
          @click="onClose"
        >
          បោះបង់ (Cancel)
        </BaseButton>

        <BaseButton
          type="button"
          variant="primary"
          :is-loading="isCropping"
          @click="applyCrop"
        >
          <Check :size="16" />
          <span>{{ isCropping ? 'កំពុងកាត់តម្រឹម...' : 'កាត់តម្រឹម & រក្សាទុក' }}</span>
        </BaseButton>
      </div>
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'
import { ZoomIn, ZoomOut, RotateCw, RotateCcw, Check } from '@lucide/vue'
import BaseModal from '../base/BaseModal.vue'
import BaseButton from '../base/BaseButton.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  imageSrc: {
    type: String,
    required: true
  },
  cropBoxSize: {
    type: Number,
    default: 240
  },
  outputSize: {
    type: Number,
    default: 800
  }
})

const emit = defineEmits(['update:modelValue', 'crop'])

// DOM Elements
const viewportRef = ref(null)
const imageRef = ref(null)

// Viewport layout dimensions
const viewportWidth = ref(420)
const viewportHeight = ref(340)

// Natural Image Dimensions
const naturalWidth = ref(0)
const naturalHeight = ref(0)
const baseWidth = ref(0)
const baseHeight = ref(0)

// Interactive Transform State
const scale = ref(1.0)
const rotation = ref(0) // 0, 90, 180, 270
const offsetX = ref(0)
const offsetY = ref(0)

// Drag State
const isDragging = ref(false)
const dragStart = reactive({ x: 0, y: 0, initOffsetX: 0, initOffsetY: 0 })
const isCropping = ref(false)

// Crop Box Specifications
const cropBox = computed(() => {
  const size = Math.min(props.cropBoxSize, viewportWidth.value - 40, viewportHeight.value - 40)
  return {
    size,
    radius: 18, // Square with modern rounded corners
    x: (viewportWidth.value - size) / 2,
    y: (viewportHeight.value - size) / 2
  }
})

// CSS Transformations
const imageBaseStyle = computed(() => ({
  width: `${baseWidth.value}px`,
  height: `${baseHeight.value}px`,
  maxWidth: 'none',
  maxHeight: 'none'
}))

const imageLayerStyle = computed(() => ({
  left: '50%',
  top: '50%',
  transformOrigin: 'center center',
  transform: `translate(-50%, -50%) translate(${offsetX.value}px, ${offsetY.value}px) rotate(${rotation.value}deg) scale(${scale.value})`,
  cursor: isDragging.value ? 'grabbing' : 'grab',
  transition: isDragging.value ? 'none' : 'transform 0.15s ease-out'
}))

// Update container dimensions on mount or resize
const updateViewportDimensions = () => {
  if (viewportRef.value) {
    const rect = viewportRef.value.getBoundingClientRect()
    if (rect.width > 0) viewportWidth.value = Math.round(rect.width)
    if (rect.height > 0) viewportHeight.value = Math.round(rect.height)
  }
}

// When source image loads
const onImageLoad = () => {
  if (!imageRef.value) return
  naturalWidth.value = imageRef.value.naturalWidth || 600
  naturalHeight.value = imageRef.value.naturalHeight || 600

  // Calculate base size so it nicely covers the crop box at scale = 1.0
  const targetBox = cropBox.value.size
  const minScale = Math.max(targetBox / naturalWidth.value, targetBox / naturalHeight.value)
  baseWidth.value = Math.round(naturalWidth.value * minScale)
  baseHeight.value = Math.round(naturalHeight.value * minScale)

  resetTransforms()
}

const resetTransforms = () => {
  scale.value = 1.0
  rotation.value = 0
  offsetX.value = 0
  offsetY.value = 0
}

const adjustZoom = (delta) => {
  scale.value = Math.min(3.5, Math.max(1.0, +(scale.value + delta).toFixed(2)))
}

const rotateClockwise = () => {
  rotation.value = (rotation.value + 90) % 360
}

// Wheel Zoom
const onWheel = (e) => {
  const delta = e.deltaY < 0 ? 0.08 : -0.08
  adjustZoom(delta)
}

// Pointer Events (Mouse & Touch Drag)
const onPointerDown = (e) => {
  isDragging.value = true
  dragStart.x = e.clientX
  dragStart.y = e.clientY
  dragStart.initOffsetX = offsetX.value
  dragStart.initOffsetY = offsetY.value

  if (e.target && e.target.setPointerCapture) {
    try {
      e.target.setPointerCapture(e.pointerId)
    } catch {
      // Ignored for environments where capture fails
    }
  }
}

const onPointerMove = (e) => {
  if (!isDragging.value) return
  const dx = e.clientX - dragStart.x
  const dy = e.clientY - dragStart.y
  offsetX.value = dragStart.initOffsetX + dx
  offsetY.value = dragStart.initOffsetY + dy
}

const onPointerUp = (e) => {
  if (!isDragging.value) return
  isDragging.value = false
  if (e?.target && e.target.releasePointerCapture) {
    try {
      e.target.releasePointerCapture(e.pointerId)
    } catch {
      // Ignored
    }
  }
}

// Perform Crop & Generate High-Res Square Image
const applyCrop = async () => {
  if (!imageRef.value) return
  isCropping.value = true

  try {
    const outputCanvas = document.createElement('canvas')
    const outSize = props.outputSize
    outputCanvas.width = outSize
    outputCanvas.height = outSize

    const ctx = outputCanvas.getContext('2d')
    if (!ctx) throw new Error('Could not get 2D canvas context')

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'

    // The crop box on screen has size = cropBox.value.size
    // Ratio converts screen pixels inside the crop box to the HD output canvas
    const ratio = outSize / cropBox.value.size

    // 1. Center origin on canvas
    ctx.translate(outSize / 2, outSize / 2)
    // 2. Scale by screen-to-canvas ratio
    ctx.scale(ratio, ratio)
    // 3. Screen pan offset
    ctx.translate(offsetX.value, offsetY.value)
    // 4. Rotation around image center
    ctx.rotate((rotation.value * Math.PI) / 180)
    // 5. User zoom scale
    ctx.scale(scale.value, scale.value)
    // 6. Draw base image centered
    ctx.drawImage(
      imageRef.value,
      -baseWidth.value / 2,
      -baseHeight.value / 2,
      baseWidth.value,
      baseHeight.value
    )

    const croppedDataUrl = outputCanvas.toDataURL('image/jpeg', 0.94)
    emit('crop', croppedDataUrl)
  } catch (err) {
    console.error('Crop failed:', err)
  } finally {
    isCropping.value = false
  }
}

const onClose = () => {
  emit('update:modelValue', false)
}

watch(
  () => props.modelValue,
  async (isOpen) => {
    if (isOpen) {
      await nextTick()
      updateViewportDimensions()
      if (imageRef.value?.complete) {
        onImageLoad()
      }
    }
  }
)

onMounted(() => {
  updateViewportDimensions()
})
</script>

<style scoped>
.cropper-viewport {
  height: 340px;
  background-color: #0b0f19;
  touch-action: none;
}

.cropper-image {
  user-select: none;
  -webkit-user-drag: none;
}

.salon-zoom-slider {
  accent-color: var(--primary-color, #EA7A38);
}

.pointer-events-none {
  pointer-events: none;
}

.select-none {
  user-select: none;
  -webkit-user-select: none;
}
</style>
