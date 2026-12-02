<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { Icon } from "@iconify/vue";
import { useRoute } from "vue-router";
import {
  guidePurposeLabel,
  guideGrowthStageLabel,
} from "@/utils/farmGuideLabels";
import FarmCalculator from "@/components/client/farm/FarmCalculator.vue";
import { useProductUsageModal } from "@/composables/client/useProductUsageModal";
import "@/assets/farm-utilities.css";

const props = defineProps({
  product: { type: Object, required: true },
  variantId: { type: [String, Number], required: true },
});
const emit = defineEmits(["close"]);
const route = useRoute();
const dialog = ref(null);
const body = ref(null);
const variant = computed(() =>
  (props.product.variants || []).find(
    (item) => String(item.id) === String(props.variantId),
  ),
);
const {
  search,
  guides,
  meta,
  selectedId,
  selectedGuide,
  loadingList,
  loadingGuide,
  listError,
  guideError,
  busy,
  load,
  selectGuide,
} = useProductUsageModal(
  () => props.product.id,
  () => props.variantId,
);

let previousFocus,
  previousOverflow,
  closed = false;
function close() {
  closed = true;
  emit("close");
}
function guideLabel(guide) {
  return [
    guide.crop?.name,
    guidePurposeLabel(guide),
    guideGrowthStageLabel(guide),
    guide.application_method,
  ]
    .filter(Boolean)
    .join(" · ");
}
const guideOptions = computed(() => guides.value.map((guide) => ({
  id: guide.id,
  label: guideLabel(guide),
})));

function keydown(event) {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    close();
    return;
  }
  if (event.key !== "Tab") return;
  const nodes = [
    ...dialog.value.querySelectorAll(
      "button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]",
    ),
  ].filter((node) => node.getClientRects().length && node.tabIndex >= 0);
  const first = nodes[0],
    last = nodes.at(-1);
  if (!first) {
    event.preventDefault();
    dialog.value.focus();
    return;
  }
  if (
    event.shiftKey &&
    (document.activeElement === first ||
      document.activeElement === dialog.value)
  ) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
function changeGuide(event) {
  selectGuide(event.target.value);
}
onMounted(async () => {
  previousFocus = document.activeElement;
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  await nextTick();
  if (!closed) dialog.value?.focus();
});
watch(() => route.fullPath, close);
onBeforeUnmount(() => {
  closed = true;
  document.body.style.overflow = previousOverflow;
  if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
});
</script>

