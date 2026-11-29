<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ColorOption } from './product-options'
import { mediaSrc, mediaSrcset } from './utils/media'

const props = defineProps<{
  name: string
  colorOptions?: ColorOption[]
  selectedColor?: string
  image?: string
  images?: string[]
  demo?: boolean
  detail?: boolean
  favorite?: boolean
}>()

const emit = defineEmits<{ open: [color?: string]; favorite: [] }>()

const index = ref(0)
const zoomDialog = ref<HTMLDialogElement>()
const isZooming = ref(false)
const zoomOrigin = ref('center center')

let swiped = false

function openFrame() {
  if (swiped) {
    swiped = false
    return
  }
  if (props.detail) {
    zoomDialog.value?.showModal()
  } else {
    emit('open', currentColor.value)
  }
}

function handleMouseMove(e: MouseEvent) {
  if (!props.detail) return
  const target = e.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width) * 100
  const y = ((e.clientY - rect.top) / rect.height) * 100
  zoomOrigin.value = `${x}% ${y}%`
  isZooming.value = true
}

function handleMouseLeave() {
  isZooming.value = false
}

let touchStart = 0
function touchEnd(event: TouchEvent) {
  swiped = Math.abs(touchStart - event.changedTouches[0].clientX) > 45
  const delta = touchStart - event.changedTouches[0].clientX
  if (Math.abs(delta) > 45 && count.value > 1) {
    index.value = (index.value + (delta > 0 ? 1 : count.value - 1)) % count.value
  }
}

const cardColor = ref('')
const currentColor = computed(
  () => props.selectedColor ?? (cardColor.value || props.colorOptions?.[0]?.name)
)

const actualImages = computed(() => {
  if (props.colorOptions?.length) {
    return props.colorOptions.find((option) => option.name === currentColor.value)?.images ?? []
  }
  return (props.images ?? []).filter(Boolean)
})

const count = computed(
  () => actualImages.value.length || (props.demo && props.image && !props.colorOptions?.length ? 2 : 1)
)

watch(
  () => [props.name, props.images, currentColor.value],
  () => {
    index.value = 0
  }
)

/** Desktop product page: every photo at once in a grid; the stage is for phones. */
const showGrid = computed(() => props.detail && actualImages.value.length > 1)

function openAt(position: number) {
  index.value = position
  zoomDialog.value?.showModal()
}

const frameLabel = (position: number) =>
  actualImages.value.length
    ? 'صورة ' + (position + 1)
    : position
    ? 'تفاصيل الخامة'
    : 'الصورة الرئيسية'
</script>

