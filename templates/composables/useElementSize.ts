import { onMounted, onScopeDispose, ref, watch, type Ref } from "vue";

export interface UseElementSizeReturn {
  width: Readonly<Ref<number>>;
  height: Readonly<Ref<number>>;
}

export function useElementSize(
  target: Readonly<Ref<HTMLElement | null | undefined>>,
): UseElementSizeReturn {
  const width = ref(0);
  const height = ref(0);

  let observer: ResizeObserver | null = null;

  const observe = (el: HTMLElement | null | undefined) => {
    observer?.disconnect();

    if (!el) return;

    observer ??= new ResizeObserver(([entry]) => {
      if (!entry) return;

      width.value = entry.contentRect.width;
      height.value = entry.contentRect.height;
    });

    observer.observe(el);
  };

  onMounted(() => {
    watch(target, observe, { immediate: true, flush: "post" });
  });

  onScopeDispose(() => observer?.disconnect());

  return { width, height };
}
