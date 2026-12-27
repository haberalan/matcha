<template>
  <div
    ref="root"
    v-bind="attrs"
    role="region"
    aria-roledescription="carousel"
    :aria-label="t.label"
    :data-orientation="props.orientation"
    :class="carouselStyles(rootClass)"
    :style="rootStyle"
    @keydown="onKeydown"
    @pointerenter="onPointerenter"
    @pointerleave="hovering = false"
    @focusin="onFocusin"
    @focusout="onFocusout"
  >
    <mt-icon-button
      v-if="hasAutoplay"
      :label="stopped ? t.play : t.pause"
      :icon="stopped ? 'play' : 'pause'"
      variant="outline"
      size="sm"
      rounded
      :aria-controls="viewportId"
      data-carousel-rotation
      :class="
        carouselControlStyles({
          control: 'rotation',
          orientation: props.orientation,
        })
      "
      @click="stopped = !stopped"
    />

    <slot name="controls" v-bind="controlsSlotProps">
      <mt-icon-button
        ref="prevButton"
        :label="t.previous"
        :icon="isVertical ? 'chevron-up' : 'chevron-left'"
        variant="outline"
        size="sm"
        rounded
        :aria-controls="viewportId"
        :disabled="!canPrev"
        :class="
          carouselControlStyles({
            control: 'prev',
            orientation: props.orientation,
          })
        "
        @click="prev"
      />
      <mt-icon-button
        ref="nextButton"
        :label="t.next"
        :icon="isVertical ? 'chevron-down' : 'chevron-right'"
        variant="outline"
        size="sm"
        rounded
        :aria-controls="viewportId"
        :disabled="!canNext"
        :class="
          carouselControlStyles({
            control: 'next',
            orientation: props.orientation,
          })
        "
        @click="next"
      />
    </slot>

    <div
      :id="viewportId"
      ref="viewport"
      tabindex="0"
      :aria-live="isPlaying ? 'off' : 'polite'"
      data-carousel-viewport
      :class="
        carouselViewportStyles({
          orientation: props.orientation,
          drag: dragState,
        })
      "
      v-on="dragListeners"
      @click.capture="onClickCapture"
      @scroll="onScroll"
    >
      <div
        ref="track"
        :class="carouselTrackStyles({ orientation: props.orientation })"
      >
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import {
    formatMessage,
    useForwardedAttrs,
    useLocale,
    useMessages,
    useShouldReduceMotion,
  } from "~/composables";
  import { MtIconButton } from "../IconButton";
  import { useCarouselDrag } from "./Carousel.drag";
  import { CAROUSEL_MESSAGES } from "./Carousel.messages";
  import {
    MATCHA_CAROUSEL_KEY,
    type MtCarouselSlideSnap,
    type MtCarouselSlideState,
  } from "./Carousel.context";
  import {
    carouselControlStyles,
    carouselStyles,
    carouselTrackStyles,
    carouselViewportStyles,
  } from "./Carousel.styles";
  import type {
    MtCarouselControlsSlotProps,
    MtCarouselProps,
    MtCarouselSlots,
  } from "./Carousel.types";

  const SETTLE_DELAY_MS = 120;
  const SCROLL_START_DELAY_MS = 500;
  const EDITABLE_SELECTOR =
    "input, textarea, select, [role='textbox'], [contenteditable]:not([contenteditable='false'])";

  const props = withDefaults(defineProps<MtCarouselProps>(), {
    orientation: "horizontal",
    interval: 5000,
  });

  defineSlots<MtCarouselSlots>();

  const model = defineModel<number>({ default: 0 });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("carousel", CAROUSEL_MESSAGES, () => ({
    label: props.label,
  }));

  const { dir } = useLocale();

  const shouldReduceMotion = useShouldReduceMotion();

  const viewportId = useId();

  const rootRef = useTemplateRef<HTMLElement>("root");
  const viewportRef = useTemplateRef<HTMLElement>("viewport");
  const trackRef = useTemplateRef<HTMLElement>("track");
  const prevButtonRef =
    useTemplateRef<InstanceType<typeof MtIconButton>>("prevButton");
  const nextButtonRef =
    useTemplateRef<InstanceType<typeof MtIconButton>>("nextButton");

  const slides = shallowRef<HTMLElement[]>([]);
  const hiddenSlides = shallowRef(new Set<HTMLElement>());
  const unalignedSlides = shallowRef(new Set<HTMLElement>());
  const liveIndex = ref(0);
  const lastIndex = ref(0);

  let isProgrammaticScroll = false;
  let isScrolling = false;
  let dragStartIndex = 0;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;
  let measureFrame = 0;

  const isVertical = computed(() => props.orientation === "vertical");

  const currentIndex = computed(() =>
    Math.min(Math.max(model.value, 0), lastIndex.value),
  );

  const canPrev = computed(
    () => lastIndex.value > 0 && (props.loop || currentIndex.value > 0),
  );

  const canNext = computed(
    () =>
      lastIndex.value > 0 &&
      (props.loop || currentIndex.value < lastIndex.value),
  );

  const getScrollPosition = (viewport: HTMLElement) =>
    isVertical.value ? viewport.scrollTop : Math.abs(viewport.scrollLeft);

  const getMaxScroll = (viewport: HTMLElement) =>
    isVertical.value
      ? viewport.scrollHeight - viewport.clientHeight
      : viewport.scrollWidth - viewport.clientWidth;

  const getViewportSize = (viewport: HTMLElement) =>
    isVertical.value ? viewport.clientHeight : viewport.clientWidth;

  const getSlideSize = (slide: HTMLElement) =>
    isVertical.value ? slide.offsetHeight : slide.offsetWidth;

  const getSlideOffset = (viewport: HTMLElement, slide: HTMLElement) => {
    if (isVertical.value) return slide.offsetTop;

    if (dir.value === "rtl") {
      return viewport.clientWidth - slide.offsetLeft - slide.offsetWidth;
    }

    return slide.offsetLeft;
  };

  const getTrailingGap = () => {
    const slide = slides.value.at(-1);

    if (!slide) return 0;

    const { paddingBlockEnd, paddingInlineEnd } = getComputedStyle(slide);

    return parseFloat(isVertical.value ? paddingBlockEnd : paddingInlineEnd);
  };

  const getEndPosition = (viewport: HTMLElement) =>
    Math.max(getMaxScroll(viewport) - getTrailingGap(), 0);

  const isSameSet = (a: Set<HTMLElement>, b: Set<HTMLElement>) =>
    a.size === b.size && [...a].every((slide) => b.has(slide));

  const findClosestIndex = (positions: number[], position: number) => {
    const distances = positions.map((candidate) =>
      Math.abs(candidate - position),
    );

    return distances.indexOf(Math.min(...distances));
  };

  const measure = () => {
    const viewport = viewportRef.value;

    if (!viewport || getViewportSize(viewport) === 0) return;

    const position = getScrollPosition(viewport);
    const endPosition = getEndPosition(viewport);
    const viewportSize = getViewportSize(viewport);
    const offsets = slides.value.map((slide) =>
      getSlideOffset(viewport, slide),
    );

    const endIndex = offsets.findIndex((offset) => offset >= endPosition - 1);
    const reachable = endIndex === -1 ? offsets.length - 1 : endIndex;

    const closest = findClosestIndex(
      offsets
        .slice(0, reachable + 1)
        .map((offset) => Math.min(offset, endPosition)),
      position,
    );

    const hidden = new Set<HTMLElement>();
    const unaligned = new Set<HTMLElement>();

    slides.value.forEach((slide, index) => {
      const size = getSlideSize(slide);
      const start = (offsets[index] ?? 0) - position;
      const visibleSize =
        Math.min(start + size, viewportSize) - Math.max(start, 0);

      if (visibleSize < size / 2) hidden.add(slide);
      if ((offsets[index] ?? 0) > endPosition + 1) unaligned.add(slide);
    });

    lastIndex.value = Math.max(reachable, 0);
    liveIndex.value = Math.max(closest, 0);

    if (!isSameSet(hidden, hiddenSlides.value)) hiddenSlides.value = hidden;
    if (!isSameSet(unaligned, unalignedSlides.value)) {
      unalignedSlides.value = unaligned;
    }
  };

  const setScrollPosition = (
    viewport: HTMLElement,
    position: number,
    behavior: ScrollBehavior,
  ) => {
    const direction = !isVertical.value && dir.value === "rtl" ? -1 : 1;
    const target = position * direction;

    viewport.scrollTo(
      isVertical.value ? { top: target, behavior } : { left: target, behavior },
    );
  };

  const scrollToSlide = (index: number, behavior?: ScrollBehavior) => {
    const viewport = viewportRef.value;
    const slide = slides.value[index];

    if (!viewport || !slide) return;

    const offset = Math.min(
      getSlideOffset(viewport, slide),
      getEndPosition(viewport),
    );
    const smooth = behavior ?? (shouldReduceMotion.value ? "auto" : "smooth");

    isProgrammaticScroll = true;
    scheduleSettle(SCROLL_START_DELAY_MS);

    setScrollPosition(viewport, offset, smooth);
  };

  const normalizeIndex = (index: number) => {
    const count = lastIndex.value + 1;

    if (props.loop) return ((index % count) + count) % count;

    return Math.min(Math.max(index, 0), lastIndex.value);
  };

  const scrollTo = (index: number) => {
    const target = normalizeIndex(index);

    if (target === model.value) {
      scrollToSlide(target);
    } else {
      model.value = target;
    }
  };

  const prev = () => {
    if (canPrev.value) scrollTo(currentIndex.value - 1);
  };

  const next = () => {
    if (canNext.value) scrollTo(currentIndex.value + 1);
  };

  const setSnapping = (enabled: boolean) => {
    if (viewportRef.value) {
      viewportRef.value.style.scrollSnapType = enabled ? "" : "none";
    }
  };

  const commitLiveIndex = () => {
    if (model.value !== liveIndex.value) model.value = liveIndex.value;
  };

  const { isDragging, dragListeners, onClickCapture } = useCarouselDrag({
    canDrag: () => lastIndex.value > 0,
    getPointer: (event) => {
      if (isVertical.value) return event.clientY;

      return dir.value === "rtl" ? -event.clientX : event.clientX;
    },
    getPosition: getScrollPosition,
    setPosition: (viewport, position) =>
      setScrollPosition(
        viewport,
        Math.min(Math.max(position, 0), getEndPosition(viewport)),
        "instant",
      ),
    onStart: () => {
      dragStartIndex = liveIndex.value;
      isProgrammaticScroll = false;
      setSnapping(false);
    },
    onEnd: (projectedPosition, direction) => {
      const viewport = viewportRef.value;

      if (!viewport) return;

      const endPosition = getEndPosition(viewport);
      const positions = slides.value
        .slice(0, lastIndex.value + 1)
        .map((slide) => Math.min(getSlideOffset(viewport, slide), endPosition));
      const closest = findClosestIndex(positions, projectedPosition);
      const target =
        closest === dragStartIndex ? dragStartIndex + direction : closest;
      const index = Math.min(Math.max(target, 0), lastIndex.value);

      scrollToSlide(index);
      model.value = index;
    },
  });

  const dragState = computed(() => {
    if (lastIndex.value === 0) return "none";

    return isDragging.value ? "active" : "idle";
  });

  const settle = () => {
    if (isDragging.value) return;

    isScrolling = false;
    isProgrammaticScroll = false;
    setSnapping(true);

    const viewport = viewportRef.value;

    if (!viewport || getViewportSize(viewport) === 0) return;

    measure();
    commitLiveIndex();
  };

  const scheduleSettle = (delay = SETTLE_DELAY_MS) => {
    isScrolling = true;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, delay);
  };

  const onResize = () => {
    measure();

    if (isDragging.value) return;
    if (!isScrolling && liveIndex.value !== currentIndex.value) {
      scrollToSlide(currentIndex.value, "auto");
    }
  };

  const onScroll = () => {
    cancelAnimationFrame(measureFrame);
    measureFrame = requestAnimationFrame(() => {
      measure();

      if (!isProgrammaticScroll) commitLiveIndex();
    });

    scheduleSettle();
  };

  watch(model, (index) => {
    if (index !== liveIndex.value || isProgrammaticScroll) {
      scrollToSlide(normalizeIndex(index));
    }
  });

  watch([canPrev, canNext], () => {
    const focused = document.activeElement;
    const losesFocus =
      (!canPrev.value && focused === prevButtonRef.value?.el) ||
      (!canNext.value && focused === nextButtonRef.value?.el);

    if (losesFocus) viewportRef.value?.focus({ preventScroll: true });
  });

  const isEditable = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest(EDITABLE_SELECTOR));

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || isEditable(event.target)) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const isRtl = dir.value === "rtl" && !isVertical.value;
    const previousKey = isVertical.value ? "ArrowUp" : "ArrowLeft";
    const nextKey = isVertical.value ? "ArrowDown" : "ArrowRight";

    if (event.key === previousKey) {
      event.preventDefault();
      if (isRtl) next();
      else prev();
    } else if (event.key === nextKey) {
      event.preventDefault();
      if (isRtl) prev();
      else next();
    }
  };

  const hovering = ref(false);
  const focusWithin = ref(false);
  const stopped = ref(false);
  const pageHidden = ref(false);

  const hasAutoplay = computed(
    () => props.autoplay && !shouldReduceMotion.value,
  );

  const isPlaying = computed(
    () =>
      hasAutoplay.value &&
      !stopped.value &&
      !pageHidden.value &&
      !hovering.value &&
      !isDragging.value &&
      !focusWithin.value,
  );

  const onPointerenter = (event: PointerEvent) => {
    if (event.pointerType !== "touch") hovering.value = true;
  };

  const onFocusin = (event: FocusEvent) => {
    const target = event.target;

    focusWithin.value =
      target instanceof Element &&
      target.matches(":focus-visible") &&
      !target.closest("[data-carousel-rotation]");
  };

  const onFocusout = (event: FocusEvent) => {
    const nextFocus = event.relatedTarget;

    if (nextFocus instanceof Node && rootRef.value?.contains(nextFocus)) return;

    focusWithin.value = false;
  };

  const onVisibilityChange = () => {
    pageHidden.value = document.hidden;
  };

  let autoplayTimer: ReturnType<typeof setInterval> | undefined;

  const advance = () => {
    scrollTo(currentIndex.value < lastIndex.value ? currentIndex.value + 1 : 0);
  };

  const syncAutoplay = () => {
    clearInterval(autoplayTimer);

    if (isPlaying.value) {
      autoplayTimer = setInterval(advance, props.interval);
    }
  };

  let mutationObserver: MutationObserver | null = null;
  let resizeObserver: ResizeObserver | null = null;

  const collectSlides = () => {
    const track = trackRef.value;

    slides.value = track
      ? Array.from(
          track.querySelectorAll<HTMLElement>(":scope > [data-carousel-slide]"),
        )
      : [];

    resizeObserver?.disconnect();

    if (viewportRef.value) resizeObserver?.observe(viewportRef.value);

    slides.value.forEach((slide) => resizeObserver?.observe(slide));

    measure();
  };

  onMounted(() => {
    resizeObserver = new ResizeObserver(onResize);
    collectSlides();

    document.addEventListener("visibilitychange", onVisibilityChange);
    onVisibilityChange();

    if (trackRef.value) {
      mutationObserver = new MutationObserver(collectSlides);
      mutationObserver.observe(trackRef.value, { childList: true });
    }

    if (model.value !== 0) scrollToSlide(normalizeIndex(model.value), "auto");

    watch([isPlaying, () => props.interval, currentIndex], syncAutoplay, {
      immediate: true,
    });
  });

  onBeforeUnmount(() => {
    mutationObserver?.disconnect();
    resizeObserver?.disconnect();
    document.removeEventListener("visibilitychange", onVisibilityChange);
    clearTimeout(settleTimer);
    clearInterval(autoplayTimer);
    cancelAnimationFrame(measureFrame);
  });

  const getSlideSnap = (slide: HTMLElement): MtCarouselSlideSnap => {
    if (!unalignedSlides.value.has(slide)) return "start";

    return slide === slides.value.at(-1) ? "end" : "none";
  };

  const getSlideState = (
    slide: HTMLElement | null | undefined,
  ): MtCarouselSlideState => {
    const index = slide ? slides.value.indexOf(slide) : -1;

    if (!slide || index === -1) {
      return { label: undefined, current: false, hidden: false, snap: "start" };
    }

    return {
      label: formatMessage(t.value.slide, {
        index: index + 1,
        total: slides.value.length,
      }),
      current: index === currentIndex.value,
      hidden: hiddenSlides.value.has(slide),
      snap: getSlideSnap(slide),
    };
  };

  provide(MATCHA_CAROUSEL_KEY, {
    orientation: computed(() => props.orientation),
    getSlideState,
  });

  const controlsSlotProps = computed<MtCarouselControlsSlotProps>(() => ({
    index: currentIndex.value,
    count: lastIndex.value + 1,
    canPrev: canPrev.value,
    canNext: canNext.value,
    prev,
    next,
    scrollTo,
  }));

  defineExpose({
    index: currentIndex,
    count: computed(() => lastIndex.value + 1),
    canPrev,
    canNext,
    prev,
    next,
    scrollTo,
  });
</script>
