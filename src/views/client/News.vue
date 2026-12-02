<script setup>
import { computed, ref, onMounted } from "vue";
import { Icon } from "@iconify/vue";
import { newsApi, errorText, dateText } from "@/services/newsStudio.service";

const rows = ref([]),
    topics = ref([]),
    meta = ref({}),
    search = ref(""),
    tag = ref(""),
    sort = ref("latest"),
    busy = ref(false),
    error = ref("");

const currentPage = computed(() => Math.max(1, Number(meta.value.current_page) || 1));
const lastPage = computed(() => Math.max(1, Number(meta.value.last_page) || 1));

let seq = 0;

async function load(page = 1) {
    const token = ++seq;
    busy.value = true;
    error.value = "";
    try {
        const r = await newsApi.get("/api/v1/public/news", {
            page,
            search: search.value,
            tag: tag.value,
            sort: sort.value,
            per_page: 9,
        });
        if (token === seq) {
            rows.value = r.data;
            meta.value = r;
        }
    } catch (e) {
        if (token === seq) error.value = errorText(e);
    } finally {
        if (token === seq) busy.value = false;
    }
}

onMounted(async () => {
    load();
    try {
        topics.value = (await newsApi.get("/api/v1/news-topics")).data;
    } catch {
        topics.value = [];
    }
});
</script>

