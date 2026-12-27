<template>
  <div
    ref="rootRef"
    v-bind="attrs"
    :class="accordionStyles(rootClass)"
    :style="rootStyle"
    :data-disabled="props.disabled || undefined"
    data-orientation="vertical"
    data-accordion-root
    @keydown="handleKeydown"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MATCHA_ACCORDION_KEY } from "./Accordion.context";
  import { accordionStyles } from "./Accordion.styles";
  import type {
    MtAccordionProps,
    MtAccordionSlots,
    MtAccordionValue,
  } from "./Accordion.types";

  const props = withDefaults(defineProps<MtAccordionProps>(), {
    headingLevel: 3,
  });

  const model = defineModel<MtAccordionValue>();

  defineSlots<MtAccordionSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const rootRef = ref<HTMLElement>();

  const usesDefault = ref(model.value === undefined);

  const currentValue = computed<MtAccordionValue>(() =>
    usesDefault.value ? props.defaultValue : model.value,
  );

  watch(
    model,
    () => {
      usesDefault.value = false;
    },
    { flush: "sync" },
  );

  const setValue = (value: MtAccordionValue) => {
    usesDefault.value = false;
    model.value = value;
  };

  const openValues = computed<string[]>(() => {
    const value = currentValue.value;

    if (value === undefined || value === null || value === "") return [];

    return Array.isArray(value) ? value : [value];
  });

  const isOpen = (value: string) => openValues.value.includes(value);

  const toggle = (value: string) => {
    const wasOpen = isOpen(value);

    if (props.multiple) {
      setValue(
        wasOpen
          ? openValues.value.filter((openValue) => openValue !== value)
          : [...openValues.value, value],
      );
      return;
    }

    setValue(wasOpen ? undefined : value);
  };

  const getTriggers = (): HTMLElement[] => {
    const root = rootRef.value;

    if (!root) return [];

    const triggers = root.querySelectorAll<HTMLElement>(
      "[data-accordion-trigger]:not(:disabled)",
    );

    return Array.from(triggers).filter(
      (trigger) => trigger.closest("[data-accordion-root]") === root,
    );
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const target = event.target as HTMLElement | null;
    const triggers = getTriggers();
    const index = target ? triggers.indexOf(target) : -1;

    if (index === -1) return;

    const lastIndex = triggers.length - 1;
    const targetIndexByKey: Record<string, number> = {
      ArrowDown: index === lastIndex ? 0 : index + 1,
      ArrowUp: index === 0 ? lastIndex : index - 1,
      Home: 0,
      End: lastIndex,
    };
    const nextIndex = targetIndexByKey[event.key];

    if (nextIndex === undefined) return;

    event.preventDefault();
    triggers[nextIndex]?.focus();
  };

  provide(MATCHA_ACCORDION_KEY, {
    isOpen,
    toggle,
    disabled: computed(() => props.disabled),
    headingLevel: computed(() => props.headingLevel),
  });
</script>
