<template>
  <component
    :is="tag"
    v-bind="rootBindings"
    :class="
      badgeStyles(
        {
          variant: props.variant,
          size: props.size,
          rounded: props.rounded,
          interactive,
        },
        rootClass,
      )
    "
    :style="rootStyle"
    :data-disabled="props.disabled || undefined"
    data-badge
  >
    <mt-icon
      v-if="props.icon"
      :name="props.icon"
      :class="iconStyles({ size: props.size, position: props.iconPosition })"
    />
    <slot />
  </component>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MtLink } from "../Link";
  import { MtIcon } from "../Icon";
  import type { MtBadgeProps, MtBadgeSlots } from "./Badge.types";
  import { badgeStyles, iconStyles } from "./Badge.styles";

  const props = withDefaults(defineProps<MtBadgeProps>(), {
    variant: "default",
    size: "md",
    iconPosition: "left",
  });

  defineSlots<MtBadgeSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const isClickable = computed(() => Boolean(attrs.value.onClick));

  const tag = computed(() => {
    if (props.link) return MtLink;
    if (isClickable.value) return "button";

    return "span";
  });

  const interactive = computed(
    () => (Boolean(props.link) || isClickable.value) && !props.disabled,
  );

  const rootBindings = computed(() => {
    if (props.link) {
      return {
        ...attrs.value,
        ...props.link,
        raw: true,
        disabled: props.disabled,
      };
    }

    if (isClickable.value) {
      return { ...attrs.value, type: "button", disabled: props.disabled };
    }

    return {
      ...attrs.value,
      "aria-disabled": props.disabled || undefined,
    };
  });
</script>
