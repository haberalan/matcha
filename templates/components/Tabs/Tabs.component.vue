<template>
  <div
    v-bind="attrs"
    :class="tabsStyles({ orientation: props.orientation }, rootClass)"
    :style="rootStyle"
    :data-orientation="props.orientation"
  >
    <div
      ref="listRef"
      role="tablist"
      :aria-label="props.label"
      :aria-orientation="props.orientation"
      :data-orientation="props.orientation"
      :class="
        tabsListStyles({
          variant: props.variant,
          orientation: props.orientation,
        })
      "
      @keydown="onKeydown"
    >
      <button
        v-for="(tab, index) in props.tabs"
        :id="getTriggerId(index)"
        :key="tab.value"
        type="button"
        role="tab"
        :aria-selected="tab.value === current"
        :aria-controls="
          props.forceMount || tab.value === current
            ? getPanelId(index)
            : undefined
        "
        :disabled="tab.disabled"
        :data-state="tab.value === current ? 'active' : 'inactive'"
        :data-disabled="tab.disabled || undefined"
        :data-orientation="props.orientation"
        data-roving-item
        :class="
          tabsTriggerStyles({
            selected: tab.value === current,
            variant: props.variant,
            orientation: props.orientation,
          })
        "
        @click="select(tab)"
        @focus="handleTriggerFocus(tab)"
      >
        <span :class="tabsTriggerLabelStyles()">
          <slot name="trigger" :tab="tab" :selected="tab.value === current">
            <mt-icon v-if="tab.icon" :name="tab.icon" class="size-4" />
            {{ tab.label }}
          </slot>
        </span>
        <animate-presence :initial="false">
          <motion.span
            v-if="tab.value === current"
            :layout-id="layoutId"
            aria-hidden="true"
            :initial="{ opacity: 0 }"
            :animate="{ opacity: 1 }"
            :exit="{ opacity: 0 }"
            :transition="transition"
            :class="
              tabsIndicatorStyles({
                variant: props.variant,
                orientation: props.orientation,
              })
            "
          />
        </animate-presence>
      </button>
    </div>
    <slot name="nav-extra" />
    <template v-if="props.forceMount">
      <div
        v-for="(tab, index) in props.tabs"
        :id="getPanelId(index)"
        :key="tab.value"
        role="tabpanel"
        tabindex="0"
        :aria-labelledby="getTriggerId(index)"
        :hidden="tab.value !== current"
        :data-state="tab.value === current ? 'active' : 'inactive'"
        :class="tabsPanelStyles({ orientation: props.orientation })"
      >
        <slot
          :name="String(tab.value)"
          :tab="tab"
          :selected="tab.value === current"
        >
          <slot name="content" :tab="tab" :selected="tab.value === current" />
        </slot>
      </div>
    </template>
    <animate-presence v-else-if="currentTab" mode="wait" :initial="false">
      <motion.div
        :id="getPanelId(currentIndex)"
        :key="currentTab.value"
        role="tabpanel"
        tabindex="0"
        :aria-labelledby="getTriggerId(currentIndex)"
        data-state="active"
        :initial="{ opacity: 0, y: 4 }"
        :animate="{ opacity: 1, y: 0 }"
        :exit="{ opacity: 0, y: 4 }"
        :transition="transition"
        :class="tabsPanelStyles({ orientation: props.orientation })"
      >
        <slot
          :name="String(currentTab.value)"
          :tab="currentTab"
          :selected="true"
        >
          <slot name="content" :tab="currentTab" :selected="true" />
        </slot>
      </motion.div>
    </animate-presence>
  </div>
</template>

<script setup lang="ts">
  import { AnimatePresence, motion } from "motion-v";
  import {
    useForwardedAttrs,
    useLocale,
    useRovingFocus,
    useShouldReduceMotion,
  } from "~/composables";
  import { MtIcon } from "../Icon";
  import {
    tabsIndicatorStyles,
    tabsListStyles,
    tabsPanelStyles,
    tabsStyles,
    tabsTriggerLabelStyles,
    tabsTriggerStyles,
  } from "./Tabs.styles";
  import type {
    MtTabsItem,
    MtTabsProps,
    MtTabsSlots,
    MtTabsValue,
  } from "./Tabs.types";

  const props = withDefaults(defineProps<MtTabsProps>(), {
    variant: "primary",
    orientation: "horizontal",
    activationMode: "automatic",
  });

  const model = defineModel<MtTabsValue>();

  defineSlots<MtTabsSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const baseId = useId();
  const layoutId = `matcha-tabs-${baseId}`;

  const getTriggerId = (index: number) => `${baseId}-trigger-${index}`;
  const getPanelId = (index: number) => `${baseId}-panel-${index}`;

  const selectedValue = ref<MtTabsValue | undefined>(
    model.value ?? props.defaultValue,
  );

  watch(model, (value) => {
    selectedValue.value = value;
  });

  const current = computed<MtTabsValue | undefined>(() => {
    const isKnownTab = props.tabs.some(
      (tab) => tab.value === selectedValue.value,
    );

    if (isKnownTab) return selectedValue.value;

    return props.tabs.find((tab) => !tab.disabled)?.value;
  });

  const currentIndex = computed(() =>
    props.tabs.findIndex((tab) => tab.value === current.value),
  );

  const currentTab = computed(() => props.tabs[currentIndex.value]);

  const select = (tab: MtTabsItem) => {
    if (tab.disabled) return;

    selectedValue.value = tab.value;
    model.value = tab.value;
  };

  const handleTriggerFocus = (tab: MtTabsItem) => {
    if (props.activationMode === "automatic") select(tab);
  };

  const listRef = ref<HTMLElement>();
  const { dir } = useLocale();

  const { onKeydown } = useRovingFocus(listRef, {
    orientation: () => props.orientation,
    dir,
  });

  const reduceMotion = useShouldReduceMotion();

  const transition = computed(() =>
    reduceMotion.value ? { duration: 0 } : { duration: 0.2, ease: "easeInOut" },
  );
</script>
