<template>
  <component
    :is="props.as"
    v-bind="attrs"
    data-sidebar="inset"
    :class="
      sidebarInsetStyles(
        { variant: sidebar.layout.variant, attached },
        rootClass,
      )
    "
    :style="rootStyle"
  >
    <slot />
  </component>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { useSidebar } from "./Sidebar.context";
  import { sidebarInsetStyles } from "./Sidebar.styles";
  import type {
    MtSidebarInsetProps,
    MtSidebarSectionSlots,
  } from "./Sidebar.types";

  const props = withDefaults(defineProps<MtSidebarInsetProps>(), {
    as: "main",
  });

  defineSlots<MtSidebarSectionSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const sidebar = useSidebar();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const attached = computed(() => {
    const { side, variant, collapsible } = sidebar.layout;
    const isOffcanvasCollapsed =
      collapsible === "offcanvas" && sidebar.state.value === "collapsed";

    if (variant !== "inset" || isOffcanvasCollapsed) return "none";

    return side;
  });
</script>
