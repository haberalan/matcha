<template>
  <div
    v-bind="attrs"
    :class="collapsibleStyles(rootClass)"
    :style="rootStyle"
    :data-state="isOpen ? 'open' : 'closed'"
    :data-disabled="props.disabled || undefined"
  >
    <slot name="trigger" :props="triggerProps" :open="isOpen">
      <button
        type="button"
        :class="collapsibleTriggerStyles()"
        v-bind="triggerProps"
      >
        <span>{{ props.label }}</span>
        <mt-icon
          name="chevron-down"
          :class="collapsibleChevronStyles({ open: isOpen })"
        />
      </button>
    </slot>
    <animate-presence :initial="false">
      <motion.div
        v-if="isOpen"
        :id="contentId"
        data-state="open"
        :class="collapsibleContentStyles({ settled: isSettled })"
        :initial="{ height: 0, opacity: 0 }"
        :animate="{ height: 'auto', opacity: 1 }"
        :exit="{ height: 0, opacity: 0, overflow: 'hidden' }"
        :transition="transition"
        @animation-complete="isSettled = isOpen"
      >
        <slot :open="isOpen" />
      </motion.div>
    </animate-presence>
  </div>
</template>

<script setup lang="ts">
  import { AnimatePresence, motion } from "motion-v";
  import { useForwardedAttrs, useShouldReduceMotion } from "~/composables";
  import { MtIcon } from "../Icon";
  import type {
    MtCollapsibleProps,
    MtCollapsibleSlots,
    MtCollapsibleTriggerProps,
  } from "./Collapsible.types";
  import {
    collapsibleChevronStyles,
    collapsibleContentStyles,
    collapsibleStyles,
    collapsibleTriggerStyles,
  } from "./Collapsible.styles";

  const props = defineProps<MtCollapsibleProps>();

  defineSlots<MtCollapsibleSlots>();

  const open = defineModel<boolean>("open", { default: false });

  defineOptions({
    inheritAttrs: false,
  });

  if (props.defaultOpen) open.value = true;

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const shouldReduceMotion = useShouldReduceMotion();

  const contentId = useId();

  const isOpen = computed(() => open.value);

  const isSettled = ref(isOpen.value);

  watch(isOpen, () => {
    isSettled.value = false;
  });

  const transition = computed(() => ({
    duration: shouldReduceMotion.value ? 0 : 0.2,
    ease: "easeInOut" as const,
  }));

  const toggle = () => {
    if (props.disabled) return;

    open.value = !open.value;
  };

  const triggerProps = computed<MtCollapsibleTriggerProps>(() => ({
    "aria-expanded": isOpen.value,
    "aria-controls": isOpen.value ? contentId : undefined,
    "data-state": isOpen.value ? "open" : "closed",
    "data-disabled": props.disabled ? "" : undefined,
    disabled: props.disabled,
    onClick: toggle,
  }));
</script>
