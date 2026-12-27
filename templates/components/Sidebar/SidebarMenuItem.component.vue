<template>
  <li
    v-bind="attrs"
    data-sidebar="menu-item"
    :class="sidebarMenuItemStyles(rootClass)"
    :style="rootStyle"
  >
    <slot />
  </li>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MATCHA_SIDEBAR_MENU_ITEM_KEY } from "./Sidebar.context";
  import { sidebarMenuItemStyles } from "./Sidebar.styles";
  import type { MtSidebarSectionSlots } from "./Sidebar.types";

  defineSlots<MtSidebarSectionSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  provide(MATCHA_SIDEBAR_MENU_ITEM_KEY, true);
</script>