<template>
  <Teleport to="body">
    <div
      class="product-usage-modal fixed inset-0 z-[1000] flex items-center justify-center bg-[rgb(12_37_25_/_45%)] p-2 font-sans text-slate-800 sm:p-5"
      @click.self="close"
    >
      <section
        ref="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-usage-modal-title"
        aria-describedby="product-usage-modal-description"
        tabindex="-1"
        class="usage-dialog flex min-h-0 w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-[#dce9df] bg-[#f6f8f6] shadow-xl outline-none"
        @keydown="keydown"
      >
        <header class="relative shrink-0 overflow-hidden bg-gradient-to-br from-[#064b26] via-[#075a2d] to-[#0a7139] px-5 py-5 text-white sm:px-7 sm:py-6">
          <div class="pointer-events-none absolute -right-12 -top-20 size-48 rounded-full bg-[#ffd326]/12" aria-hidden="true"></div>
          <Icon icon="mdi:leaf" class="pointer-events-none absolute bottom-0 right-24 hidden text-8xl text-white/5 sm:block" aria-hidden="true" />

          <div class="relative flex items-start justify-between gap-3 sm:gap-5">
            <div class="flex min-w-0 items-start gap-3 sm:gap-4">
              <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/12 text-[#ffd326] ring-1 ring-white/15 sm:size-14">
                <Icon icon="mdi:sprout-outline" class="text-2xl sm:text-3xl" aria-hidden="true" />
              </span>
              <div class="min-w-0">
                <p class="text-[9px] font-bold uppercase tracking-[0.18em] text-[#ffd326] sm:text-[10px]">Tiện ích nhà nông</p>
                <h2 id="product-usage-modal-title" class="mt-1 text-base font-bold leading-6 text-white sm:text-xl sm:leading-7">
                  Hướng dẫn &amp; tính lượng sử dụng
                </h2>
                <p id="product-usage-modal-description" class="mt-2 break-words text-xs leading-5 text-white/75">
                  {{ product.product_name || product.name }}
                </p>
                <span v-if="variant" class="mt-2 inline-flex max-w-full items-start gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold leading-4 text-white/90">
                  <Icon icon="mdi:layers-outline" class="mt-px shrink-0 text-sm" aria-hidden="true" />
                  <span class="min-w-0 break-words">{{ variant.variant_name }}</span>
                </span>
              </div>
            </div>

            <button type="button" aria-label="Đóng hướng dẫn" @click="close"
              class="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd326] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07532b] sm:size-10">
              <Icon icon="mdi:close" class="text-xl" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div ref="body" class="usage-modal-body min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-3 sm:p-6">
          <section class="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" :aria-busy="busy">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div class="flex items-center gap-2.5">
                <span class="grid size-8 shrink-0 place-items-center rounded-full bg-[#edf5f0] text-xs font-bold text-[#07532b]">1</span>
                <div>
                  <h3 class="text-sm font-bold text-[#123d27]">Chọn hướng dẫn phù hợp</h3>
                  <p class="mt-1 text-[10px] leading-4 text-slate-400">Tìm theo cây trồng và mục đích sử dụng.</p>
                </div>
              </div>
              <span v-if="guides.length" class="rounded-full bg-[#edf5f0] px-3 py-1.5 text-[10px] font-semibold text-[#07532b]">
                {{ guides.length }} hướng dẫn trên trang
              </span>
            </div>

            <div class="mt-4 grid gap-4 lg:grid-cols-2">
              <div class="min-w-0">
                <label for="product-usage-search" class="block text-xs font-semibold text-[#123d27]">Tìm theo cây trồng hoặc mục đích</label>
                <div class="relative mt-2">
                  <Icon icon="mdi:magnify" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-400" aria-hidden="true" />
                  <input id="product-usage-search" v-model="search" type="search" maxlength="255"
                    class="usage-control usage-search" placeholder="Nhập từ khóa tìm hướng dẫn..." aria-label="Tìm hướng dẫn cho biến thể" />
                </div>
                <p class="mt-2 text-[10px] leading-5 text-slate-400">Chọn đúng cây trồng, giai đoạn và cách sử dụng trước khi tính.</p>
              </div>

              <div class="min-w-0">
                <div v-if="loadingList && !guides.length" role="status" class="flex min-h-24 items-center gap-3 rounded-2xl border border-slate-100 bg-[#fafcfb] px-4 py-5">
                  <Icon icon="mdi:loading" class="shrink-0 animate-spin text-2xl text-[#07532b] motion-reduce:animate-none" aria-hidden="true" />
                  <p class="text-xs leading-5 text-slate-500">Đang tải hướng dẫn cho biến thể này...</p>
                </div>

                <template v-else-if="guides.length">
                  <label for="product-usage-guide" class="block text-xs font-semibold text-[#123d27]">Chọn hướng dẫn sử dụng</label>
                  <select id="product-usage-guide" :value="selectedId" class="usage-control mt-2" :disabled="loadingList || loadingGuide" @change="changeGuide">
                    <option value="">Chọn cây trồng và mục đích phù hợp</option>
                    <option v-for="guide in guideOptions" :key="guide.id" :value="guide.id">{{ guide.label }}</option>
                  </select>
                  <p v-if="loadingList" role="status" class="mt-2 text-[10px] leading-5 text-[#07532b]">Đang cập nhật danh sách hướng dẫn...</p>
                  <p v-else class="mt-2 text-[10px] leading-5 text-slate-400">Hướng dẫn gắn với biến thể đang chọn.</p>
                </template>

                <div v-else-if="!listError" role="status" class="flex min-h-24 items-start gap-3 rounded-2xl border border-dashed border-[#cadccc] bg-[#fafcfb] p-4">
                  <span class="grid size-9 shrink-0 place-items-center rounded-full bg-[#edf5f0] text-[#07532b]">
                    <Icon icon="mdi:book-search-outline" class="text-xl" aria-hidden="true" />
                  </span>
                  <p class="pt-1 text-xs leading-6 text-slate-500">
                    {{ search.trim() ? "Không tìm thấy hướng dẫn phù hợp từ khóa." : "Biến thể này chưa có hướng dẫn được công bố." }}
                  </p>
                </div>
                <div v-if="listError" role="alert" class="rounded-2xl border border-red-100 bg-red-50 p-4 mt-3">
                  <div class="flex items-start gap-2">
                    <Icon icon="mdi:alert-circle-outline" class="shrink-0 text-lg text-red-500" aria-hidden="true" />
                    <p class="min-w-0 break-words text-xs leading-5 text-red-700">{{ listError }}</p>
                  </div>
                  <button type="button" @click="load(1)" class="usage-retry mt-3">
                    <Icon icon="mdi:reload" class="text-base" aria-hidden="true" />Thử lại
                  </button>
                </div>

                <p v-if="listError && guides.length" class="mt-2 text-[10px] leading-5 text-slate-400">Đang giữ kết quả trước đó. Bấm Thử lại để cập nhật theo từ khóa hiện tại.</p>
              </div>
            </div>

            <nav v-if="!listError && guides.length && meta.last_page > 1" aria-label="Phân trang hướng dẫn"
              class="mt-4 flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 pt-4 text-xs">
              <button type="button" class="usage-outline" :disabled="busy || meta.current_page <= 1" @click="load(meta.current_page - 1)">
                <Icon icon="mdi:chevron-left" class="text-lg" aria-hidden="true" />Trang trước
              </button>
              <span class="text-slate-400"><strong class="font-semibold text-[#07532b]">{{ meta.current_page }}</strong> / {{ meta.last_page }}</span>
              <button type="button" class="usage-outline" :disabled="busy || meta.current_page >= meta.last_page" @click="load(meta.current_page + 1)">
                Trang sau<Icon icon="mdi:chevron-right" class="text-lg" aria-hidden="true" />
              </button>
            </nav>
          </section>

          <section v-if="selectedGuide || loadingGuide || guideError || (!busy && !listError && guides.length)" class="min-w-0 space-y-4" aria-label="Nội dung hướng dẫn và tính lượng">
            <div class="flex items-center gap-2.5 px-1">
              <span class="grid size-8 shrink-0 place-items-center rounded-full border border-[#dce9df] bg-white text-xs font-bold text-[#07532b]">2</span>
              <div>
                <h3 class="text-sm font-bold text-[#123d27]">Đọc hướng dẫn &amp; tính lượng</h3>
                <p class="mt-1 text-[10px] leading-4 text-slate-400">Thông tin sử dụng theo hướng dẫn đã chọn.</p>
              </div>
            </div>

            <div v-if="loadingGuide && !loadingList" role="status" class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <Icon icon="mdi:loading" class="shrink-0 animate-spin text-2xl text-[#07532b] motion-reduce:animate-none" aria-hidden="true" />
              <p class="text-xs leading-5 text-slate-500">Đang mở hướng dẫn...</p>
            </div>

            <div v-if="guideError" role="alert" class="rounded-2xl border border-red-100 bg-red-50 p-4">
              <div class="flex items-start gap-2">
                <Icon icon="mdi:alert-circle-outline" class="shrink-0 text-lg text-red-500" aria-hidden="true" />
                <p class="min-w-0 break-words text-xs leading-5 text-red-700">{{ guideError }}</p>
              </div>
              <button type="button" @click="selectGuide(selectedId)" class="usage-retry mt-3">
                <Icon icon="mdi:reload" class="text-base" aria-hidden="true" />Thử lại
              </button>
            </div>

            <div v-if="selectedGuide" class="nf-farm min-w-0">
              <FarmCalculator :key="selectedGuide.id" :guide="selectedGuide" :product="product" :show-product-link="false" />
            </div>

            <div v-else-if="!busy && !listError && !guideError && guides.length" class="rounded-3xl border border-dashed border-[#cadccc] bg-white px-5 py-9 text-center">
              <span class="mx-auto grid size-16 place-items-center rounded-full bg-[#edf5f0] text-[#07532b]">
                <Icon icon="mdi:calculator-variant-outline" class="text-3xl" aria-hidden="true" />
              </span>
              <h4 class="mt-4 text-sm font-bold text-[#123d27]">Sẵn sàng tính lượng sử dụng</h4>
              <p class="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500">Chọn hướng dẫn phía trên để đọc và nhập thông số tính lượng.</p>
            </div>
          </section>
        </div>

        <footer class="flex shrink-0 items-center justify-between gap-3 border-t border-[#dce9df] bg-white px-4 py-3 sm:px-6">
          <p class="flex min-w-0 items-start gap-2 text-[10px] leading-5 text-slate-400 sm:text-xs">
            <Icon icon="mdi:leaf-circle-outline" class="mt-0.5 shrink-0 text-base text-[#07532b]" aria-hidden="true" />
            <span>Hướng dẫn theo biến thể đang chọn.</span>
          </p>
          <button type="button" @click="close"
            class="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#07532b] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#064522] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2">
            Đóng
          </button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.usage-dialog {
  max-height: min(94dvh, calc(100dvh - 1rem));
}

.usage-modal-body {
  scrollbar-width: thin;
  scrollbar-color: #b4d0bd transparent;
}

.usage-control {
  display: block;
  width: 100%;
  min-width: 0;
  height: 2.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 9999px;
  background-color: #fafcfb;
  padding: 0 1rem;
  color: #475569;
  font-size: 0.75rem;
  line-height: 1.25rem;
  outline: none;
  transition: border-color 150ms, background-color 150ms, box-shadow 150ms;
}

.usage-search {
  padding-left: 2.75rem;
  padding-right: 2.5rem;
}

select.usage-control {
  background-color: white;
}

.usage-control:focus {
  border-color: #0a7139;
  background-color: white;
  box-shadow: 0 0 0 4px rgb(10 113 57 / 10%);
}

.usage-outline,
.usage-retry {
  display: inline-flex;
  min-height: 2.5rem;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  border: 1px solid #dce9df;
  border-radius: 9999px;
  background: #edf5f0;
  padding: 0.5rem 1rem;
  color: #07532b;
  font-size: 0.75rem;
  font-weight: 600;
  transition: background-color 150ms;
}

.usage-outline:hover:enabled,
.usage-retry:hover:enabled {
  background-color: #dcece2;
}

.usage-outline:focus-visible,
.usage-retry:focus-visible {
  outline: 2px solid #07532b;
  outline-offset: 2px;
}

.product-usage-modal :deep(button:enabled),
.product-usage-modal :deep(a[href]),
.product-usage-modal :deep(select:enabled),
.product-usage-modal :deep(summary),
.product-usage-modal :deep(input[type="checkbox"]:enabled),
.product-usage-modal :deep(input[type="radio"]:enabled),
.product-usage-modal :deep(label:has(input[type="checkbox"]:enabled)),
.product-usage-modal :deep(label:has(input[type="radio"]:enabled)) {
  cursor: pointer;
}

.product-usage-modal :deep(button:disabled),
.product-usage-modal :deep(select:disabled),
.product-usage-modal :deep(input:disabled),
.product-usage-modal :deep(textarea:disabled),
.product-usage-modal :deep(label:has(input[type="checkbox"]:disabled)),
.product-usage-modal :deep(label:has(input[type="radio"]:disabled)) {
  cursor: not-allowed;
}

.product-usage-modal :deep(button:disabled),
.product-usage-modal :deep(select:disabled) {
  opacity: 0.5;
}

.product-usage-modal :deep(input.farm-input),
.product-usage-modal :deep(select.farm-input) {
  min-height: 2.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
}

.product-usage-modal :deep(textarea.farm-input) {
  border-radius: 1rem;
  font-size: 0.75rem;
}

.product-usage-modal :deep(.farm-outline),
.product-usage-modal :deep(.farm-primary) {
  min-height: 2.5rem;
  border-radius: 9999px;
}

@media (min-width: 640px) {
  .usage-dialog {
    max-height: min(92dvh, calc(100dvh - 2.5rem));
  }
}
</style>