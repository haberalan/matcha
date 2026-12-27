<template>
  <mt-sheet
    v-if="sidebar.isMobile.value"
    v-model:open="sidebar.openMobile.value"
    :side="props.side"
    :aria-label="t.label"
    :class="sidebarSheetStyles()"
  >
    <component
      :is="props.as"
      :id="sidebar.sidebarId"
      v-bind="attrs"
      :aria-label="t.label"
      data-sidebar="sidebar"
      data-mobile
      :class="sidebarInnerStyles({ variant: 'sidebar' }, rootClass)"
      :style="rootStyle"
    >
      <slot />
    </component>
  </mt-sheet>

  <div
    v-else
    data-sidebar-wrapper
    :data-state="sidebar.state.value"
    :data-collapsible="collapsedMode"
    :data-variant="props.variant"
    :data-side="props.side"
    :class="sidebarStyles({ position, width, animated }, rootClass)"
    :style="rootStyle"
  >
    <component
      :is="props.as"
      :id="sidebar.sidebarId"
      ref="container"
      v-bind="attrs"
      :aria-label="t.label"
      data-sidebar="sidebar"
      :inert="isHidden || undefined"
      :class="
        sidebarContainerStyles({ variant: props.variant, width, animated })
      "
    >
      <div
        :class="
          sidebarInnerStyles({ variant: props.variant, side: props.side })
        "
      >
        <slot />
      </div>
    </component>
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs, useLocale, useMessages } from "~/composables";
  import { MtSheet } from "../Sheet";
  import { useSidebar } from "./Sidebar.context";
  import { SIDEBAR_MESSAGES } from "./Sidebar.messages";
  import {
    sidebarContainerStyles,
    sidebarInnerStyles,
    sidebarSheetStyles,
    sidebarStyles,
  } from "./Sidebar.styles";
  import type { MtSidebarProps, MtSidebarSlots } from "./Sidebar.types";

  const props = withDefaults(defineProps<MtSidebarProps>(), {
    side: "left",
    variant: "sidebar",
    collapsible: "offcanvas",
    as: "nav",
  });

  defineSlots<MtSidebarSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const sidebar = useSidebar();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("sidebar", SIDEBAR_MESSAGES, () => ({
    label: props.label,
  }));

  const { dir } = useLocale();

  const containerRef = useTemplateRef<HTMLElement>("container");

  watchEffect(() => {
    sidebar.layout.side = props.side;
    sidebar.layout.variant = props.variant;
    sidebar.layout.collapsible = props.collapsible;
  });

  const isCollapsed = computed(() => sidebar.state.value === "collapsed");

  const collapsedMode = computed(() =>
    isCollapsed.value ? props.collapsible : undefined,
  );

  const isHidden = computed(() => collapsedMode.value === "offcanvas");

  const animated = computed(() => sidebar.animated.value);

  const position = computed(() =>
    (props.side === "left") === (dir.value === "ltr") ? "start" : "end",
  );

  const width = computed(() => {
    if (collapsedMode.value === "offcanvas") return "offcanvas";
    if (collapsedMode.value !== "icon") return "expanded";

    return props.variant === "sidebar" ? "icon" : "icon-padded";
  });

  const moveFocusToTrigger = () => {
    const selector = `[aria-controls="${CSS.escape(sidebar.sidebarId)}"]`;

    document.querySelector<HTMLElement>(selector)?.focus();
  };

  watch(isHidden, (hidden) => {
    const container = containerRef.value;

    if (hidden && container?.contains(document.activeElement)) {
      moveFocusToTrigger();
    }
  });
</script>
