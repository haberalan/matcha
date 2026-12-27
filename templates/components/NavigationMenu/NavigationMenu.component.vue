<template>
  <nav
    v-bind="attrs"
    :aria-label="t.label"
    :dir="dir"
    :class="navigationMenuStyles(rootClass)"
    :style="rootStyle"
  >
    <ul ref="list" :class="navigationMenuListStyles()" @keydown="onListKeydown">
      <slot />
    </ul>
  </nav>
</template>

<script setup lang="ts">
  import {
    useForwardedAttrs,
    useLocale,
    useMessages,
    useShouldReduceMotion,
  } from "~/composables";
  import { MATCHA_NAVIGATION_MENU_KEY } from "./NavigationMenu.context";
  import { NAVIGATION_MENU_MESSAGES } from "./NavigationMenu.messages";
  import { createNavigationMenuMotion } from "./NavigationMenu.motion";
  import type {
    MtNavigationMenuProps,
    MtNavigationMenuSlots,
  } from "./NavigationMenu.types";
  import {
    navigationMenuListStyles,
    navigationMenuStyles,
  } from "./NavigationMenu.styles";

  const props = withDefaults(defineProps<MtNavigationMenuProps>(), {
    openDelay: 200,
    closeDelay: 150,
  });

  defineSlots<MtNavigationMenuSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<string>();

  const TOP_LEVEL_SELECTOR =
    "[data-matcha-navigation-menu-top]:not(:disabled):not([data-disabled])";

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const { dir } = useLocale();

  const t = useMessages("navigationMenu", NAVIGATION_MENU_MESSAGES, () => ({
    label: props.label,
  }));

  const listRef = useTemplateRef<HTMLElement>("list");

  const isRtl = computed(() => dir.value === "rtl");

  const HOVER_CLICK_GUARD_MS = 500;

  let hoverOpenedAt = -Infinity;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const cancelTimer = () => {
    clearTimeout(timer);
    timer = undefined;
  };

  const openByHover = (value: string) => {
    cancelTimer();
    hoverOpenedAt = performance.now();
    model.value = value;
  };

  const close = () => {
    cancelTimer();
    model.value = undefined;
  };

  const toggle = (value: string) => {
    const wasJustHovered =
      performance.now() - hoverOpenedAt < HOVER_CLICK_GUARD_MS;

    cancelTimer();

    if (model.value !== value) {
      model.value = value;
    } else if (!wasJustHovered) {
      model.value = undefined;
    }
  };

  const scheduleOpen = (value: string) => {
    cancelTimer();

    if (model.value === value) return;

    if (model.value !== undefined || props.openDelay <= 0) {
      openByHover(value);
      return;
    }

    timer = setTimeout(() => openByHover(value), props.openDelay);
  };

  const scheduleClose = () => {
    cancelTimer();
    timer = setTimeout(close, props.closeDelay);
  };

  const getTopLevelItems = () =>
    listRef.value
      ? Array.from(
          listRef.value.querySelectorAll<HTMLElement>(TOP_LEVEL_SELECTOR),
        )
      : [];

  const onListKeydown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement;

    if (!target.matches(TOP_LEVEL_SELECTOR)) return;

    const items = getTopLevelItems();
    const index = items.indexOf(target);
    const nextKey = isRtl.value ? "ArrowLeft" : "ArrowRight";
    const previousKey = isRtl.value ? "ArrowRight" : "ArrowLeft";

    let next: HTMLElement | undefined;

    if (event.key === nextKey) next = items[index + 1];
    if (event.key === previousKey) next = items[index - 1];
    if (event.key === "Home") next = items[0];
    if (event.key === "End") next = items.at(-1);

    if (!next) return;

    event.preventDefault();
    next.focus();
  };

  provide(MATCHA_NAVIGATION_MENU_KEY, {
    value: model,
    list: listRef,
    motion: createNavigationMenuMotion(useShouldReduceMotion()),
    toggle,
    close,
    scheduleOpen,
    scheduleClose,
    cancelTimer,
  });

  onBeforeUnmount(cancelTimer);
</script>
