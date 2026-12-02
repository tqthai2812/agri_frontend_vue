<script setup>
import { onBeforeUnmount, ref, watch } from "vue";
import { Icon } from "@iconify/vue";

const props = defineProps({
    modelValue: Boolean,
    message: { type: String, required: true },
    error: { type: String, default: "" },
    loading: Boolean,
});

const emit = defineEmits(["update:modelValue", "confirm", "cancel"]);
const dialog = ref(null);
let previousBodyOverflow = null;

function restoreScroll() {
    if (previousBodyOverflow === null) {
        return;
    }

    document.body.style.overflow = previousBodyOverflow;
    previousBodyOverflow = null;
}

watch([dialog, () => props.modelValue], ([element, isOpen]) => {
    if (!element || element.open === isOpen) {
        return;
    }

    if (isOpen) {
        element.showModal();
        previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
    } else {
        element.close();
        restoreScroll();
    }
}, { flush: "post" });

function cancel() {
    if (props.loading) {
        return;
    }

    emit("update:modelValue", false);
    emit("cancel");
}

function confirm() {
    if (!props.loading) {
        emit("confirm");
    }
}

onBeforeUnmount(() => {
    if (dialog.value?.open) {
        dialog.value.close();
    }

    restoreScroll();
});
</script>

<template>
    <Teleport to="body">
        <dialog ref="dialog" aria-labelledby="wishlist-remove-title" aria-describedby="wishlist-remove-message"
            class="fixed inset-0 m-auto overflow-y-auto rounded-3xl border border-[#dce9df] bg-white p-0 font-sans shadow-[0_24px_70px_rgba(7,83,43,0.22)]"
            @cancel.prevent="cancel">
            <div class="relative p-5 text-center sm:p-7">
                <button type="button" aria-label="Đóng hộp thoại" :disabled="loading" @click="cancel"
                    class="absolute right-3 top-3 grid size-9 cursor-pointer place-items-center rounded-full text-slate-500 transition hover:bg-[#edf5f0] hover:text-[#07532b] focus-visible:ring-2 focus-visible:ring-[#07532b] disabled:cursor-not-allowed disabled:opacity-50">
                    <Icon icon="mdi:close" class="text-xl" aria-hidden="true" />
                </button>

                <span class="mx-auto grid size-14 place-items-center rounded-full bg-[#edf5f0] text-[#07532b]">
                    <Icon icon="mdi:heart-remove-outline" class="text-3xl" aria-hidden="true" />
                </span>

                <h2 id="wishlist-remove-title" class="mt-4 text-lg font-bold text-[#123d27]">
                    Xóa khỏi danh sách yêu thích?
                </h2>

                <p id="wishlist-remove-message" class="mt-2 break-words text-sm leading-6 text-slate-600">
                    {{ message }}
                </p>

                <p v-if="error" role="alert"
                    class="mt-4 break-words rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-left text-xs leading-5 text-red-700">
                    {{ error }}
                </p>

                <div class="mt-6 grid grid-cols-2 gap-2.5">
                    <button type="button" autofocus :disabled="loading" @click="cancel"
                        class="min-h-11 cursor-pointer rounded-full border border-[#dce9df] bg-[#edf5f0] px-3 py-2.5 text-sm font-semibold text-[#07532b] transition hover:bg-[#dcece2] focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                        Giữ lại
                    </button>

                    <button type="button" :disabled="loading" @click="confirm"
                        class="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-red-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
                        <Icon v-if="loading" icon="mdi:loading" class="animate-spin text-lg motion-reduce:animate-none"
                            aria-hidden="true" />
                        {{ loading ? "Đang xóa..." : "Xóa sản phẩm" }}
                    </button>
                </div>
            </div>
        </dialog>
    </Teleport>
</template>

<style scoped>
dialog {
    width: min(26rem, calc(100% - 2rem));
    max-height: calc(100% - 2rem);
}

dialog::backdrop {
    background: rgb(12 37 25 / 45%);
    backdrop-filter: blur(2px);
}
</style>