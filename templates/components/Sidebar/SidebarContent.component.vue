<template>
  <mt-scroll-area
    v-bind="attrs"
    data-sidebar="content"
    :class="sidebarContentStyles(rootClass)"
    :style="rootStyle"
  >
    <div :class="sidebarContentInnerStyles()">
      <slot />
    </div>
  </mt-scroll-area>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MtScrollArea } from "../ScrollArea";
  import {
    sidebarContentInnerStyles,
    sidebarContentStyles,
  } from "./Sidebar.styles";
  import type { MtSidebarSectionSlots } from "./Sidebar.types";

  defineSlots<MtSidebarSectionSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
