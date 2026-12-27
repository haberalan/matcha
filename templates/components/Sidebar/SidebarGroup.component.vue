<template>
  <div
    v-bind="attrs"
    role="group"
    data-sidebar="group"
    :aria-labelledby="hasLabel ? labelId : undefined"
    :class="sidebarGroupStyles(rootClass)"
    :style="rootStyle"
  >
    <mt-collapsible
      v-if="props.collapsible"
      :open="isContentVisible"
      @update:open="open = $event"
    >
      <template #trigger="{ props: triggerProps }">
        <button
          v-show="!sidebar.iconOnly.value"
          :id="labelId"
          type="button"
          v-bind="triggerProps"
          :class="sidebarGroupLabelStyles({ collapsible: true })"
        >
          <span class="truncate">
            <slot name="label">{{ props.label }}</slot>
          </span>
          <mt-icon
            name="chevron-down"
            :class="
              sidebarGroupChevronStyles({
                open: isContentVisible,
                animated: sidebar.animated.value,
              })
            "
          />
        </button>
      </template>
      <slot />
    </mt-collapsible>

    <template v-else>
      <div
        v-if="hasLabel"
        :id="labelId"
        :class="
          sidebarGroupLabelStyles(
            { collapsible: false },
            sidebar.iconOnly.value ? 'sr-only' : undefined,
          )
        "
      >
        <slot name="label">{{ props.label }}</slot>
      </div>
      <slot />
    </template>
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MtCollapsible } from "../Collapsible";
  import { MtIcon } from "../Icon";
  import { useSidebar } from "./Sidebar.context";
  import {
    sidebarGroupChevronStyles,
    sidebarGroupLabelStyles,
    sidebarGroupStyles,
  } from "./Sidebar.styles";
  import type {
    MtSidebarGroupProps,
    MtSidebarGroupSlots,
  } from "./Sidebar.types";

  const props = defineProps<MtSidebarGroupProps>();

  const slots = defineSlots<MtSidebarGroupSlots>();

  const open = defineModel<boolean | undefined>("open", {
    default: undefined,
  });

  defineOptions({
    inheritAttrs: false,
  });

  const sidebar = useSidebar();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const labelId = useId();

  const hasLabel = computed(() => Boolean(props.label || slots.label));

  const isContentVisible = computed(
    () => (open.value ?? props.defaultOpen) || sidebar.iconOnly.value,
  );
</script>
