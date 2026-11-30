<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { Icon } from "@iconify/vue";
import VoucherList from "@/components/client/vouchers/VoucherList.vue";

const props = defineProps({
    currentCode: { type: String, default: "" },
    busy: { type: Boolean, default: false },
    canApply: { type: Boolean, default: false },
    error: { type: String, default: "" },
    fetchPage: { type: Function, required: true },
    refreshKey: { type: Number, default: 0 },
});

const emit = defineEmits(["close", "apply", "edit"]);

const dialog = ref(null);
const voucherResults = ref(null);
const draftCode = ref(props.currentCode);
const code = computed(() => draftCode.value.trim().toUpperCase());

const currency = new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
});

function formatDate(value) {
    return String(value).split("-").reverse().join("/");
}

function selectVoucher(voucher) {
    if (props.busy || !props.canApply || !voucher.can_apply) return;
    emit("apply", voucher.discount_code.trim().toUpperCase(), true);
}

function resetResultsScroll() {
    if (voucherResults.value) voucherResults.value.scrollTop = 0;
}

function requestClose() {
    if (!props.busy) emit("close");
}

function confirm() {
    if (!props.busy && props.canApply && code.value) {
        emit("apply", code.value);
    }
}

onMounted(() => dialog.value.showModal());
onBeforeUnmount(() => dialog.value?.close());
</script>

