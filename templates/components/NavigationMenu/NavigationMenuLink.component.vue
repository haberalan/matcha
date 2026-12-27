<template>
  <li
    v-if="isTopLevel"
    :class="navigationMenuItemStyles(rootClass)"
    :style="rootStyle"
  >
    <mt-link
      v-bind="linkBindings"
      data-matcha-navigation-menu-top
      :class="navigationMenuLinkStyles({ topLevel: true })"
      @click="onClick"
      @pointerenter="onTopLevelPointerenter"
    >
      <slot />
    </mt-link>
  </li>
  <mt-link
    v-else
    v-bind="linkBindings"
    :class="navigationMenuLinkStyles({ topLevel: false }, rootClass)"
    :style="rootStyle"
    @click="onClick"
  >
    <slot />
  </mt-link>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MtLink } from "../Link";
  import {
    MATCHA_NAVIGATION_MENU_ITEM_KEY,
    MATCHA_NAVIGATION_MENU_KEY,
  } from "./NavigationMenu.context";
  import type {
    MtNavigationMenuLinkEmits,
    MtNavigationMenuLinkProps,
    MtNavigationMenuLinkSlots,
  } from "./NavigationMenu.types";
  import {
    navigationMenuItemStyles,
    navigationMenuLinkStyles,
  } from "./NavigationMenu.styles";

  const props = withDefaults(defineProps<MtNavigationMenuLinkProps>(), {
    active: undefined,
    external: undefined,
  });

  const emit = defineEmits<MtNavigationMenuLinkEmits>();

  defineSlots<MtNavigationMenuLinkSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const SELECT_EVENT = "matcha-navigation-menu-select";

  const navigation = inject(MATCHA_NAVIGATION_MENU_KEY, null);
  const item = inject(MATCHA_NAVIGATION_MENU_ITEM_KEY, null);

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const isTopLevel = computed(() => Boolean(navigation) && !item);

  const linkBindings = computed(() => ({
    ...attrs.value,
    href: props.href,
    to: props.to,
    external: props.external,
    target: props.target,
    raw: true,
    ...(props.active !== undefined && {
      "aria-current": props.active ? ("page" as const) : undefined,
    }),
    "data-active": props.active ? "" : undefined,
  }));

  const onClick = () => {
    const selectEvent = new CustomEvent(SELECT_EVENT, { cancelable: true });

    emit("select", selectEvent);

    if (!selectEvent.defaultPrevented) navigation?.close();
  };

  const onTopLevelPointerenter = (event: PointerEvent) => {
    if (event.pointerType !== "touch") navigation?.scheduleClose();
  };
</script>
