<template>
  <div
    v-bind="attrs"
    role="group"
    :aria-label="props.label"
    :class="rootClass"
    :style="rootStyle"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MATCHA_MENU_RADIO_GROUP_KEY } from "./Menu.context";
  import type { MtMenuRadioGroupProps, MtMenuSlots } from "./Menu.types";

  const props = defineProps<MtMenuRadioGroupProps>();

  defineSlots<MtMenuSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const model = defineModel<string>();

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  provide(MATCHA_MENU_RADIO_GROUP_KEY, {
    value: computed(() => model.value),
    select: (value) => {
      model.value = value;
    },
  });
</script>
