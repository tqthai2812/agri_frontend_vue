import { computed, onBeforeUnmount, reactive, ref, watch } from "vue";
import { guideContextActive } from "@/utils/farmGuideLabels";
import FarmService from "@/services/shared/farmUtility.service";
import { apiError } from "@/utils/farmApi";

const sameId = (a, b) => a != null && b != null && String(a) === String(b);
const active = (value) => value === true || value === 1 || value === "1";
const cancelled = (cause) =>
  cause?.code === "ERR_CANCELED" || cause?.name === "AbortError";

export function useProductUsageModal(getProductId, getVariantId) {
  const search = ref("");
  const guides = ref([]);
  const meta = reactive({ current_page: 1, last_page: 1, total: 0 });
  const selectedId = ref("");
  const selectedGuide = ref(null);
  const loadingList = ref(false);
  const loadingGuide = ref(false);
  const listError = ref("");
  const guideError = ref("");
  const busy = computed(() => loadingList.value || loadingGuide.value);

  let listController,
    guideController,
    listVersion = 0,
    guideVersion = 0,
    timer,
    disposed = false,
    resettingSearch = false;

  function contextNow() {
    return { productId: getProductId(), variantId: getVariantId() };
  }

  function contextCurrent(context) {
    return (
      sameId(context.productId, getProductId()) &&
      sameId(context.variantId, getVariantId())
    );
  }

  function belongsToVariant(guide, context) {
    return (
      sameId(guide?.variant_id, context.variantId) &&
      sameId(guide?.variant?.product_id, context.productId)
    );
  }

  function clearGuide() {
    guideVersion++;
    guideController?.abort();
    selectedId.value = "";
    selectedGuide.value = null;
    guideError.value = "";
    loadingGuide.value = false;
  }

  async function selectGuide(value) {
    if (disposed) return;
    // A second event for the same pending selection need not restart its request.
    if (value && sameId(value, selectedId.value) && loadingGuide.value) return;

    clearGuide();
    if (!value) return;
    const context = contextNow();
    if (!context.productId || !context.variantId) {
      guideError.value = "Vui lòng chọn biến thể sản phẩm trước khi xem hướng dẫn.";
      return;
    }
    selectedId.value = String(value);
    guideController = new AbortController();
    const controller = guideController;
    const requestId = ++guideVersion;
    loadingGuide.value = true;

    try {
      const response = await FarmService.publicGuide(value, controller.signal);
      if (disposed || requestId !== guideVersion || !contextCurrent(context)) return;
      const guide = response.data?.data;
      if (
        !guide?.id ||
        !sameId(guide.id, value) ||
        !belongsToVariant(guide, context) ||
        !active(guide.is_active) ||
        !active(guide.crop?.is_active) ||
        !active(guide.variant?.product?.is_show) ||
        !guideContextActive(guide)
      ) {
        throw new Error(
          "Hướng dẫn không thuộc biến thể đang chọn hoặc đã bị ẩn. Hãy tải lại danh sách.",
        );
      }
      selectedGuide.value = guide;
    } catch (cause) {
      if (
        disposed ||
        requestId !== guideVersion ||
        !contextCurrent(context) ||
        cancelled(cause)
      ) return;
      guideError.value = apiError(cause, "Không tải được hướng dẫn. Vui lòng thử lại.");
    } finally {
      if (!disposed && requestId === guideVersion && contextCurrent(context)) {
        loadingGuide.value = false;
      }
    }
  }

  async function load(page = 1) {
    if (disposed) return;
    clearTimeout(timer);
    listController?.abort();
    const requestId = ++listVersion;
    const context = contextNow();
    const requestedPage = Math.max(1, Math.trunc(Number(page)) || 1);
    listError.value = "";

    if (!context.productId || !context.variantId) {
      clearGuide();
      guides.value = [];
      Object.assign(meta, { current_page: 1, last_page: 1, total: 0 });
      listError.value = "Vui lòng chọn biến thể sản phẩm trước khi xem hướng dẫn.";
      loadingList.value = false;
      return;
    }

    listController = new AbortController();
    const controller = listController;
    loadingList.value = true;
    try {
      const response = await FarmService.publicGuides(
        {
          product_id: context.productId,
          variant_id: context.variantId,
          search: search.value.trim(),
          page: requestedPage,
          per_page: 24,
        },
        controller.signal,
      );
      if (disposed || requestId !== listVersion || !contextCurrent(context)) return;
      const data = response.data?.data;
      if (
        !Array.isArray(data) ||
        data.some((guide) => !belongsToVariant(guide, context))
      ) {
        throw new Error("Danh sách hướng dẫn không khớp biến thể đang chọn.");
      }

      guides.value = data;
      const nextMeta = response.data?.meta || {};
      Object.assign(meta, {
        current_page: Math.max(1, Number(nextMeta.current_page) || requestedPage),
        last_page: Math.max(1, Number(nextMeta.last_page) || 1),
        total: Math.max(0, Number(nextMeta.total) || 0),
      });

      // Keep calculator inputs if the selected guide remains in these results.
      const selectionPresent = data.some((guide) => sameId(guide.id, selectedId.value));
      if (!selectionPresent) clearGuide();

      if (
        meta.total === 1 &&
        data.length === 1 &&
        !(sameId(selectedId.value, data[0].id) && (selectedGuide.value || loadingGuide.value))
      ) {
        // The list is ready; its loading flag must not wait for the detail request.
        void selectGuide(data[0].id);
      }
    } catch (cause) {
      if (
        disposed ||
        requestId !== listVersion ||
        !contextCurrent(context) ||
        cancelled(cause)
      ) return;
      listError.value = apiError(cause, "Không tải được danh sách hướng dẫn.");
    } finally {
      if (!disposed && requestId === listVersion && contextCurrent(context)) {
        loadingList.value = false;
      }
    }
  }

  function scheduleLoad() {
    if (disposed || resettingSearch) return;
    clearTimeout(timer);
    listController?.abort();
    listVersion++;
    listError.value = "";
    // Preserve the current content during the debounce and list refresh.
    loadingList.value = true;
    timer = setTimeout(() => { void load(1); }, 300);
  }

  // Synchronous search watching lets a context reset suppress its own debounce.
  watch(search, (value, previous) => {
    if (value.trim() !== previous.trim()) scheduleLoad();
  }, { flush: "sync" });

  watch([getProductId, getVariantId], () => {
    clearTimeout(timer);
    listController?.abort();
    listVersion++;
    clearGuide();
    guides.value = [];
    Object.assign(meta, { current_page: 1, last_page: 1, total: 0 });
    resettingSearch = true;
    search.value = "";
    resettingSearch = false;
    void load(1);
  }, { immediate: true });

  onBeforeUnmount(() => {
    disposed = true;
    listVersion++;
    guideVersion++;
    clearTimeout(timer);
    listController?.abort();
    guideController?.abort();
  });

  return {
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
  };
}