<script setup>
import { onBeforeUnmount, ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import { useAuthStore } from "@/stores/shared/authStore";
import { useClientContactStore } from "@/stores/client/contactStore";
import ContactInfo from "@/components/client/contact/ContactInfo.vue";
import ContactForm from "@/components/client/contact/ContactForm.vue";
import ContactFaq from "@/components/client/contact/ContactFaq.vue";
import ContactHistory from "@/components/client/contact/ContactHistory.vue";
const authStore = useAuthStore(), store = useClientContactStore();
const toast = ref("");
let timer;
const mapsUrl = "https://www.google.com/maps/search/?api=1&query=30%2F4%20H%C6%B0ng%20L%E1%BB%A3i%20Ninh%20Ki%E1%BB%81u%20C%E1%BA%A7n%20Th%C6%A1";
function handleSubmitted(contact) {
    toast.value = `Yêu cầu ${contact.code} đã được tiếp nhận.`;
    clearTimeout(timer); timer = setTimeout(() => { toast.value = ""; }, 4000);
}
watch([() => authStore.isAuthenticated, () => authStore.user?.id], () => {
    clearTimeout(timer); toast.value = ""; store.reset();
    if (authStore.isAuthenticated && authStore.user?.id) store.fetchContacts(1);
}, { immediate: true, flush: "sync" });
onBeforeUnmount(() => { clearTimeout(timer); store.reset(); });
</script>
<template>
    <div class="contact-page min-h-[70vh] bg-[#f6f8f6] font-sans text-slate-800">
        <div class="border-b border-slate-100 bg-white">
            <div class="mx-auto max-w-[1320px] px-4 py-4 sm:px-6 lg:px-8">
                <nav class="flex items-center gap-2 text-xs text-slate-400" aria-label="Breadcrumb">
                    <RouterLink to="/" class="transition hover:text-[#07532b]">Trang chủ</RouterLink>
                    <Icon icon="mdi:chevron-right" aria-hidden="true" />
                    <span aria-current="page" class="font-semibold text-[#174e31]">Liên hệ</span>
                </nav>
            </div>
        </div>

        <main class="mx-auto max-w-[1320px] space-y-6 px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
            <section class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064b26] via-[#075a2d] to-[#0a7139] px-5 py-7 text-white shadow-[0_18px_50px_rgba(6,75,38,0.18)] sm:px-8 sm:py-9">
                <div class="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[#ffd326]/12" aria-hidden="true"></div>
                <div class="pointer-events-none absolute -bottom-20 right-32 size-44 rounded-full bg-white/5" aria-hidden="true"></div>
                <Icon icon="mdi:leaf" class="pointer-events-none absolute right-8 top-1/2 hidden -translate-y-1/2 text-[120px] text-white/5 md:block" aria-hidden="true" />

                <div class="relative flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    <div class="flex items-start gap-4 sm:items-center">
                        <span class="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/12 text-[#ffd326] ring-1 ring-white/15 sm:size-16">
                            <Icon icon="mdi:message-text-outline" class="text-3xl sm:text-4xl" aria-hidden="true" />
                        </span>
                        <div>
                            <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ffd326]">NFarmHouse luôn lắng nghe</p>
                            <h1 class="mt-1 text-2xl font-bold sm:text-3xl">Liên hệ</h1>
                            <p class="mt-2 max-w-xl text-xs leading-5 text-white/65">
                                Tư vấn vật tư nông nghiệp, hỗ trợ đơn hàng và thanh toán.
                                Gửi yêu cầu để cửa hàng liên hệ lại qua thông tin tài khoản của bạn.
                            </p>
                        </div>
                    </div>

                    <div class="flex shrink-0 flex-wrap gap-2.5">
                        <a href="tel:+84334745378" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#ffd326] px-5 py-2.5 text-xs font-bold text-[#07532b] transition hover:bg-[#ffdf60] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07532b]">
                            <Icon icon="mdi:phone-outline" class="text-lg" aria-hidden="true" />Gọi tư vấn
                        </a>
                        <a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=nfarmhouse%40gmail.com" target="_blank" rel="noopener noreferrer"
                            class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07532b]">
                            <Icon icon="mdi:email-outline" class="text-lg" aria-hidden="true" />Soạn email trong Gmail
                        </a>
                    </div>
                </div>
            </section>

            <div class="grid items-start gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-6">
                <ContactInfo />
                <ContactForm @submitted="handleSubmitted" />
            </div>

            <ContactHistory v-if="authStore.isAuthenticated" />

            <section class="flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div class="flex items-start gap-3">
                    <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#edf5f0] text-[#07532b]">
                        <Icon icon="mdi:map-marker-outline" class="text-2xl" aria-hidden="true" />
                    </span>
                    <div>
                        <h2 class="text-base font-bold text-[#123d27] sm:text-lg">Ghé thăm cửa hàng</h2>
                        <p class="mt-2 text-xs leading-5 text-slate-500">30/4, phường Hưng Lợi, quận Ninh Kiều, Cần Thơ.</p>
                    </div>
                </div>
                <a :href="mapsUrl" target="_blank" rel="noopener noreferrer"
                    class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#dce9df] bg-[#edf5f0] px-5 py-2.5 text-xs font-bold text-[#07532b] transition hover:bg-[#dcece2] focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2">
                    Mở Google Maps<Icon icon="mdi:open-in-new" class="text-base" aria-hidden="true" />
                </a>
            </section>

            <ContactFaq />
        </main>

        <Transition enter-active-class="transition duration-200" enter-from-class="-translate-y-2 opacity-0"
            leave-active-class="transition duration-150" leave-to-class="-translate-y-2 opacity-0">
            <div v-if="toast" role="status"
                class="fixed right-4 top-24 z-[80] flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-2xl border border-emerald-100 bg-white px-4 py-3 text-xs font-semibold text-emerald-700 shadow-xl sm:right-6 sm:max-w-sm">
                <Icon icon="mdi:check-circle-outline" class="shrink-0 text-xl" aria-hidden="true" />
                <span class="min-w-0 break-words leading-5">{{ toast }}</span>
                <button type="button" aria-label="Đóng thông báo" @click="toast = ''"
                    class="shrink-0 rounded-full text-slate-400 transition hover:text-[#07532b] focus-visible:ring-2 focus-visible:ring-[#07532b]">
                    <Icon icon="mdi:close" class="text-lg" aria-hidden="true" />
                </button>
            </div>
        </Transition>
    </div>
</template>

<style scoped>
.contact-page :deep(button:enabled),
.contact-page :deep(a[href]),
.contact-page :deep(select:enabled),
.contact-page :deep(summary),
.contact-page :deep(input[type="checkbox"]:enabled),
.contact-page :deep(label:has(input[type="checkbox"]:enabled)) {
    cursor: pointer;
}

.contact-page :deep(button:disabled),
.contact-page :deep(select:disabled),
.contact-page :deep(input:disabled),
.contact-page :deep(textarea:disabled),
.contact-page :deep(label:has(input[type="checkbox"]:disabled)) {
    cursor: not-allowed;
}

.contact-page :deep(summary:focus-visible) {
    outline: 2px solid #07532b;
    outline-offset: 4px;
    border-radius: 0.5rem;
}
</style>