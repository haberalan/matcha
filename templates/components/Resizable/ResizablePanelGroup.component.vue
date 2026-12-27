<template>
  <div
    v-bind="attrs"
    data-resizable-group
    :data-orientation="props.orientation"
    :class="
      resizablePanelGroupStyles(
        {
          orientation: props.orientation,
          dragging: draggingHandleId !== null,
        },
        rootClass,
      )
    "
    :style="rootStyle"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs, useLocale } from "~/composables";
  import {
    MATCHA_RESIZABLE_KEY,
    type MtResizableEntry,
    type MtResizableHandleState,
    type MtResizablePanelEntry,
  } from "./Resizable.context";
  import {
    adjustKeyboardDelta,
    createDefaultLayout,
    getHandleRange,
    isCollapsed,
    normalizeLayout,
    resizeAtHandle,
  } from "./Resizable.layout";
  import { resizablePanelGroupStyles } from "./Resizable.styles";
  import type {
    MtResizablePanelGroupProps,
    MtResizablePanelGroupSlots,
  } from "./Resizable.types";

  interface DragState {
    handleIndex: number;
    latestLayout: number[];
    pointerStart: number;
    startLayout: number[];
    availableSize: number;
  }

  const FILL_GROW = 100000;
  const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

  const props = withDefaults(defineProps<MtResizablePanelGroupProps>(), {
    orientation: "horizontal",
    keyboardStep: 10,
  });

  defineSlots<MtResizablePanelGroupSlots>();

  const sizes = defineModel<number[]>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const { dir } = useLocale();

  const storedLayout = props.storageKey
    ? useCookie<number[] | null>(props.storageKey, {
        maxAge: ONE_YEAR_IN_SECONDS,
        sameSite: "lax",
        path: "/",
      })
    : null;

  const entries = shallowRef<MtResizableEntry[]>([]);
  const isMounted = ref(false);
  const draggingHandleId = ref<string | null>(null);
  const expandedSizes = new Map<string, number>();

  let dragState: DragState | null = null;

  const isHorizontal = computed(() => props.orientation === "horizontal");

  const panels = computed(() =>
    entries.value.filter(
      (entry): entry is MtResizablePanelEntry => entry.kind === "panel",
    ),
  );

  const constraints = computed(() =>
    panels.value.map((panel) => panel.constraints.value),
  );

  const isLayout = (value: unknown): value is number[] =>
    Array.isArray(value) &&
    value.every((size) => Number.isFinite(size) && size >= 0);

  const isValidLayout = (value: unknown): value is number[] =>
    isLayout(value) && value.length === panels.value.length;

  const coversPanels = (value: unknown): value is number[] =>
    isMounted.value
      ? isValidLayout(value)
      : isLayout(value) && value.length >= panels.value.length;

  const savedLayout = computed(() =>
    [sizes.value, storedLayout?.value].find(coversPanels),
  );

  const layout = computed<number[]>(() => {
    const current =
      savedLayout.value?.slice(0, panels.value.length) ??
      createDefaultLayout(constraints.value);

    return isMounted.value ? normalizeLayout(current) : current;
  });

  const rememberExpandedSizes = (reference: number[], next: number[]) => {
    panels.value.forEach((panel, index) => {
      const panelConstraints = panel.constraints.value;
      const previousSize = reference[index] ?? 0;
      const nextSize = next[index] ?? 0;

      if (
        !isCollapsed(panelConstraints, previousSize) &&
        isCollapsed(panelConstraints, nextSize)
      ) {
        expandedSizes.set(panel.id, previousSize);
      }
    });
  };

  const setLayout = (next: number[], reference = layout.value) => {
    if (!isValidLayout(next)) return;
    if (next.every((size, index) => size === layout.value[index])) return;

    rememberExpandedSizes(reference, next);
    sizes.value = next;
  };

  const persistLayout = (value = layout.value) => {
    if (storedLayout) storedLayout.value = [...value];
  };

  const register = (entry: MtResizableEntry) => {
    entries.value = [...entries.value, entry];

    return () => {
      if (draggingHandleId.value === entry.id) endDrag();

      entries.value = entries.value.filter((candidate) => candidate !== entry);
    };
  };

  const refreshOrder = () => {
    const sorted = [...entries.value].sort((a, b) => {
      const elementA = a.element();
      const elementB = b.element();

      if (!elementA || !elementB) return 0;

      const position = elementA.compareDocumentPosition(elementB);

      return position & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });

    const changed = sorted.some(
      (entry, index) => entry !== entries.value[index],
    );

    if (changed) entries.value = sorted;
  };

  const getPanelIndex = (id: string) =>
    panels.value.findIndex((panel) => panel.id === id);

  const getHandleIndex = (id: string) => {
    let panelCount = 0;

    for (const entry of entries.value) {
      if (entry.kind === "panel") panelCount += 1;
      else if (entry.id === id) return panelCount - 1;
    }

    return -1;
  };

  const isResizableHandle = (handleIndex: number) =>
    handleIndex >= 0 && handleIndex < panels.value.length - 1;

  const getPanelSize = (id: string) => layout.value[getPanelIndex(id)] ?? 0;

  const getPanelFlex = (id: string) => {
    if (isMounted.value || savedLayout.value) {
      return `${getPanelSize(id)} 1 0px`;
    }

    const defaultSize = constraints.value[getPanelIndex(id)]?.defaultSize;

    return defaultSize === undefined
      ? `${FILL_GROW} 1 0px`
      : `${defaultSize} 1 ${defaultSize}%`;
  };

  const resizePanel = (id: string, size: number) => {
    const index = getPanelIndex(id);

    if (index === -1 || panels.value.length < 2) return;

    const isLast = index === panels.value.length - 1;
    const handleIndex = isLast ? index - 1 : index;
    const currentSize = layout.value[index] ?? 0;
    const delta = isLast ? currentSize - size : size - currentSize;

    const next = resizeAtHandle(
      layout.value,
      constraints.value,
      handleIndex,
      delta,
    );

    setLayout(next);
    persistLayout(next);
  };

  const collapsePanel = (id: string) => {
    const panel = panels.value[getPanelIndex(id)];

    if (panel?.constraints.value.collapsible) {
      resizePanel(id, panel.constraints.value.collapsedSize);
    }
  };

  const expandPanel = (id: string) => {
    const panel = panels.value[getPanelIndex(id)];

    if (!panel || !isCollapsed(panel.constraints.value, getPanelSize(id))) {
      return;
    }

    resizePanel(id, expandedSizes.get(id) ?? panel.constraints.value.minSize);
  };

  const toggleCollapse = (handleIndex: number) => {
    const index = [handleIndex, handleIndex + 1].find(
      (candidate) => constraints.value[candidate]?.collapsible,
    );
    const panel = index === undefined ? undefined : panels.value[index];

    if (!panel) return;

    if (isCollapsed(panel.constraints.value, getPanelSize(panel.id))) {
      expandPanel(panel.id);
    } else {
      collapsePanel(panel.id);
    }
  };

  const getHandleState = (id: string): MtResizableHandleState => {
    const handleIndex = getHandleIndex(id);
    const panel = panels.value[handleIndex];
    const dragging = draggingHandleId.value === id;

    if (!panel) {
      return {
        controls: undefined,
        valueNow: undefined,
        valueMin: undefined,
        valueMax: undefined,
        dragging,
      };
    }

    const valueNow = Math.round(layout.value[handleIndex] ?? 0);

    if (!isResizableHandle(handleIndex)) {
      return {
        controls: panel.id,
        valueNow,
        valueMin: undefined,
        valueMax: undefined,
        dragging,
      };
    }

    const range = getHandleRange(layout.value, constraints.value, handleIndex);

    return {
      controls: panel.id,
      valueNow,
      valueMin: Math.round(range.min),
      valueMax: Math.round(range.max),
      dragging,
    };
  };

  const getPointerPosition = (event: PointerEvent) =>
    isHorizontal.value ? event.clientX : event.clientY;

  const getAvailableSize = () =>
    panels.value.reduce((total, panel) => {
      const element = panel.element();

      if (!element) return total;

      return (
        total +
        (isHorizontal.value ? element.offsetWidth : element.offsetHeight)
      );
    }, 0);

  const startDrag = (id: string, event: PointerEvent) => {
    const handleIndex = getHandleIndex(id);
    const handle = event.currentTarget;

    if (event.button !== 0 || !isResizableHandle(handleIndex)) return;
    if (!(handle instanceof HTMLElement)) return;

    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    handle.focus({ preventScroll: true });

    dragState = {
      handleIndex,
      pointerStart: getPointerPosition(event),
      startLayout: [...layout.value],
      latestLayout: [...layout.value],
      availableSize: getAvailableSize(),
    };
    draggingHandleId.value = id;
  };

  const drag = (event: PointerEvent) => {
    if (!dragState || dragState.availableSize === 0) return;

    const direction = isHorizontal.value && dir.value === "rtl" ? -1 : 1;
    const pointerDelta = getPointerPosition(event) - dragState.pointerStart;
    const delta = (pointerDelta / dragState.availableSize) * 100 * direction;

    const next = resizeAtHandle(
      dragState.startLayout,
      constraints.value,
      dragState.handleIndex,
      delta,
    );

    dragState.latestLayout = next;
    setLayout(next, dragState.startLayout);
  };

  const endDrag = () => {
    if (!dragState) return;

    persistLayout(dragState.latestLayout);
    dragState = null;
    draggingHandleId.value = null;
  };

  const getResizeKeys = () => {
    if (!isHorizontal.value)
      return { decrease: "ArrowUp", increase: "ArrowDown" };

    return dir.value === "rtl"
      ? { decrease: "ArrowRight", increase: "ArrowLeft" }
      : { decrease: "ArrowLeft", increase: "ArrowRight" };
  };

  const getKeyboardDelta = (key: string, handleIndex: number) => {
    const currentSize = layout.value[handleIndex] ?? 0;
    const range = getHandleRange(layout.value, constraints.value, handleIndex);
    const { decrease: decreaseKey, increase: increaseKey } = getResizeKeys();

    if (key === decreaseKey || key === increaseKey) {
      const step =
        key === decreaseKey ? -props.keyboardStep : props.keyboardStep;

      return adjustKeyboardDelta(
        layout.value,
        constraints.value,
        handleIndex,
        step,
      );
    }

    if (key === "Home") return range.min - currentSize;
    if (key === "End") return range.max - currentSize;

    return null;
  };

  const onHandleKeydown = (id: string, event: KeyboardEvent) => {
    const handleIndex = getHandleIndex(id);

    if (!isResizableHandle(handleIndex)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    if (event.key === "Enter") {
      event.preventDefault();
      toggleCollapse(handleIndex);
      return;
    }

    const delta = getKeyboardDelta(event.key, handleIndex);

    if (delta === null) return;

    event.preventDefault();
    const next = resizeAtHandle(
      layout.value,
      constraints.value,
      handleIndex,
      delta,
    );

    setLayout(next);
    persistLayout(next);
  };

  provide(MATCHA_RESIZABLE_KEY, {
    orientation: computed(() => props.orientation),
    register,
    refreshOrder,
    getPanelSize,
    getPanelFlex,
    resizePanel,
    collapsePanel,
    expandPanel,
    getHandleState,
    startDrag,
    drag,
    endDrag,
    onHandleKeydown,
  });

  onMounted(() => {
    refreshOrder();
    isMounted.value = true;

    if (!isValidLayout(sizes.value)) sizes.value = [...layout.value];
  });

  defineExpose({
    layout,
    setLayout: (next: number[]) => {
      setLayout(next);
      persistLayout(next);
    },
  });
</script>