<template>
    <Teleport to="body">
        <dialog ref="dialog" class="voucher-dialog bg-white font-sans text-slate-800"
            aria-labelledby="checkout-voucher-title" aria-describedby="checkout-voucher-help"
            @cancel.prevent="requestClose" @click.self="requestClose">
            <form class="voucher-form flex flex-col" @submit.prevent="confirm">
                <header class="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div class="flex items-center gap-3">
                        <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#edf5f0] text-[#07532b]">
                            <Icon icon="mdi:ticket-percent-outline" class="text-2xl" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 id="checkout-voucher-title" class="text-lg font-extrabold text-[#123d27]">
                                Chọn voucher
                            </h2>
                            <p id="checkout-voucher-help" class="text-xs text-slate-500">
                                Mỗi đơn hàng áp dụng 1 voucher.
                            </p>
                        </div>
                    </div>
                    <button type="button" autofocus aria-label="Đóng cửa sổ voucher" :disabled="busy"
                        class="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed"
                        @click="requestClose">
                        <Icon icon="mdi:close" class="text-xl" />
                    </button>
                </header>

                <div class="shrink-0 border-b border-slate-100 px-5 py-4 sm:px-6">
                    <label for="checkout-voucher-code" class="mb-1.5 block text-sm font-semibold text-[#123d27]">
                        Mã voucher
                    </label>
                    <input id="checkout-voucher-code" v-model="draftCode" type="text" maxlength="255"
                        autocomplete="off" :spellcheck="false" :disabled="busy" placeholder="Nhập mã hoặc chọn bên dưới"
                        class="h-11 w-full rounded-xl border border-[#c9dbcf] px-3 text-sm uppercase outline-none placeholder:normal-case focus:border-[#0a7139] focus:ring-2 focus:ring-[#b9d9c6]"
                        @input="emit('edit')" />
                </div>

                <div ref="voucherResults" class="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f7f9f7] px-5 py-4 sm:px-6">
                    <VoucherList selectable :disabled="busy" :fetch-page="fetchPage" :refresh-key="refreshKey"
                        @loaded="resetResultsScroll">
                        <template #voucher="{ voucher }">
                            <button type="button" :disabled="busy || !canApply || !voucher.can_apply"
                                :aria-label="canApply && voucher.can_apply ? `Chọn mã ${voucher.discount_code}` : `Mã ${voucher.discount_code} không khả dụng`"
                                class="grid w-full grid-cols-[4.25rem_minmax(0,1fr)_auto] items-stretch rounded-2xl border text-left shadow-sm transition disabled:cursor-not-allowed sm:grid-cols-[5.5rem_minmax(0,1fr)_auto]"
                                :class="!canApply || !voucher.can_apply
                                    ? 'border-slate-200 bg-slate-50'
                                    : currentCode === voucher.discount_code
                                        ? 'border-[#0a7139] bg-white ring-1 ring-[#0a7139]'
                                        : 'border-slate-200 bg-white hover:border-[#9bc2aa]'"
                                @click="selectVoucher(voucher)">
                                <span class="voucher-stub relative flex flex-col items-center justify-center gap-1 rounded-l-[15px] border-r border-dashed py-3 pl-1"
                                    :class="!canApply || !voucher.can_apply
                                        ? 'border-slate-300 bg-slate-200 text-slate-600'
                                        : voucher.discount_scope === 'lot'
                                            ? 'border-[#e5cc87] bg-[#f8edca] text-[#6b4d09]'
                                            : 'border-[#9bc2aa] bg-[#e0efe5] text-[#07532b]'">
                                    <strong class="text-xl font-extrabold sm:text-2xl">−{{ voucher.discount_percent }}%</strong>
                                    <span class="text-[11px] font-semibold">
                                        {{ voucher.discount_scope === "lot" ? "Xả kho" : "Toàn sàn" }}
                                    </span>
                                </span>
                                <span class="min-w-0 space-y-1.5 px-3 py-3 sm:px-4">
                                    <strong class="block break-words text-sm font-bold leading-5 text-[#123d27]">
                                        {{ voucher.discount_description || voucher.discount_code }}
                                    </strong>
                                    <span class="block break-all text-xs font-semibold text-[#18623a]">
                                        {{ voucher.discount_code }}
                                    </span>
                                    <span class="block text-xs leading-5 text-slate-600">
                                        Giảm tối đa {{ currency.format(voucher.max_discount_amount) }}
                                        <template v-if="Number(voucher.min_order_value) > 0">
                                            · {{ voucher.discount_scope === "lot" ? "Tiền hàng từ lô áp dụng từ" : "Đơn từ" }}
                                            {{ currency.format(voucher.min_order_value) }}
                                        </template>
                                    </span>
                                    <span v-if="voucher.lot" class="block break-words text-xs leading-5 text-[#775615]">
                                        {{ voucher.lot.product_name }} · SKU {{ voucher.lot.sku }} · Lô {{ voucher.lot.lot_code }}
                                    </span>
                                    <span v-if="voucher.expire_date" class="block text-xs text-slate-500">
                                        Hạn dùng {{ formatDate(voucher.expire_date) }}
                                    </span>
                                    <span v-if="voucher.unavailable_reason" class="block break-words text-xs leading-5 text-slate-700">
                                        {{ voucher.unavailable_reason }}
                                    </span>
                                </span>
                                <span class="mr-2 self-center rounded-lg px-2 py-1.5 text-center text-xs font-semibold sm:mr-4"
                                    :class="canApply && voucher.can_apply ? 'bg-[#edf5f0] text-[#07532b]' : 'bg-slate-200 text-slate-700'">
                                    {{ !canApply || !voucher.can_apply ? "Không khả dụng" : currentCode === voucher.discount_code ? "Đang áp dụng" : "Chọn mã" }}
                                </span>
                            </button>
                        </template>
                    </VoucherList>
                </div>

                <footer class="shrink-0 space-y-3 border-t border-slate-100 px-5 py-4 sm:px-6">
                    <p v-if="error" role="alert"
                        class="break-words rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
                        {{ error }}
                    </p>
                    <p v-else-if="!canApply" class="text-xs text-slate-600">
                        Chọn địa chỉ nhận hàng hợp lệ và phương thức giao hàng để áp dụng voucher.
                    </p>
                    <div class="flex justify-end gap-2.5">
                        <button type="button" :disabled="busy"
                            class="h-11 cursor-pointer rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed"
                            @click="requestClose">
                            Quay lại
                        </button>
                        <button type="submit" :disabled="busy || !canApply || !code"
                            class="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#07532b] px-4 text-sm font-bold text-white hover:bg-[#0a6837] disabled:cursor-not-allowed disabled:bg-[#7a9485]">
                            <Icon v-if="busy" icon="mdi:loading" class="animate-spin text-lg" aria-hidden="true" />
                            {{ busy ? "Đang kiểm tra…" : "Áp dụng voucher" }}
                        </button>
                    </div>
                </footer>
            </form>
        </dialog>
    </Teleport>
</template>

<style scoped>
.voucher-dialog {
    position: fixed;
    inset: 0;
    width: min(calc(100% - 2rem), 38rem);
    max-width: none;
    max-height: none;
    margin: auto;
    padding: 0;
    overflow: hidden;
    border: 0;
    border-radius: 1.5rem;
    box-shadow: 0 25px 80px rgb(10 34 21 / 25%);
}

.voucher-dialog::backdrop {
    background: rgb(12 32 21 / 52%);
}

.voucher-form {
    max-height: min(46rem, calc(100dvh - 2rem));
}

.voucher-form :deep(button:enabled) {
    cursor: pointer;
}

.voucher-stub::before {
    position: absolute;
    inset: 0 auto 0 0;
    width: 0.35rem;
    background: radial-gradient(circle at 0 50%, white 0.19rem, transparent 0.21rem)
        0 0 / 0.35rem 0.75rem repeat-y;
    content: "";
}

@media (max-width: 639px) {
    .voucher-dialog {
        inset: auto 0 0;
        width: 100%;
        margin: 0;
        border-radius: 1.5rem 1.5rem 0 0;
    }

    .voucher-form {
        max-height: calc(100dvh - 1rem);
        padding-bottom: env(safe-area-inset-bottom);
    }
}
</style>