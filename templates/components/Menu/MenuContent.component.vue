<template>
  <teleport to="body">
    <transition
      v-bind="menuTransition"
      :css="!shouldReduceMotion"
      @before-leave="markClosed"
    >
      <div
        v-if="props.open"
        ref="contentRef"
        role="menu"
        aria-orientation="vertical"
        tabindex="-1"
        data-matcha-overlay
        data-matcha-menu-content
        data-state="open"
        :data-side="side"
        :data-align="props.align"
        :dir="dir"
        :aria-label="props.label"
        :aria-labelledby="props.label ? undefined : props.labelledBy"
        :class="menuContentStyles(rootClass)"
        :style="[rootStyle, positionStyles]"
        v-bind="attrs"
        @keydown="onKeydown"
        @focusin="onFocusin"
      >
        <slot />
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
  import {
    useDismissableLayer,
    useFocusScope,
    useForwardedAttrs,
    useLocale,
    useMenuContent,
    usePosition,
    useShouldReduceMotion,
  } from "~/composables";
  import type {
    MtMenuContentEmits,
    MtMenuContentProps,
    MtMenuSlots,
  } from "./Menu.types";
  import { menuContentStyles, menuTransition } from "./Menu.styles";

  const props = defineProps<MtMenuContentProps>();

  const emit = defineEmits<MtMenuContentEmits>();

  defineSlots<MtMenuSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const shouldReduceMotion = useShouldReduceMotion();

  const { dir } = useLocale();

  const {
    styles: positionStyles,
    refElement: contentRef,
    side,
    isTop,
    isPositioned,
    updatePosition,
  } = usePosition({
    trigger: computed(() => props.reference),
    open: computed(() => props.open),
    direction: () => props.side,
    align: () => props.align,
    gap: () => props.sideOffset,
    fitHeight: true,
  });

  const { onKeydown, onFocusin, focusFirst, focusLast, getInitialFocus } =
    useMenuContent(contentRef, {
      isSub: () => props.sub,
      onBack: () => emit("dismiss", "back"),
    });

  useFocusScope(contentRef, {
    enabled: () =>
      props.open && isPositioned.value && props.focusIntent !== null,
    initialFocus: () =>
      props.focusIntent ? getInitialFocus(props.focusIntent) : null,
    restoreFocus: false,
  });

  useDismissableLayer({
    enabled: () => props.open,
    isTop,
    elements: () => [props.reference, contentRef.value],
    onEscape: () => emit("dismiss", "escape"),
    onPointerDownOutside: () => emit("dismiss", "outside"),
  });

  const markClosed = (el: Element) => {
    (el as HTMLElement).dataset.state = "closed";
  };

  defineExpose({ el: contentRef, focusFirst, focusLast, updatePosition });
</script>
