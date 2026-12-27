<template>
  <div
    v-bind="attrs"
    data-sidebar="header"
    :class="sidebarSectionStyles(rootClass)"
    :style="rootStyle"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { sidebarSectionStyles } from "./Sidebar.styles";
  import type { MtSidebarSectionSlots } from "./Sidebar.types";

  defineSlots<MtSidebarSectionSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
