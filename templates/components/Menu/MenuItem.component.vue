<template>
  <component
    :is="tag"
    :ref="setItemElement"
    v-bind="itemAttrs"
    role="menuitem"
    :tabindex="props.disabled ? undefined : -1"
    data-matcha-menu-item
    :data-text-value="props.textValue"
    :data-variant="props.variant"
    :data-disabled="props.disabled ? '' : undefined"
    :aria-disabled="props.disabled || undefined"
    :class="
      menuItemStyles({ variant: props.variant, inset: props.inset }, rootClass)
    "
    :style="rootStyle"
    @click="onClick"
    @keydown="onKeydown"
    @pointermove="onPointermove"
    @pointerleave="onPointerleave"
  >
    <slot />
  </component>
</template>

<script setup lang="ts">
  import {
    useForwardedAttrs,
    useMenuItem,
    useTriggerElement,
  } from "~/composables";
  import { MtLink } from "../Link";
  import type {
    MtMenuItemEmits,
    MtMenuItemProps,
    MtMenuSlots,
  } from "./Menu.types";
  import { menuItemStyles } from "./Menu.styles";

  const props = withDefaults(defineProps<MtMenuItemProps>(), {
    variant: "default",
  });

  const emit = defineEmits<MtMenuItemEmits>();

  defineSlots<MtMenuSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const { element: itemElement, setElement: setItemElement } =
    useTriggerElement();

  const isLink = computed(
    () => !props.disabled && Boolean(props.href || props.to),
  );

  const tag = computed(() => (isLink.value ? MtLink : "div"));

  const itemAttrs = computed(() => {
    if (!isLink.value) return attrs.value;

    return { ...attrs.value, href: props.href, to: props.to, raw: true };
  });

  const { onClick, onKeydown, onPointermove, onPointerleave } = useMenuItem(
    itemElement,
    {
      disabled: () => props.disabled,
      onSelect: (event) => emit("select", event),
    },
  );
</script>
