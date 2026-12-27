<template>
  <motion.div
    ref="root"
    v-bind="attrs"
    :animate="{ scale: targetScale }"
    :transition="{ duration: shouldReduceMotion ? 0 : props.duration }"
    :class="scaleStyles(rootClass)"
    :style="motionStyle"
  >
    <slot />
  </motion.div>
</template>

<script setup lang="ts">
  import { normalizeStyle, type ComponentPublicInstance } from "vue";
  import { motion } from "motion-v";
  import { useForwardedAttrs, useShouldReduceMotion } from "~/composables";
  import {
    MATCHA_SCALE_KEY,
    type MtScaleProps,
    type MtScaleSlots,
  } from "./Scale.types";
  import { scaleStyles } from "./Scale.styles";

  const props = withDefaults(defineProps<MtScaleProps>(), {
    scale: 0.98,
    duration: 0.3,
  });

  defineSlots<MtScaleSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const rootRef = useTemplateRef<ComponentPublicInstance>("root");

  const transformOrigin = ref("50% 50%");

  const motionStyle = computed(
    () =>
      normalizeStyle([
        { transformOrigin: transformOrigin.value },
        rootStyle.value,
      ]) as Record<string, string | number>,
  );

  const shouldReduceMotion = useShouldReduceMotion();

  const requestCount = ref(0);

  const targetScale = computed(() => {
    if (requestCount.value === 0 || shouldReduceMotion.value) return 1;

    return props.scale;
  });

  const centerOnViewport = () => {
    const el = rootRef.value?.$el;

    if (!(el instanceof HTMLElement)) return;

    const { top } = el.getBoundingClientRect();

    transformOrigin.value = `50% ${window.innerHeight / 2 - top}px`;
  };

  provide(MATCHA_SCALE_KEY, {
    acquire: () => {
      if (requestCount.value === 0) centerOnViewport();

      requestCount.value += 1;
    },
    release: () => {
      requestCount.value = Math.max(0, requestCount.value - 1);
    },
  });
</script>