<template>
  <div class="card-gallery" :class="{ 'card-gallery-detail': detail, 'has-grid': showGrid }">
    <!-- Desktop: all photos in a grid, so shoppers see every angle without swiping. -->
    <div v-if="showGrid" class="gallery-grid">
      <button
        v-for="(src, position) in actualImages"
        :key="src"
        type="button"
        class="gallery-grid-item"
        :aria-label="'تكبير ' + frameLabel(position)"
        @click="openAt(position)"
      >
        <img
          :src="mediaSrc(src, 960)"
          :srcset="mediaSrcset(src) || undefined"
          sizes="(min-width: 901px) 30vw, 100vw"
          :alt="name + ' · ' + frameLabel(position)"
          :loading="position < 2 ? 'eager' : 'lazy'"
          :fetchpriority="position === 0 ? 'high' : undefined"
          decoding="async"
        />
      </button>
    </div>

    <div class="gallery-stage">
      <component
        :is="'button'"
        class="gallery-frame"
        :class="{ 'zoom-enabled': detail }"
        type="button"
        :aria-label="detail ? 'تكبير الصورة' : 'تفاصيل ' + name"
        @click="openFrame"
        @mousemove="handleMouseMove"
        @mouseleave="handleMouseLeave"
        @touchstart.passive="swiped = false; touchStart = $event.touches[0].clientX"
        @touchend="touchEnd"
      >
        <img
          v-if="actualImages[index]"
          :src="mediaSrc(actualImages[index], 960)"
          :srcset="mediaSrcset(actualImages[index]) || undefined"
          :sizes="detail ? '100vw' : '(max-width: 640px) 50vw, 25vw'"
          :alt="name + ' · ' + frameLabel(index)"
          :loading="detail ? 'eager' : 'lazy'"
          decoding="async"
          :style="{
            transformOrigin: zoomOrigin,
            transform: detail && isZooming ? 'scale(1.8)' : 'scale(1)',
          }"
        />
        <span
          v-else-if="image && !colorOptions?.length"
          :class="['photo', image, { 'photo-detail': index > 0 }]"
          role="img"
          :aria-label="name + ' · ' + frameLabel(index)"
        ></span>
        <span v-else class="gallery-placeholder">الصورة غير متاحة</span>
      </component>

      <div v-if="detail && count > 1" class="gallery-dots" aria-hidden="true">
        <span v-for="position in count" :key="position" :class="{ active: position - 1 === index }"></span>
      </div>

      <button
        v-if="!detail"
        class="save-product"
        type="button"
        :aria-pressed="favorite"
        :aria-label="(favorite ? 'إزالة من المفضلة: ' : 'حفظ في المفضلة: ') + name"
        @click="emit('favorite')"
      >
        <span aria-hidden="true">{{ favorite ? '♥' : '♡' }}</span>
      </button>
    </div>

    <div v-if="!detail && colorOptions?.length" class="swatches gallery-color-options">
      <button
        v-for="option in colorOptions"
        :key="option.id"
        type="button"
        class="dot"
        :style="{ background: option.hex }"
        :aria-label="'لون ' + option.name"
        :aria-pressed="currentColor === option.name"
        @mouseenter="cardColor = option.name"
        @focus="cardColor = option.name"
        @click="cardColor = option.name"
      ></button>
    </div>

    <!-- Lightbox Modal -->
    <dialog
      v-if="detail"
      ref="zoomDialog"
      class="gallery-lightbox"
      aria-label="عرض مكبّر للمنتج"
      @click.self="zoomDialog?.close()"
    >
      <button
        type="button"
        autofocus
        class="lightbox-close"
        aria-label="إغلاق الصورة"
        @click="zoomDialog?.close()"
      >
        &#215;
      </button>
      <div class="lightbox-img-wrap">
        <img v-if="actualImages[index]" :src="actualImages[index]" :alt="name" />
        <span v-else-if="image" :class="['photo', image]" role="img" :aria-label="name"></span>
        <p v-else>الصورة غير متاحة</p>
      </div>
    </dialog>

    <!-- Thumbnails -->
    <div v-if="count > 1" class="gallery-thumbs" aria-label="صور المنتج">
      <button
        v-for="position in count"
        :key="position"
        type="button"
        :aria-label="frameLabel(position - 1)"
        :aria-pressed="index === position - 1"
        @mouseenter="index = position - 1"
        @focus="index = position - 1"
        @click="index = position - 1"
      >
        <img
          v-if="actualImages[position - 1]"
          :src="actualImages[position - 1]"
          alt=""
          loading="lazy"
        />
        <span v-else :class="['photo', image, { 'photo-detail': position > 1 }]"></span>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* Desktop grid of every product photo; the single-photo stage stays for phones. */
.gallery-grid{display:none}
.card-gallery-detail .gallery-stage{position:relative}
@media (min-width:901px){
  .has-grid .gallery-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
  .has-grid .gallery-stage{display:none}
}
.gallery-grid-item{display:block;padding:0;border:0;background:var(--street-stage,#e9e5dc);aspect-ratio:4/5;overflow:hidden;cursor:zoom-in}
.gallery-grid-item img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .4s ease}
.gallery-grid-item:hover img{transform:scale(1.03)}
.gallery-grid-item:focus-visible{outline:2px solid var(--street-ink,#16161a);outline-offset:-2px}
.gallery-dots{position:absolute;inset-inline:0;bottom:12px;display:flex;justify-content:center;gap:6px;pointer-events:none}
.gallery-dots span{width:7px;height:7px;border-radius:50%;background:#ffffff8c;box-shadow:0 0 0 1px #0002}
.gallery-dots span.active{background:#fff;width:18px;border-radius:4px}
@media (prefers-reduced-motion:reduce){.gallery-grid-item img{transition:none}}
.zoom-enabled {
  cursor: zoom-in;
  overflow: hidden;
}

.gallery-frame img {
  transition: transform 0.15s ease-out;
  will-change: transform;
}

.gallery-lightbox {
  padding: 0;
  border: none;
  background: transparent;
  max-width: 90vw;
  max-height: 90vh;
}

.gallery-lightbox::backdrop {
  background: rgba(17, 18, 16, 0.85);
  backdrop-filter: blur(8px);
}

.lightbox-close {
  position: absolute;
  top: 1rem;
  left: 1rem;
  background: #fff;
  border: none;
  font-size: 1.8rem;
  width: 2.8rem;
  height: 2.8rem;
  border-radius: 50%;
  cursor: pointer;
  z-index: 10;
  display: grid;
  place-items: center;
}

.lightbox-img-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
}

.lightbox-img-wrap img {
  max-width: 85vw;
  max-height: 85vh;
  object-fit: contain;
  border-radius: 6px;
}
</style>
