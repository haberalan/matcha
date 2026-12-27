<template>
  <li
    ref="item"
    :data-state="isOpen ? 'open' : 'closed'"
    :class="navigationMenuItemStyles(rootClass)"
    :style="rootStyle"
    @focusout="onFocusout"
  >
    <button
      :id="triggerId"
      ref="trigger"
      type="button"
      data-matcha-navigation-menu-top
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? contentId : undefined"
      :data-state="isOpen ? 'open' : 'closed'"
      :data-disabled="props.disabled ? '' : undefined"
      :disabled="props.disabled"
      :class="navigationMenuTriggerStyles()"
      v-bind="attrs"
      @click="onTriggerClick"
      @keydown="onTriggerKeydown"
      @pointerenter="onTriggerPointerenter"
      @pointerleave="onPointerleave"
    >
      <slot name="trigger" :open="isOpen">{{ props.label }}</slot>
      <mt-icon name="chevron-down" :class="navigationMenuChevronStyles()" />
    </button>
    <transition
      :css="false"
      @before-leave="markClosed"
      @enter="navigation.motion.enter"
      @leave="navigation.motion.leave"
    >
      <div
        v-if="isOpen"
        :id="contentId"
        ref="contentRef"
        data-matcha-overlay
        data-state="open"
        :data-side="side"
        :data-align="props.align"
        :class="navigationMenuPanelStyles()"
        :style="positionStyles"
        @keydown="onContentKeydown"
        @pointerenter="onContentPointerenter"
        @pointerleave="onPointerleave"
      >
        <div
          data-navigation-menu-surface
          aria-hidden="true"
          :class="navigationMenuSurfaceStyles()"
        />
        <div
          data-navigation-menu-viewport
          :class="navigationMenuViewportStyles()"
        >
          <div
            data-navigation-menu-content
            :class="navigationMenuContentStyles()"
          >
            <slot :close="navigation.close" />
          </div>
        </div>
      </div>
    </transition>
  </li>
</template>

<script setup lang="ts">
  import {
    getTabbables,
    useDismissableLayer,
    useForwardedAttrs,
    usePosition,
  } from "~/composables";
  import { MtIcon } from "../Icon";
  import {
    MATCHA_NAVIGATION_MENU_ITEM_KEY,
    MATCHA_NAVIGATION_MENU_KEY,
  } from "./NavigationMenu.context";
  import type {
    MtNavigationMenuItemProps,
    MtNavigationMenuItemSlots,
  } from "./NavigationMenu.types";
  import {
    navigationMenuChevronStyles,
    navigationMenuContentStyles,
    navigationMenuItemStyles,
    navigationMenuPanelStyles,
    navigationMenuSurfaceStyles,
    navigationMenuTriggerStyles,
    navigationMenuViewportStyles,
  } from "./NavigationMenu.styles";

  const props = withDefaults(defineProps<MtNavigationMenuItemProps>(), {
    align: "start",
    sideOffset: 8,
  });

  defineSlots<MtNavigationMenuItemSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const navigation = inject(MATCHA_NAVIGATION_MENU_KEY, null);

  if (!navigation) {
    throw new Error(
      "MtNavigationMenuItem must be used inside MtNavigationMenu.",
    );
  }

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const fallbackValue = useId();
  const triggerId = useId();
  const contentId = useId();

  const itemValue = computed(() => props.value ?? fallbackValue);

  const itemRef = useTemplateRef<HTMLElement>("item");
  const triggerRef = useTemplateRef<HTMLElement>("trigger");

  const isOpen = computed(
    () => !props.disabled && navigation.value.value === itemValue.value,
  );

  const {
    styles: positionStyles,
    refElement: contentRef,
    side,
    isTop,
  } = usePosition({
    trigger: triggerRef,
    open: isOpen,
    align: () => props.align,
    gap: () => props.sideOffset,
    fitHeight: true,
    inline: true,
  });

  const close = () => {
    if (isOpen.value) navigation.close();
  };

  useDismissableLayer({
    enabled: isOpen,
    isTop,
    elements: () => [navigation.list.value],
    onEscape: close,
    onPointerDownOutside: close,
  });

  const focusContentItem = (target: "first" | "last" | 1 | -1) => {
    const content = contentRef.value;

    if (!content) return;

    const items = getTabbables(content);
    const index = items.indexOf(document.activeElement as HTMLElement);

    let next: HTMLElement | undefined;

    if (target === "first") next = items[0];
    else if (target === "last") next = items.at(-1);
    else next = items[index + target];

    next?.focus();
  };

  const onTriggerClick = () => {
    if (!props.disabled) navigation.toggle(itemValue.value);
  };

  const onTriggerKeydown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowDown" || !isOpen.value) return;

    event.preventDefault();
    focusContentItem("first");
  };

  const TEXT_ENTRY_SELECTOR =
    "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

  const onContentKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) return;
    if ((event.target as HTMLElement).closest(TEXT_ENTRY_SELECTOR)) return;

    const keyTargets: Record<string, "first" | "last" | 1 | -1> = {
      ArrowDown: 1,
      ArrowUp: -1,
      Home: "first",
      End: "last",
    };
    const target = keyTargets[event.key];

    if (target === undefined) return;

    event.preventDefault();
    focusContentItem(target);
  };

  const onTriggerPointerenter = (event: PointerEvent) => {
    if (event.pointerType === "touch" || props.disabled) return;

    navigation.scheduleOpen(itemValue.value);
  };

  const onContentPointerenter = (event: PointerEvent) => {
    if (event.pointerType !== "touch") navigation.cancelTimer();
  };

  const onPointerleave = (event: PointerEvent) => {
    if (event.pointerType !== "touch") navigation.scheduleClose();
  };

  const onFocusout = (event: FocusEvent) => {
    const next = event.relatedTarget;

    if (next instanceof Node && !itemRef.value?.contains(next)) close();
  };

  watch(isOpen, (open) => {
    if (!open && contentRef.value?.contains(document.activeElement)) {
      triggerRef.value?.focus();
    }
  });

  const markClosed = (el: Element) => {
    (el as HTMLElement).dataset.state = "closed";
  };

  provide(MATCHA_NAVIGATION_MENU_ITEM_KEY, { close: navigation.close });
</script>
