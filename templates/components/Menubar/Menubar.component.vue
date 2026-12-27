<template>
  <div
    ref="menubar"
    v-bind="attrs"
    role="menubar"
    aria-orientation="horizontal"
    :aria-label="props.label"
    :dir="dir"
    :class="menubarStyles(rootClass)"
    :style="rootStyle"
    @keydown="onKeydown"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs, useLocale, useRovingFocus } from "~/composables";
  import {
    MATCHA_MENUBAR_KEY,
    type MtMenubarMenuEntry,
  } from "./Menubar.context";
  import type { MtMenubarProps, MtMenubarSlots } from "./Menubar.types";
  import { menubarStyles } from "./Menubar.styles";

  const props = defineProps<MtMenubarProps>();

  defineSlots<MtMenubarSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<string>();

  const TRIGGER_SELECTOR = "[data-matcha-menubar-trigger]:not([data-disabled])";

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const { dir } = useLocale();

  const menubarRef = useTemplateRef<HTMLElement>("menubar");

  const menus = new Map<string, MtMenubarMenuEntry>();

  const { onKeydown, getItems } = useRovingFocus(menubarRef, {
    orientation: "horizontal",
    loop: () => props.loop,
    dir,
    itemSelector: TRIGGER_SELECTOR,
    activeItemSelector: "[data-state='open']",
  });

  const findMenuByTrigger = (trigger: HTMLElement) =>
    [...menus.values()].find((entry) => entry.trigger() === trigger);

  const navigateFrom = (value: string, step: 1 | -1) => {
    const triggers = getItems();
    const current = menus.get(value)?.trigger();
    const index = current ? triggers.indexOf(current) : -1;

    if (index === -1 || triggers.length < 2) return;

    let nextIndex = index + step;

    if (nextIndex < 0 || nextIndex >= triggers.length) {
      if (!props.loop) return;

      nextIndex = (nextIndex + triggers.length) % triggers.length;
    }

    const nextTrigger = triggers[nextIndex]!;

    nextTrigger.focus();
    findMenuByTrigger(nextTrigger)?.show("first");
  };

  provide(MATCHA_MENUBAR_KEY, {
    value: model,
    loop: computed(() => props.loop),
    hasOpenMenu: () => [...menus.values()].some((entry) => entry.isOpen()),
    register: (value, entry) => menus.set(value, entry),
    unregister: (value) => menus.delete(value),
    navigateFrom,
  });
</script>
