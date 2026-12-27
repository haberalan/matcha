<template>
  <mt-kbd
    v-bind="attrs"
    size="sm"
    :class="menuShortcutStyles(rootClass)"
    :style="rootStyle"
  >
    <slot />
  </mt-kbd>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MtKbd } from "../Kbd";
  import type { MtMenuSlots } from "./Menu.types";
  import { menuShortcutStyles } from "./Menu.styles";

  defineSlots<MtMenuSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