<template>
    <div class="news-page min-h-[70vh] bg-[#f6f8f6] font-sans text-slate-800">
        <div class="border-b border-slate-100 bg-white">
            <div class="mx-auto max-w-[1320px] px-4 py-4 sm:px-6 lg:px-8">
                <nav class="flex items-center gap-2 text-xs text-slate-400" aria-label="Breadcrumb">
                    <RouterLink to="/" class="transition hover:text-[#07532b]">Trang chủ</RouterLink>
                    <Icon icon="mdi:chevron-right" aria-hidden="true" />
                    <span aria-current="page" class="font-semibold text-[#174e31]">Tin tức</span>
                </nav>
            </div>
        </div>

        <main class="mx-auto max-w-[1320px] px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
            <section class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#064b26] via-[#075a2d] to-[#0a7139] px-5 py-7 text-white shadow-[0_18px_50px_rgba(6,75,38,0.18)] sm:px-8 sm:py-9">
                <div class="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[#ffd326]/12" aria-hidden="true"></div>
                <div class="pointer-events-none absolute -bottom-20 right-32 size-44 rounded-full bg-white/5" aria-hidden="true"></div>
                <Icon icon="mdi:leaf" class="pointer-events-none absolute right-8 top-1/2 hidden -translate-y-1/2 text-[120px] text-white/5 md:block" aria-hidden="true" />

                <div class="relative flex items-start gap-4 sm:items-center">
                    <span class="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/12 text-[#ffd326] ring-1 ring-white/15 sm:size-16">
                        <Icon icon="mdi:newspaper-variant-outline" class="text-3xl sm:text-4xl" aria-hidden="true" />
                    </span>
                    <div>
                        <p class="text-[10px] font-bold uppercase tracking-[0.2em] text-[#ffd326]">Kiến thức nhà nông</p>
                        <h1 class="mt-1 text-2xl font-bold sm:text-3xl">Hiểu cây trồng. Vững vàng mỗi mùa vụ.</h1>
                        <p class="mt-2 max-w-xl text-xs leading-5 text-white/65">
                            Kinh nghiệm canh tác, chăm sóc và những câu chuyện từ đồng ruộng.
                        </p>
                    </div>
                </div>
            </section>

            <section class="mt-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5" aria-label="Tìm kiếm và lọc bài viết">
                <form class="grid gap-3 lg:grid-cols-[minmax(240px,1fr)_210px_190px_auto]" @submit.prevent="load()">
                    <div class="relative">
                        <label for="news-search" class="sr-only">Tìm kiếm bài viết</label>
                        <Icon icon="mdi:magnify" class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-400" aria-hidden="true" />
                        <input id="news-search" v-model="search" type="search" placeholder="Tìm kiến thức bạn quan tâm…"
                            class="h-11 w-full rounded-full border border-slate-200 bg-[#fafcfb] pl-11 pr-10 text-xs outline-none transition focus:border-[#0a7139] focus:bg-white focus:ring-4 focus:ring-[#0a7139]/10" />
                    </div>

                    <div>
                        <label for="news-topic" class="sr-only">Chủ đề bài viết</label>
                        <select id="news-topic" v-model="tag" class="h-11 w-full rounded-full border border-slate-200 bg-white px-4 text-xs text-slate-600 outline-none transition focus:border-[#0a7139] focus:ring-4 focus:ring-[#0a7139]/10" @change="load()">
                            <option value="">Tất cả chủ đề</option>
                            <option v-for="t in topics" :key="t.id" :value="t.tag_name">{{ t.tag_name }}</option>
                        </select>
                    </div>

                    <div>
                        <label for="news-sort" class="sr-only">Sắp xếp bài viết</label>
                        <select id="news-sort" v-model="sort" class="h-11 w-full rounded-full border border-slate-200 bg-white px-4 text-xs text-slate-600 outline-none transition focus:border-[#0a7139] focus:ring-4 focus:ring-[#0a7139]/10" @change="load()">
                            <option value="latest">Mới nhất</option>
                            <option value="popular">Đọc nhiều</option>
                            <option value="comments">Nhiều bình luận</option>
                        </select>
                    </div>

                    <button type="submit" :disabled="busy"
                        class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#07532b] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#064522] focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2 disabled:opacity-50">
                        <Icon :icon="busy ? 'mdi:loading' : 'mdi:magnify'" class="text-lg"
                            :class="{ 'animate-spin motion-reduce:animate-none': busy }" aria-hidden="true" />
                        {{ busy ? "Đang tìm..." : "Tìm kiếm" }}
                    </button>
                </form>

                <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
                    <p class="flex items-center gap-2 font-semibold text-[#123d27]">
                        <Icon icon="mdi:book-open-page-variant-outline" class="text-lg text-[#07532b]" aria-hidden="true" />
                        Khám phá kiến thức nhà nông
                    </p>
                    <p v-if="!busy && !error" role="status">
                        <span class="font-semibold text-[#07532b]">{{ rows.length }}</span> bài viết đang hiển thị
                        <template v-if="meta.total !== undefined && meta.total !== null"> / {{ meta.total }} bài viết</template>
                    </p>
                </div>
            </section>

            <section v-if="busy" role="status" class="mt-5 grid min-h-72 place-items-center rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div class="text-center">
                    <Icon icon="mdi:loading" class="mx-auto animate-spin text-5xl text-[#07532b] motion-reduce:animate-none" aria-hidden="true" />
                    <p class="mt-3 text-xs font-semibold text-slate-400">Đang tải bài viết…</p>
                </div>
            </section>

            <section v-else-if="error" role="alert" class="mt-5 rounded-3xl border border-red-100 bg-white px-5 py-12 text-center shadow-sm">
                <span class="mx-auto grid size-16 place-items-center rounded-full bg-red-50 text-red-500">
                    <Icon icon="mdi:alert-circle-outline" class="text-3xl" aria-hidden="true" />
                </span>
                <h2 class="mt-4 text-base font-bold text-[#123d27]">Chưa tải được bài viết</h2>
                <p class="mx-auto mt-2 max-w-md break-words text-xs leading-6 text-slate-500">{{ error }}</p>
                <button type="button" @click="load()"
                    class="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#dce9df] bg-[#edf5f0] px-5 py-2.5 text-xs font-bold text-[#07532b] transition hover:bg-[#dcece2] focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2">
                    <Icon icon="mdi:reload" class="text-lg" aria-hidden="true" />Thử lại
                </button>
            </section>

            <section v-else-if="rows.length" class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Danh sách bài viết">
                <article v-for="n in rows" :key="n.id"
                    class="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_7px_24px_rgba(6,75,38,0.055)] transition duration-300 hover:-translate-y-1 hover:border-[#b4d0bd] hover:shadow-[0_18px_42px_rgba(6,75,38,0.12)]">
                    <RouterLink :to="{ name: 'news-detail', params: { slug: n.slug } }"
                        class="flex h-full flex-col rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#07532b]">
                        <div class="relative overflow-hidden bg-[#f3f7f4]">
                            <img v-if="n.title_image_url" :src="n.title_image_url" :alt="n.title" loading="lazy"
                                class="h-56 w-full object-cover transition duration-500 group-hover:scale-105" />
                            <div v-else class="grid h-56 place-items-center text-[#7b9985]">
                                <div class="text-center">
                                    <Icon icon="mdi:leaf-circle-outline" class="mx-auto text-5xl" aria-hidden="true" />
                                    <p class="mt-2 text-xs font-semibold">Kiến thức nhà nông</p>
                                </div>
                            </div>
                            <span class="absolute bottom-3 left-3 max-w-[calc(100%_-_1.5rem)] truncate rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold text-[#07532b] shadow-sm">
                                {{ n.tags?.[0]?.tag_name || "Kiến thức" }}
                            </span>
                        </div>

                        <div class="flex flex-1 flex-col p-4 sm:p-5">
                            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] leading-5 text-slate-400">
                                <span class="inline-flex items-center gap-1.5">
                                    <Icon icon="mdi:calendar-outline" class="shrink-0 text-sm" aria-hidden="true" />{{ dateText(n.published_at) }}
                                </span>
                                <span class="inline-flex items-center gap-1.5">
                                    <Icon icon="mdi:clock-outline" class="shrink-0 text-sm" aria-hidden="true" />{{ n.reading_minutes }} phút đọc
                                </span>
                            </div>

                            <h2 class="mt-2 line-clamp-2 text-sm font-bold leading-6 text-[#123d27] transition group-hover:text-[#087239]">{{ n.title }}</h2>
                            <p class="mt-2 line-clamp-3 text-xs leading-6 text-slate-500">{{ n.subtitle || n.excerpt }}</p>

                            <div class="mt-auto pt-4">
                                <div class="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-[10px] text-slate-400">
                                    <span class="inline-flex items-center gap-1.5"><Icon icon="mdi:eye-outline" class="text-base" aria-hidden="true" />{{ n.views || 0 }} lượt xem</span>
                                    <span class="inline-flex items-center gap-1.5"><Icon icon="mdi:comment-outline" class="text-base" aria-hidden="true" />{{ n.comments_count || 0 }} bình luận</span>
                                </div>
                                <span class="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-[#edf5f0] px-4 py-2 text-xs font-bold text-[#07532b] transition group-hover:bg-[#07532b] group-hover:text-white">
                                    Đọc bài viết<Icon icon="mdi:arrow-right" class="text-base" aria-hidden="true" />
                                </span>
                            </div>
                        </div>
                    </RouterLink>
                </article>
            </section>

            <section v-else class="mt-5 rounded-3xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
                <span class="mx-auto grid size-20 place-items-center rounded-full bg-[#edf5f0] text-[#07532b]">
                    <Icon icon="mdi:magnify-close" class="text-4xl" aria-hidden="true" />
                </span>
                <h2 class="mt-5 text-base font-bold text-[#123d27]">Chưa tìm thấy bài viết phù hợp</h2>
                <p class="mt-1 text-xs leading-5 text-slate-400">Thử đổi từ khóa hoặc chọn lại chủ đề.</p>
                <button type="button" @click="search = ''; tag = ''; sort = 'latest'; load();"
                    class="mt-5 min-h-11 rounded-full border border-[#07532b] px-5 py-2.5 text-xs font-bold text-[#07532b] transition hover:bg-[#edf5f0] focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2">
                    Xóa bộ lọc
                </button>
            </section>

            <nav v-if="!busy && !error && rows.length && lastPage > 1" aria-label="Phân trang tin tức"
                class="mt-6 flex flex-wrap items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white px-4 py-4 text-xs shadow-sm sm:gap-4">
                <button type="button" :disabled="busy || currentPage <= 1" @click="load(currentPage - 1)"
                    class="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#dce9df] bg-[#edf5f0] px-4 py-2 font-semibold text-[#07532b] transition hover:bg-[#dcece2] focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2 disabled:opacity-40">
                    <Icon icon="mdi:chevron-left" class="text-lg" aria-hidden="true" />Trước
                </button>
                <span class="text-slate-400">Trang <strong class="font-semibold text-[#07532b]">{{ currentPage }}</strong> / {{ lastPage }}</span>
                <button type="button" :disabled="busy || currentPage >= lastPage" @click="load(currentPage + 1)"
                    class="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#dce9df] bg-[#edf5f0] px-4 py-2 font-semibold text-[#07532b] transition hover:bg-[#dcece2] focus-visible:ring-2 focus-visible:ring-[#07532b] focus-visible:ring-offset-2 disabled:opacity-40">
                    Sau<Icon icon="mdi:chevron-right" class="text-lg" aria-hidden="true" />
                </button>
            </nav>
        </main>
    </div>
</template>

<style scoped>
.news-page :deep(button:enabled),
.news-page :deep(a[href]),
.news-page :deep(select:enabled),
.news-page :deep(input[type="checkbox"]:enabled) {
    cursor: pointer;
}

.news-page :deep(button:disabled),
.news-page :deep(select:disabled),
.news-page :deep(input:disabled) {
    cursor: not-allowed;
}
</style>