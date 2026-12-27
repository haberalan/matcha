<template>
  <div
    ref="item"
    v-bind="attrs"
    role="menuitemcheckbox"
    :tabindex="props.disabled ? undefined : -1"
    data-matcha-menu-item
    :data-text-value="props.textValue"
    :data-state="state"
    :data-disabled="props.disabled ? '' : undefined"
    :aria-checked="ariaChecked"
    :aria-disabled="props.disabled || undefined"
    :class="menuItemStyles({ inset: true }, rootClass)"
    :style="rootStyle"
    @click="onClick"
    @keydown="onKeydown"
    @pointermove="onPointermove"
    @pointerleave="onPointerleave"
  >
    <span :class="menuIndicatorStyles()" aria-hidden="true">
      <mt-icon v-if="model === 'indeterminate'" name="minus" size="sm" />
      <mt-icon v-else-if="model" name="check" size="sm" />
    </span>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs, useMenuItem } from "~/composables";
  import { MtIcon } from "../Icon";
  import type {
    MtMenuCheckboxItemProps,
    MtMenuCheckboxValue,
    MtMenuItemEmits,
    MtMenuSlots,
  } from "./Menu.types";
  import { menuIndicatorStyles, menuItemStyles } from "./Menu.styles";

  const props = defineProps<MtMenuCheckboxItemProps>();

  const emit = defineEmits<MtMenuItemEmits>();

  defineSlots<MtMenuSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<MtMenuCheckboxValue>({ default: false });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const itemRef = useTemplateRef<HTMLElement>("item");

  const ariaChecked = computed(() =>
    model.value === "indeterminate" ? "mixed" : model.value,
  );

  const state = computed(() => {
    if (model.value === "indeterminate") return "indeterminate";

    return model.value ? "checked" : "unchecked";
  });

  const { onClick, onKeydown, onPointermove, onPointerleave } = useMenuItem(
    itemRef,
    {
      disabled: () => props.disabled,
      keepOpenOnSpace: true,
      onSelect: (event) => {
        model.value = model.value === "indeterminate" ? true : !model.value;
        emit("select", event);
      },
    },
  );
</script>
