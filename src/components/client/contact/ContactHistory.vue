<script setup>
import { useClientContactStore } from "@/stores/client/contactStore";
const store = useClientContactStore();
function date(value) { const d = new Date(value); return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString("vi-VN"); }
function pageTo(page) { if (!store.loading && page >= 1 && page <= store.meta.last_page) store.fetchContacts(page); }
const badge = (status) => ({ pending: "bg-amber-50 text-amber-700", resolved: "bg-green-50 text-green-700", rejected: "bg-red-50 text-red-600" }[status] || "bg-slate-100 text-slate-500");
</script>
<template>
    <section class="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <header class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 class="text-base font-bold text-[#123d27] sm:text-lg">Lịch sử liên hệ</h2>
                <p class="mt-1 text-xs text-slate-500">Chỉ hiển thị yêu cầu do bạn gửi.</p>
            </div><button type="button" :disabled="store.loading || store.submitting" @click="store.fetchContacts()"
                class="min-h-10 rounded-full border border-[#dce9df] bg-[#edf5f0] px-4 py-2 text-xs font-bold text-[#07532b] transition hover:bg-[#dcece2] focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2 disabled:opacity-50">Tải
                lại</button>
        </header>
        <label class="mt-5 flex flex-col gap-2 rounded-2xl border border-slate-100 bg-[#fafcfb] p-4 text-xs font-semibold text-slate-500 sm:flex-row sm:items-center sm:gap-3">Lọc trạng thái<select v-model="store.filters.status"
                :disabled="store.loading || store.submitting" @change="store.fetchContacts(1)"
                class="h-11 w-full rounded-full border border-slate-200 bg-white px-4 text-xs font-normal text-slate-600 outline-none transition focus:border-[#0a7139] focus:ring-4 focus:ring-[#0a7139]/10 disabled:opacity-50 sm:w-52">
                <option value="">Tất cả</option>
                <option value="pending">Chờ xử lý</option>
                <option value="resolved">Đã xử lý</option>
                <option value="rejected">Từ chối</option>
            </select></label>
        <p v-if="store.loading" role="status" class="mt-5 rounded-2xl border border-slate-100 bg-[#fafcfb] px-4 py-12 text-center text-xs leading-5 text-slate-400">Đang tải lịch sử...</p>
        <p v-else-if="store.listError" role="alert" class="mt-5 break-words rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700">{{
            store.listError }}</p>
        <p v-else-if="!store.contacts.length" class="mt-5 rounded-2xl border border-slate-100 bg-[#fafcfb] px-4 py-12 text-center text-xs leading-5 text-slate-400">Chưa có yêu cầu phù hợp.
        </p>
        <div v-else class="mt-5 space-y-3">
            <details v-for="contact in store.contacts" :key="contact.id"
                class="rounded-2xl border border-slate-200 bg-white p-4 transition open:border-[#b4d0bd] open:bg-[#fafcfb] hover:border-[#b4d0bd] sm:p-5">
                <summary class="cursor-pointer text-slate-400 marker:text-[#07532b]"><span class="ml-1 text-xs font-semibold text-[#07532b]">{{ contact.code
                }}</span><span class="ml-3 rounded-full px-2 py-1 text-[10px] font-bold"
                        :class="badge(contact.status)">{{ contact.status_label }}</span><strong
                        class="mt-3 block break-words text-sm font-bold leading-5 text-[#123d27]">{{ contact.subject }}</strong><span
                        class="mt-1 block text-xs text-slate-400">Gửi lúc {{ date(contact.created_at) }}</span>
                </summary>
                <p
                    class="mt-4 whitespace-pre-line break-words border-t border-slate-100 pt-4 text-xs leading-6 text-slate-600">
                    {{ contact.message }}</p>
                <p v-if="contact.processed_at" class="mt-3 text-xs text-slate-400">Kết thúc xử lý: {{
                    date(contact.processed_at) }}</p>
                <p v-if="contact.status === 'rejected'" class="mt-3 text-xs text-slate-500">Nếu cần làm rõ kết quả, vui
                    lòng gọi cửa hàng và cung cấp mã yêu cầu.</p>
            </details>
        </div>
        <nav v-if="!store.listError && store.meta.last_page > 1" aria-label="Phân trang lịch sử liên hệ"
            class="mt-5 flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500"><button type="button"
                :disabled="store.loading || store.meta.current_page <= 1" @click="pageTo(store.meta.current_page - 1)"
                class="min-h-10 rounded-full border border-[#dce9df] bg-[#edf5f0] px-4 py-2 font-semibold text-[#07532b] transition hover:bg-[#dcece2] focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2 disabled:opacity-40">Trước</button><span>{{ store.meta.current_page
                }} / {{ store.meta.last_page }}</span><button type="button"
                :disabled="store.loading || store.meta.current_page >= store.meta.last_page"
                @click="pageTo(store.meta.current_page + 1)"
                class="min-h-10 rounded-full border border-[#dce9df] bg-[#edf5f0] px-4 py-2 font-semibold text-[#07532b] transition hover:bg-[#dcece2] focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2 disabled:opacity-40">Sau</button></nav>
    </section>
</template>