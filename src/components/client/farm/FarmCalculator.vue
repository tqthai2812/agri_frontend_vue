<script setup>
import { computed, reactive } from "vue";
import { Icon } from "@iconify/vue";
import FarmGuideInstructions from "./FarmGuideInstructions.vue";
import FarmPackageEstimate from "./FarmPackageEstimate.vue";
import {
  guidePurposeLabel,
  guideGrowthStageLabel,
} from "@/utils/farmGuideLabels";
import {
  calculateUsage,
  formatRange,
  hasValue,
} from "@/utils/farmUsageCalculator";

const props = defineProps({
  guide: { type: Object, required: true },
  product: { type: Object, default: null },
  loading: Boolean,
  productError: { type: String, default: "" },
  showProductLink: { type: Boolean, default: true },
});
defineEmits(["retry"]);

const inputs = reactive({ area: "", areaUnit: "m2", water: "" });
const result = computed(() => calculateUsage(props.guide, inputs));
const needsArea = computed(
  () =>
    hasValue(props.guide.dose_per_ha_min) ||
    hasValue(props.guide.water_l_per_ha_min),
);
const needsWater = computed(
  () =>
    hasValue(props.guide.dose_per_liter_min) ||
    hasValue(props.guide.water_l_per_ha_min),
);
const quantitative = computed(
  () => result.value.kind !== "text" && result.value.kind !== "empty",
);

const purposeLabel = computed(() => guidePurposeLabel(props.guide));
const growthStageLabel = computed(() => guideGrowthStageLabel(props.guide));
const productName = computed(
  () =>
    props.guide.variant?.product?.product_name ||
    props.guide.variant?.product?.name ||
    props.product?.product_name ||
    props.product?.name ||
    "Hướng dẫn sử dụng sản phẩm",
);
</script>

