<template>
  <ul
    v-if="!isHiddenSubmenu"
    v-bind="attrs"
    :data-sidebar="isSub ? 'menu-sub' : 'menu'"
    :class="sidebarMenuStyles({ sub: isSub }, rootClass)"
    :style="rootStyle"
  >
    <slot />
  </ul>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import {
    MATCHA_SIDEBAR_MENU_ITEM_KEY,
    MATCHA_SIDEBAR_MENU_KEY,
    useSidebar,
  } from "./Sidebar.context";
  import { sidebarMenuStyles } from "./Sidebar.styles";
  import type { MtSidebarSectionSlots } from "./Sidebar.types";

  defineSlots<MtSidebarSectionSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const sidebar = useSidebar();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const isSub = inject(MATCHA_SIDEBAR_MENU_ITEM_KEY, false);

  const isHiddenSubmenu = computed(() => isSub && sidebar.iconOnly.value);

  provide(MATCHA_SIDEBAR_MENU_KEY, { sub: isSub });
</script>
