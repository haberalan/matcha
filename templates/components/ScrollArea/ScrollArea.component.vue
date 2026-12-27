<template>
  <div
    data-slot="scroll-area"
    :class="scrollAreaStyles(rootClass)"
    :style="rootStyle"
    @pointerenter="hovering = true"
    @pointerleave="hovering = false"
  >
    <div
      ref="viewportRef"
      v-bind="attrs"
      data-slot="scroll-area-viewport"
      :tabindex="isScrollable ? 0 : undefined"
      :class="scrollAreaViewportStyles({ orientation: props.orientation })"
      @scroll="handleScroll"
    >
      <div
        ref="contentRef"
        :class="scrollAreaContentStyles({ orientation: props.orientation })"
      >
        <slot />
      </div>
    </div>

    <div
      v-for="axis in visibleAxes"
      :key="axis"
      aria-hidden="true"
      :data-orientation="axis"
      :data-state="isVisible ? 'visible' : 'hidden'"
      :class="
        scrollAreaScrollbarStyles({
          axis,
          visible: isVisible,
          corner: visibleAxes.length === 2,
        })
      "
      @wheel="handleScrollbarWheel"
    >
      <div
        :ref="(element) => setRail(axis, element)"
        :class="scrollAreaRailStyles()"
        @pointerdown="handleRailPointerDown($event, axis)"
      >
        <div
          :class="scrollAreaThumbStyles({ axis })"
          :style="getThumbStyle(axis)"
          @pointerdown.stop="startDrag($event, axis)"
          @pointermove="handleDrag"
          @pointerup="endDrag"
          @pointercancel="endDrag"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { ComponentPublicInstance, CSSProperties } from "vue";
  import { useForwardedAttrs, useLocale } from "~/composables";
  import {
    scrollAreaContentStyles,
    scrollAreaRailStyles,
    scrollAreaScrollbarStyles,
    scrollAreaStyles,
    scrollAreaThumbStyles,
    scrollAreaViewportStyles,
  } from "./ScrollArea.styles";
  import type {
    MtScrollAreaAxis,
    MtScrollAreaProps,
    MtScrollAreaSlots,
  } from "./ScrollArea.types";

  interface AxisMetrics {
    viewportSize: number;
    contentSize: number;
    position: number;
    railSize: number;
  }

  interface DragState {
    axis: MtScrollAreaAxis;
    pointerStart: number;
    positionStart: number;
    pixelsPerThumbPixel: number;
  }

  const MIN_THUMB_SIZE = 18;
  const WHEEL_LINE_SIZE = 16;
  const SCROLLING_TIMEOUT = 600;

  const props = withDefaults(defineProps<MtScrollAreaProps>(), {
    orientation: "vertical",
    type: "hover",
  });

  defineSlots<MtScrollAreaSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
  const { dir } = useLocale();

  const viewportRef = ref<HTMLElement>();
  const contentRef = ref<HTMLElement>();
  const rails: Record<MtScrollAreaAxis, HTMLElement | null> = {
    vertical: null,
    horizontal: null,
  };

  const hovering = ref(false);
  const scrolling = ref(false);
  const dragging = ref(false);

  const emptyMetrics = (): AxisMetrics => ({
    viewportSize: 0,
    contentSize: 0,
    position: 0,
    railSize: 0,
  });

  const metrics = reactive<Record<MtScrollAreaAxis, AxisMetrics>>({
    vertical: emptyMetrics(),
    horizontal: emptyMetrics(),
  });

  const horizontalDirection = computed(() => (dir.value === "rtl" ? -1 : 1));

  const isOverflowing = (axis: MtScrollAreaAxis) =>
    metrics[axis].contentSize > metrics[axis].viewportSize + 1;

  const allowsAxis = (axis: MtScrollAreaAxis) =>
    props.orientation === "both" || props.orientation === axis;

  const visibleAxes = computed(() =>
    (["vertical", "horizontal"] as const).filter(
      (axis) => allowsAxis(axis) && isOverflowing(axis),
    ),
  );

  const isScrollable = computed(() => visibleAxes.value.length > 0);

  const isVisible = computed(
    () =>
      props.type === "always" ||
      hovering.value ||
      scrolling.value ||
      dragging.value,
  );

  const getThumbSize = (axis: MtScrollAreaAxis) => {
    const { viewportSize, contentSize, railSize } = metrics[axis];

    if (contentSize === 0) return 0;

    return Math.max((viewportSize / contentSize) * railSize, MIN_THUMB_SIZE);
  };

  const getMaxScroll = (axis: MtScrollAreaAxis) =>
    Math.max(metrics[axis].contentSize - metrics[axis].viewportSize, 0);

  const getMaxThumbOffset = (axis: MtScrollAreaAxis) =>
    Math.max(metrics[axis].railSize - getThumbSize(axis), 0);

  const getThumbOffset = (axis: MtScrollAreaAxis) => {
    const maxScroll = getMaxScroll(axis);

    if (maxScroll === 0) return 0;

    return (metrics[axis].position / maxScroll) * getMaxThumbOffset(axis);
  };

  const getThumbStyle = (axis: MtScrollAreaAxis): CSSProperties => {
    const size = `${getThumbSize(axis)}px`;
    const offset = getThumbOffset(axis);

    if (axis === "vertical") {
      return { height: size, transform: `translateY(${offset}px)` };
    }

    return {
      width: size,
      transform: `translateX(${offset * horizontalDirection.value}px)`,
    };
  };

  const setRail = (
    axis: MtScrollAreaAxis,
    element: Element | ComponentPublicInstance | null,
  ) => {
    rails[axis] = element instanceof HTMLElement ? element : null;
  };

  const measure = () => {
    const viewport = viewportRef.value;

    if (!viewport) return;

    metrics.vertical.viewportSize = viewport.clientHeight;
    metrics.vertical.contentSize = viewport.scrollHeight;
    metrics.vertical.position = viewport.scrollTop;
    metrics.vertical.railSize = rails.vertical?.clientHeight ?? 0;

    metrics.horizontal.viewportSize = viewport.clientWidth;
    metrics.horizontal.contentSize = viewport.scrollWidth;
    metrics.horizontal.position = Math.abs(viewport.scrollLeft);
    metrics.horizontal.railSize = rails.horizontal?.clientWidth ?? 0;
  };

  let scrollingTimeout: ReturnType<typeof setTimeout> | undefined;

  const handleScroll = () => {
    measure();

    scrolling.value = true;
    clearTimeout(scrollingTimeout);
    scrollingTimeout = setTimeout(() => {
      scrolling.value = false;
    }, SCROLLING_TIMEOUT);
  };

  const scrollTo = (axis: MtScrollAreaAxis, position: number) => {
    const viewport = viewportRef.value;

    if (!viewport) return;

    const clamped = Math.min(Math.max(position, 0), getMaxScroll(axis));

    if (axis === "vertical") {
      viewport.scrollTop = clamped;
    } else {
      viewport.scrollLeft = clamped * horizontalDirection.value;
    }
  };

  const handleScrollbarWheel = (event: WheelEvent) => {
    const viewport = viewportRef.value;

    if (!viewport || event.ctrlKey) return;

    const { scrollLeft, scrollTop } = viewport;
    const unit =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE ? WHEEL_LINE_SIZE : 1;

    viewport.scrollBy({
      left: allowsAxis("horizontal") ? event.deltaX * unit : 0,
      top: allowsAxis("vertical") ? event.deltaY * unit : 0,
      behavior: "instant",
    });

    const hasMoved =
      viewport.scrollLeft !== scrollLeft || viewport.scrollTop !== scrollTop;

    if (hasMoved) event.preventDefault();
  };

  const getPointerPosition = (event: PointerEvent, axis: MtScrollAreaAxis) =>
    axis === "vertical"
      ? event.clientY
      : event.clientX * horizontalDirection.value;

  let drag: DragState | null = null;

  const startDrag = (event: PointerEvent, axis: MtScrollAreaAxis) => {
    if (event.button !== 0) return;

    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);

    const maxThumbOffset = getMaxThumbOffset(axis);

    drag = {
      axis,
      pointerStart: getPointerPosition(event, axis),
      positionStart: metrics[axis].position,
      pixelsPerThumbPixel:
        maxThumbOffset > 0 ? getMaxScroll(axis) / maxThumbOffset : 0,
    };
    dragging.value = true;
  };

  const handleDrag = (event: PointerEvent) => {
    if (!drag) return;

    const delta = getPointerPosition(event, drag.axis) - drag.pointerStart;

    scrollTo(drag.axis, drag.positionStart + delta * drag.pixelsPerThumbPixel);
  };

  const endDrag = () => {
    drag = null;
    dragging.value = false;
  };

  const getRailStart = (rect: DOMRect, axis: MtScrollAreaAxis) => {
    if (axis === "vertical") return rect.top;

    return horizontalDirection.value === 1 ? rect.left : -rect.right;
  };

  const handleRailPointerDown = (
    event: PointerEvent,
    axis: MtScrollAreaAxis,
  ) => {
    const rail = rails[axis];

    if (event.button !== 0 || !rail) return;

    const pointer =
      getPointerPosition(event, axis) -
      getRailStart(rail.getBoundingClientRect(), axis);
    const maxThumbOffset = getMaxThumbOffset(axis);

    if (maxThumbOffset === 0) return;

    const thumbOffset = pointer - getThumbSize(axis) / 2;

    scrollTo(axis, (thumbOffset / maxThumbOffset) * getMaxScroll(axis));
  };

  let resizeObserver: ResizeObserver | null = null;

  onMounted(() => {
    resizeObserver = new ResizeObserver(measure);

    if (viewportRef.value) resizeObserver.observe(viewportRef.value);
    if (contentRef.value) resizeObserver.observe(contentRef.value);

    measure();
  });

  watch(visibleAxes, () => nextTick(measure));

  onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    clearTimeout(scrollingTimeout);
  });

  defineExpose({ viewport: viewportRef });
</script>