<template>
  <div class="farm-calculator space-y-5">
    <section class="overflow-hidden rounded-3xl border border-[#dce9df] bg-white shadow-sm">
      <header class="border-b border-[#e3ece6] bg-[#f5faf6] p-4 sm:p-5">
        <div class="flex items-start gap-3">
          <span class="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#dce9df] bg-white text-[#07532b]">
            <Icon icon="mdi:sprout-outline" class="text-2xl" aria-hidden="true" />
          </span>
          <div class="min-w-0 flex-1">
            <span v-if="guide.crop?.name" class="inline-flex rounded-full bg-[#fff5cc] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#94730b]">
              {{ guide.crop.name }}
            </span>
            <h2 class="calculator-title mt-2 break-words text-base font-bold leading-6 text-[#123d27] sm:text-lg">{{ productName }}</h2>
            <p v-if="guide.variant?.variant_name" class="mt-1 break-words text-xs leading-5 text-slate-500">
              {{ guide.variant.variant_name }}
            </p>
          </div>
        </div>

        <div v-if="guide.application_method || growthStageLabel" class="mt-4 flex flex-wrap gap-2">
          <span v-if="guide.application_method" class="inline-flex max-w-full items-start gap-1.5 rounded-xl border border-[#dce9df] bg-white px-3 py-1.5 text-[10px] font-semibold leading-5 text-[#07532b]">
            <Icon icon="mdi:watering-can-outline" class="mt-0.5 shrink-0 text-base" aria-hidden="true" />
            <span class="min-w-0 break-words">{{ guide.application_method }}</span>
          </span>
          <span v-if="growthStageLabel" class="inline-flex max-w-full items-start gap-1.5 rounded-xl border border-[#dce9df] bg-white px-3 py-1.5 text-[10px] font-semibold leading-5 text-[#07532b]">
            <Icon icon="mdi:leaf-outline" class="mt-0.5 shrink-0 text-base" aria-hidden="true" />
            <span class="min-w-0 break-words">{{ growthStageLabel }}</span>
          </span>
        </div>

        <div v-if="purposeLabel" class="mt-4 flex items-start gap-2 rounded-2xl border border-[#dce9df] bg-[#edf5f0] px-3 py-2.5">
          <Icon icon="mdi:target" class="mt-0.5 shrink-0 text-lg text-[#07532b]" aria-hidden="true" />
          <p class="min-w-0 break-words text-xs leading-6 text-[#07532b]">
            <span class="font-bold">Công dụng:</span> {{ purposeLabel }}
          </p>
        </div>
      </header>

      <div class="p-4 sm:p-5">
        <div v-if="quantitative">
          <div class="flex items-center gap-2.5">
            <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-[#edf5f0] text-[#07532b]">
              <Icon icon="solar:calculator-bold-duotone" class="text-xl" aria-hidden="true" />
            </span>
            <h3 class="text-sm font-bold leading-6 text-[#123d27]">Tính lượng cho một lần sử dụng</h3>
          </div>

          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div v-if="needsArea" class="min-w-0">
              <p class="text-xs font-semibold text-[#123d27]">Diện tích áp dụng</p>
              <div class="mt-2 grid grid-cols-[minmax(0,1fr)_6.5rem] gap-2">
                <label class="min-w-0">
                  <span class="sr-only">Diện tích áp dụng</span>
                  <input v-model="inputs.area" type="text" inputmode="decimal" maxlength="15"
                    class="farm-input calculator-input" placeholder="Nhập diện tích" />
                </label>
                <label class="min-w-0">
                  <span class="sr-only">Đơn vị diện tích</span>
                  <select v-model="inputs.areaUnit" class="farm-input calculator-input" aria-label="Đơn vị diện tích">
                    <option value="m2">m²</option>
                    <option value="ha">ha</option>
                  </select>
                </label>
              </div>
              <p class="mt-2 text-[10px] leading-5 text-slate-400">m²: mét vuông · ha: hecta.</p>
            </div>

            <label v-if="needsWater" class="block min-w-0 text-xs font-semibold text-[#123d27]">
              Tổng lượng nước (lít)
              <input v-model="inputs.water" aria-label="Tổng lượng nước (lít)" type="text" inputmode="decimal" maxlength="15"
                class="farm-input calculator-input mt-2" placeholder="Lượng nước cho diện tích này" />
              <span class="mt-2 block text-[10px] font-normal leading-5 text-slate-400">
                Tổng nước sử dụng trong lần này, không phải dung tích riêng của một bình.
              </span>
            </label>
          </div>

          <div class="mt-4 rounded-2xl border border-[#e3ece6] bg-[#fafcfb] p-4 text-xs leading-6 text-slate-500">
            <p class="mb-2 text-[10px] font-bold uppercase tracking-wide text-[#7b9985]">Định mức áp dụng</p>
            <p v-if="hasValue(guide.dose_per_ha_min)">
              Định mức diện tích:
              <span class="font-semibold text-[#123d27]">{{ formatRange(guide.dose_per_ha_min, guide.dose_per_ha_max) }} {{ guide.dose_unit }}/ha.</span>
            </p>
            <p v-if="hasValue(guide.dose_per_liter_min)">
              Định mức pha:
              <span class="font-semibold text-[#123d27]">{{ formatRange(guide.dose_per_liter_min, guide.dose_per_liter_max) }} {{ guide.dose_unit }}/lít nước.</span>
            </p>
            <p v-if="hasValue(guide.water_l_per_ha_min)">
              Lượng nước:
              <span class="font-semibold text-[#123d27]">{{ formatRange(guide.water_l_per_ha_min, guide.water_l_per_ha_max) }} lít/ha.</span>
            </p>
          </div>
        </div>

        <div class="mt-4" aria-live="polite" aria-atomic="true">
          <div v-if="result.kind === 'result'" class="calculator-result relative overflow-hidden rounded-3xl bg-[#07532b] p-5 text-white sm:p-6">
            <Icon icon="mdi:leaf" class="pointer-events-none absolute -right-3 -top-4 text-8xl text-white/5" aria-hidden="true" />
            <div class="relative">
              <p class="text-xs font-semibold text-white/70">Lượng sản phẩm cho một lần sử dụng</p>
              <strong class="mt-2 block break-words text-2xl font-bold leading-tight text-[#ffd326] sm:text-3xl">
                {{ formatRange(result.min, result.max) }} {{ result.unit }}
              </strong>
              <p v-if="result.constraints.length > 1" class="mt-3 text-xs leading-6 text-white/70">
                Khoảng kết quả thỏa đồng thời định mức theo diện tích và lượng nước.
              </p>
              <div class="mt-4 space-y-2">
                <div v-for="item in result.constraints" :key="item.label" class="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 rounded-xl bg-white/10 px-3 py-2 text-xs leading-5">
                  <span class="text-white/70">{{ item.label }}</span>
                  <span class="font-semibold text-white">{{ formatRange(item.min, item.max) }} {{ result.unit }}</span>
                </div>
              </div>
              <p class="mt-4 border-t border-white/15 pt-3 text-[10px] leading-6 text-white/70">
                Kết quả hiển thị đến 6 chữ số thập phân. Đọc điều kiện áp dụng và nội dung nhãn bên dưới; không tự cộng hai liều hoặc nhân thành tổng cả vụ.
              </p>
            </div>
          </div>

          <div v-else :role="result.kind === 'error' ? 'alert' : 'status'"
            class="flex items-start gap-2.5 rounded-2xl border p-4 text-xs leading-6"
            :class="result.kind === 'error' ? 'border-red-100 bg-red-50 text-red-700' : 'border-[#dce9df] bg-[#edf5f0] text-slate-500'">
            <Icon :icon="result.kind === 'error' ? 'mdi:alert-circle-outline' : 'mdi:information-outline'" class="mt-0.5 shrink-0 text-lg" aria-hidden="true" />
            <p class="min-w-0 break-words">{{ result.message }}</p>
          </div>
        </div>
      </div>
    </section>

    <FarmPackageEstimate v-if="result.kind === 'result'" :key="guide.id" :result="result" :product="product" :variant-id="guide.variant_id"
      :loading="loading" :error="productError" :show-product-link="showProductLink" @retry="$emit('retry')" />
    <FarmGuideInstructions :guide="guide" />
  </div>
</template>

<style scoped>
.farm-calculator .calculator-title {
  color: #123d27;
  font-weight: 700;
}

.farm-calculator .calculator-input {
  display: block;
  width: 100%;
  min-width: 0;
  height: 2.75rem;
  margin-bottom: 0;
  border: 1px solid #e2e8f0;
  border-radius: 9999px;
  background-color: #fafcfb;
  padding: 0 1rem;
  color: #475569;
  font-size: 0.75rem;
  font-weight: 400;
  line-height: 1.25rem;
  outline: none;
  transition: border-color 150ms, background-color 150ms, box-shadow 150ms;
}

.farm-calculator select.calculator-input {
  background-color: white;
}

.farm-calculator .calculator-input:focus {
  border-color: #0a7139;
  background-color: white;
  box-shadow: 0 0 0 4px rgb(10 113 57 / 10%);
}

.farm-calculator :deep(button:enabled),
.farm-calculator :deep(a[href]),
.farm-calculator :deep(select:enabled),
.farm-calculator :deep(summary),
.farm-calculator :deep(input[type="checkbox"]:enabled),
.farm-calculator :deep(input[type="radio"]:enabled),
.farm-calculator :deep(label:has(input[type="checkbox"]:enabled)),
.farm-calculator :deep(label:has(input[type="radio"]:enabled)) {
  cursor: pointer;
}

.farm-calculator :deep(button:disabled),
.farm-calculator :deep(select:disabled),
.farm-calculator :deep(input:disabled),
.farm-calculator :deep(label:has(input[type="checkbox"]:disabled)),
.farm-calculator :deep(label:has(input[type="radio"]:disabled)) {
  cursor: not-allowed;
}
</style>