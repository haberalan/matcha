<template>
  <div
    v-bind="attrs"
    :class="accordionItemStyles(rootClass)"
    :style="rootStyle"
    :data-state="state"
    :data-disabled="isDisabled || undefined"
  >
    <component :is="headingTag" :class="accordionHeadingStyles()">
      <slot
        name="header"
        :open="isOpen"
        :disabled="isDisabled"
        :toggle="toggle"
        :trigger-attrs="triggerAttrs"
      >
        <button
          v-bind="triggerAttrs"
          :class="accordionTriggerStyles()"
          @click="toggle"
        >
          <span :class="accordionLabelStyles()">{{ props.header }}</span>
          <span :class="accordionChevronStyles()">
            <mt-icon name="chevron-down" class="size-6" />
          </span>
        </button>
      </slot>
    </component>
    <animate-presence :initial="false">
      <motion.div
        v-if="isOpen"
        :id="panelId"
        role="region"
        :aria-labelledby="triggerId"
        :data-state="state"
        :initial="{ opacity: 0, height: 0 }"
        :animate="{ opacity: 1, height: 'auto' }"
        :exit="{ opacity: 0, height: 0, overflow: 'hidden' }"
        :transition="{ duration: reduceMotion ? 0 : 0.15 }"
        :class="accordionPanelStyles({ settled: isSettled })"
        @animation-complete="settle"
      >
        <slot />
      </motion.div>
    </animate-presence>
  </div>
</template>

<script setup lang="ts">
  import { AnimatePresence, motion } from "motion-v";
  import { useForwardedAttrs, useShouldReduceMotion } from "~/composables";
  import { MtIcon } from "../Icon";
  import { MATCHA_ACCORDION_KEY } from "./Accordion.context";
  import {
    accordionChevronStyles,
    accordionHeadingStyles,
    accordionItemStyles,
    accordionLabelStyles,
    accordionPanelStyles,
    accordionTriggerStyles,
  } from "./Accordion.styles";
  import type {
    MtAccordionItemProps,
    MtAccordionItemSlots,
    MtAccordionTriggerAttrs,
  } from "./Accordion.types";

  const props = defineProps<MtAccordionItemProps>();

  defineSlots<MtAccordionItemSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const accordion = inject(MATCHA_ACCORDION_KEY, null);

  if (!accordion) {
    throw new Error("MtAccordionItem must be used inside MtAccordion.");
  }

  const id = useId();
  const triggerId = `${id}-trigger`;
  const panelId = `${id}-panel`;

  const value = computed(() => props.value ?? id);

  const isOpen = computed(() => accordion.isOpen(value.value));

  const isSettled = ref(isOpen.value);

  watch(isOpen, () => {
    isSettled.value = false;
  });

  const settle = (target: unknown) => {
    const isOpenTarget =
      typeof target === "object" &&
      target !== null &&
      "height" in target &&
      target.height === "auto";

    isSettled.value = isOpen.value && isOpenTarget;
  };

  const isDisabled = computed(() => accordion.disabled.value || props.disabled);

  const state = computed(() => (isOpen.value ? "open" : "closed"));

  const headingTag = computed(
    () => `h${props.headingLevel ?? accordion.headingLevel.value}`,
  );

  const reduceMotion = useShouldReduceMotion();

  const triggerAttrs = computed<MtAccordionTriggerAttrs>(() => ({
    id: triggerId,
    type: "button",
    disabled: isDisabled.value,
    "aria-expanded": isOpen.value,
    "aria-controls": isOpen.value ? panelId : undefined,
    "data-state": state.value,
    "data-accordion-trigger": "",
  }));

  const toggle = () => {
    if (isDisabled.value) return;

    accordion.toggle(value.value);
  };
</script>
