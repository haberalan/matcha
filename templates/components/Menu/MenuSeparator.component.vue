<template>
  <mt-separator
    v-bind="attrs"
    :class="menuSeparatorStyles(rootClass)"
    :style="rootStyle"
  />
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MtSeparator } from "../Separator";
  import { menuSeparatorStyles } from "./Menu.styles";

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();
</script>
