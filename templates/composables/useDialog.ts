import {
  computed,
  onMounted,
  ref,
  toValue,
  useId,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";
import { useDismissableLayer } from "./useDismissableLayer";
import { useFocusScope } from "./useFocusScope";
import { getOverlaysAbove, hasOpenOverlayAbove } from "./useNestedOverlays";
import { OVERLAY_ATTR, useModalLayer } from "./useOverlayLayer";
import { useScrollLock } from "./useScrollLock";

type MaybeElement = HTMLElement | null | undefined;

export interface UseDialogOptions {
  open: Ref<boolean | undefined>;
  content: Readonly<Ref<MaybeElement>>;
  dismissible?: MaybeRefOrGetter<boolean | undefined>;
  onPointerDownOutside?: (event: PointerEvent) => void;
}

export interface UseDialogReturn {
  layerId: number;
  zIndex: ComputedRef<number>;
  isOpen: ComputedRef<boolean>;
  titleId: string;
  descriptionId: string;
  close: () => void;
  onExitComplete: () => void;
}

const isOnScrollbar = ({ target, clientX, clientY }: PointerEvent): boolean => {
  if (!(target instanceof HTMLElement)) return false;

  const isScrollable =
    target.scrollHeight > target.clientHeight ||
    target.scrollWidth > target.clientWidth;

  if (!isScrollable) return false;

  const rect = target.getBoundingClientRect();
  const x = clientX - rect.left - target.clientLeft;
  const y = clientY - rect.top - target.clientTop;

  return x < 0 || y < 0 || x >= target.clientWidth || y >= target.clientHeight;
};

const markClosed = (content: HTMLElement) => {
  const overlay = content.closest<HTMLElement>(`[${OVERLAY_ATTR}]`);

  content.dataset.state = "closed";

  if (!overlay) return;

  overlay.dataset.state = "closed";
  overlay.style.pointerEvents = "none";
};

export function useDialog(options: UseDialogOptions): UseDialogReturn {
  const layer = useModalLayer();
  const titleId = useId();
  const descriptionId = useId();

  const isOpen = computed(() => Boolean(options.open.value));

  const close = () => {
    options.open.value = false;
  };

  const dismiss = () => {
    if (toValue(options.dismissible) === false) return;

    close();
  };

  const isScrollLocked = ref(isOpen.value);

  const onExitComplete = () => {
    isScrollLocked.value = isOpen.value;
  };

  const syncLayer = (open: boolean) => {
    if (!open) {
      layer.close();

      if (options.content.value) markClosed(options.content.value);
      else isScrollLocked.value = false;

      return;
    }

    isScrollLocked.value = true;
    layer.open();
  };

  onMounted(() => {
    if (isOpen.value) syncLayer(true);
  });

  watch(isOpen, syncLayer);

  useScrollLock(isScrollLocked);

  useFocusScope(options.content, {
    enabled: isOpen,
    trap: true,
  });

  useDismissableLayer({
    enabled: isOpen,
    isTop: () =>
      layer.isTopModal.value &&
      !hasOpenOverlayAbove(layer.zIndex.value, options.content.value),
    elements: () => [
      options.content.value,
      ...getOverlaysAbove(layer.zIndex.value, options.content.value),
    ],
    onEscape: dismiss,
    onPointerDownOutside: (event) => {
      if (isOnScrollbar(event)) return;

      options.onPointerDownOutside?.(event);

      if (!event.defaultPrevented) dismiss();
    },
  });

  return {
    layerId: layer.id,
    zIndex: layer.zIndex,
    isOpen,
    titleId,
    descriptionId,
    close,
    onExitComplete,
  };
}
