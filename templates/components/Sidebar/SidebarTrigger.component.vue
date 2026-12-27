<template>
  <mt-icon-button
    :label="t.toggle"
    :icon="icon"
    variant="ghost"
    size="sm"
    data-sidebar="trigger"
    :class="sidebarTriggerStyles({ collapsible })"
    :aria-expanded="isExpanded"
    :aria-controls="controls"
    :aria-keyshortcuts="sidebar.keyShortcuts.value"
    @click="sidebar.toggle"
  />
</template>

<script setup lang="ts">
  import { useMessages } from "~/composables";
  import { MtIconButton } from "../IconButton";
  import { useSidebar } from "./Sidebar.context";
  import { SIDEBAR_MESSAGES } from "./Sidebar.messages";
  import { sidebarTriggerStyles } from "./Sidebar.styles";
  import type { MtSidebarTriggerProps } from "./Sidebar.types";

  const props = defineProps<MtSidebarTriggerProps>();

  const sidebar = useSidebar();

  const t = useMessages("sidebar", SIDEBAR_MESSAGES, () => ({
    toggle: props.label,
  }));

  const icon = computed(() =>
    sidebar.layout.side === "right"
      ? "layout-sidebar-right"
      : "layout-sidebar-left",
  );

  const collapsible = computed(() => sidebar.layout.collapsible !== "none");

  const isExpanded = computed(() =>
    sidebar.isMobile.value
      ? sidebar.openMobile.value
      : sidebar.state.value === "expanded",
  );

  const controls = computed(() => {
    const isClosedSheet = sidebar.isMobile.value && !sidebar.openMobile.value;

    return isClosedSheet ? undefined : sidebar.sidebarId;
  });
</script>
