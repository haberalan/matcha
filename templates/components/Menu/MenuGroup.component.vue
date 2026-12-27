<template>
  <div
    v-bind="attrs"
    role="group"
    :aria-labelledby="props.label ? labelId : undefined"
    :class="rootClass"
    :style="rootStyle"
  >
    <mt-menu-label v-if="props.label" :id="labelId" :inset="props.inset">
      {{ props.label }}
    </mt-menu-label>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import MtMenuLabel from "./MenuLabel.component.vue";
  import type { MtMenuGroupProps, MtMenuSlots } from "./Menu.types";

  const props = defineProps<MtMenuGroupProps>();

  defineSlots<MtMenuSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const labelId = useId();
</script>
