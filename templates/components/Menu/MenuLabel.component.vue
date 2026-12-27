<template>
  <div
    v-bind="attrs"
    :class="menuLabelStyles({ inset: props.inset }, rootClass)"
    :style="rootStyle"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import type { MtMenuLabelProps, MtMenuSlots } from "./Menu.types";
  import { menuLabelStyles } from "./Menu.styles";

  const props = defineProps<MtMenuLabelProps>();

  defineSlots<MtMenuSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
