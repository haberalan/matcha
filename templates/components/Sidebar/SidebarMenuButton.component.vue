<template>
  <mt-tooltip
    :content="tooltipText"
    :side="tooltipSide"
    :disabled="!showTooltip"
  >
    <template #trigger="{ props: tooltipProps }">
      <component
        :is="isLink ? MtLink : 'button'"
        v-bind="getBindings(tooltipProps)"
      >
        <slot name="icon">
          <mt-icon
            v-if="props.icon"
            :name="props.icon"
            :class="sidebarMenuButtonIconStyles()"
          />
        </slot>
        <span :class="sidebarMenuButtonLabelStyles({ iconOnly })">
          <slot>{{ props.label }}</slot>
        </span>
        <span
          v-if="slots.trailing"
          :class="sidebarMenuButtonTrailingStyles({ iconOnly })"
        >
          <slot name="trailing" />
        </span>
      </component>
    </template>
  </mt-tooltip>
</template>

<script setup lang="ts">
  import { mergeProps } from "vue";
  import { useForwardedAttrs } from "~/composables";
  import { MtIcon } from "../Icon";
  import { MtLink } from "../Link";
  import { MtTooltip, type MtTooltipTriggerProps } from "../Tooltip";
  import { MATCHA_SIDEBAR_MENU_KEY, useSidebar } from "./Sidebar.context";
  import {
    sidebarMenuButtonIconStyles,
    sidebarMenuButtonLabelStyles,
    sidebarMenuButtonStyles,
    sidebarMenuButtonTrailingStyles,
  } from "./Sidebar.styles";
  import type {
    MtSidebarMenuButtonProps,
    MtSidebarMenuButtonSlots,
  } from "./Sidebar.types";

  const props = withDefaults(defineProps<MtSidebarMenuButtonProps>(), {
    size: "md",
    external: undefined,
  });

  const slots = defineSlots<MtSidebarMenuButtonSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const sidebar = useSidebar();
  const menu = inject(MATCHA_SIDEBAR_MENU_KEY, null);

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const isLink = computed(() => Boolean(props.href || props.to));

  const iconOnly = computed(() => sidebar.iconOnly.value);

  const size = computed(() =>
    menu?.sub && props.size === "md" ? "sm" : props.size,
  );

  const tooltipText = computed(() => props.tooltip ?? props.label);

  const showTooltip = computed(
    () => iconOnly.value && Boolean(tooltipText.value),
  );

  const tooltipSide = computed(() =>
    sidebar.layout.side === "right" ? "left" : "right",
  );

  const closeMobileSheet = () => {
    if (isLink.value && sidebar.isMobile.value)
      sidebar.openMobile.value = false;
  };

  const getBindings = (tooltipProps: MtTooltipTriggerProps) => {
    const { "aria-describedby": describedBy, ...triggerProps } = tooltipProps;
    const describesMore = props.tooltip && props.tooltip !== props.label;

    const ownBindings = {
      class: sidebarMenuButtonStyles(
        {
          size: size.value,
          iconOnly: iconOnly.value,
          animated: sidebar.animated.value,
        },
        rootClass.value,
      ),
      style: rootStyle.value,
      "aria-describedby": describesMore ? describedBy : undefined,
      "aria-current": props.active ? ("page" as const) : undefined,
      "data-active": props.active ? "" : undefined,
      "data-sidebar": "menu-button",
      "data-size": size.value,
      onClick: closeMobileSheet,
    };

    const elementBindings = isLink.value
      ? {
          href: props.href,
          to: props.to,
          external: props.external,
          target: props.target,
          disabled: props.disabled,
          raw: true,
        }
      : { type: "button", disabled: props.disabled };

    return mergeProps(triggerProps, attrs.value, elementBindings, ownBindings);
  };
</script>
