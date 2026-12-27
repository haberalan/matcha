<template>
  <div
    ref="item"
    v-bind="attrs"
    role="menuitemradio"
    :tabindex="props.disabled ? undefined : -1"
    data-matcha-menu-item
    :data-text-value="props.textValue"
    :data-state="isChecked ? 'checked' : 'unchecked'"
    :data-disabled="props.disabled ? '' : undefined"
    :aria-checked="isChecked"
    :aria-disabled="props.disabled || undefined"
    :class="menuItemStyles({ inset: true }, rootClass)"
    :style="rootStyle"
    @click="onClick"
    @keydown="onKeydown"
    @pointermove="onPointermove"
    @pointerleave="onPointerleave"
  >
    <span :class="menuIndicatorStyles()" aria-hidden="true">
      <span v-if="isChecked" :class="menuRadioDotStyles()" />
    </span>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs, useMenuItem } from "~/composables";
  import { MATCHA_MENU_RADIO_GROUP_KEY } from "./Menu.context";
  import type {
    MtMenuItemEmits,
    MtMenuRadioItemProps,
    MtMenuSlots,
  } from "./Menu.types";
  import {
    menuIndicatorStyles,
    menuItemStyles,
    menuRadioDotStyles,
  } from "./Menu.styles";

  const props = defineProps<MtMenuRadioItemProps>();

  const emit = defineEmits<MtMenuItemEmits>();

  defineSlots<MtMenuSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const group = inject(MATCHA_MENU_RADIO_GROUP_KEY, null);

  if (!group) {
    throw new Error("MtMenuRadioItem must be used inside MtMenuRadioGroup.");
  }

  const itemRef = useTemplateRef<HTMLElement>("item");

  const isChecked = computed(() => group.value.value === props.value);

  const { onClick, onKeydown, onPointermove, onPointerleave } = useMenuItem(
    itemRef,
    {
      disabled: () => props.disabled,
      keepOpenOnSpace: true,
      onSelect: (event) => {
        group.select(props.value);
        emit("select", event);
      },
    },
  );
</script>
