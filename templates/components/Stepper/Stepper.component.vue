<template>
  <div
    v-bind="attrs"
    :class="stepperStyles({ orientation: props.orientation }, rootClass)"
    :style="rootStyle"
    :data-orientation="props.orientation"
  >
    <ol
      ref="list"
      :aria-label="t.label"
      :data-orientation="props.orientation"
      :class="stepperListStyles({ orientation: props.orientation })"
      @keydown="onKeydown"
    >
      <li
        v-for="entry in entries"
        :key="entry.step"
        :data-state="entry.state"
        :data-disabled="entry.item.disabled || undefined"
        :data-error="entry.item.error || undefined"
        :class="stepperItemStyles({ orientation: props.orientation })"
      >
        <button
          type="button"
          data-roving-item
          :class="stepperTriggerStyles()"
          :disabled="!entry.selectable"
          :aria-current="entry.state === 'active' ? 'step' : undefined"
          :aria-describedby="
            entry.hasDescription ? getDescriptionId(entry.step) : undefined
          "
          :data-state="entry.state"
          :data-disabled="entry.item.disabled || undefined"
          @click="select(entry.step)"
        >
          <span
            aria-hidden="true"
            :class="
              stepperIndicatorStyles({
                state: entry.state,
                error: entry.item.error,
              })
            "
          >
            <slot name="indicator" v-bind="entry.slotProps">
              <mt-icon v-if="entry.item.error" name="close" class="size-4" />
              <mt-icon
                v-else-if="entry.state === 'completed'"
                name="check"
                class="size-4"
              />
              <mt-icon
                v-else-if="entry.item.icon"
                :name="entry.item.icon"
                class="size-4"
              />
              <template v-else>{{ entry.step }}</template>
            </slot>
          </span>
          <span
            :class="
              stepperTextStyles({
                collapse: entry.state === 'active' ? undefined : collapse,
              })
            "
          >
            <span
              :class="
                stepperTitleStyles({
                  state: entry.state,
                  error: entry.item.error,
                })
              "
            >
              <slot name="title" v-bind="entry.slotProps">
                {{ entry.item.title }}
              </slot>
              <span v-if="entry.item.error" class="sr-only">
                ({{ t.error }})
              </span>
              <span v-else-if="entry.state === 'completed'" class="sr-only">
                ({{ t.completed }})
              </span>
            </span>
            <span
              v-if="entry.hasDescription"
              :id="getDescriptionId(entry.step)"
              aria-hidden="true"
              :class="stepperDescriptionStyles()"
            >
              <slot name="description" v-bind="entry.slotProps">
                {{ entry.item.description }}
              </slot>
            </span>
          </span>
        </button>
        <mt-separator
          v-if="entry.step < props.items.length"
          decorative
          :orientation="props.orientation"
          :class="
            stepperSeparatorStyles({
              orientation: props.orientation,
              completed:
                entry.step < currentStep || entry.state === 'completed',
            })
          "
        />
      </li>
    </ol>
    <div
      v-if="slots.default"
      :class="stepperContentStyles({ orientation: props.orientation })"
    >
      <slot v-bind="slotProps" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import {
    useForwardedAttrs,
    useLocale,
    useMessages,
    useRovingFocus,
    useShouldReduceMotion,
  } from "~/composables";
  import { MtIcon } from "../Icon";
  import { MtSeparator } from "../Separator";
  import { STEPPER_MESSAGES } from "./Stepper.messages";
  import {
    stepperContentStyles,
    stepperDescriptionStyles,
    stepperIndicatorStyles,
    stepperItemStyles,
    stepperListStyles,
    stepperSeparatorStyles,
    stepperStyles,
    stepperTextStyles,
    stepperTitleStyles,
    stepperTriggerStyles,
  } from "./Stepper.styles";
  import type {
    MtStepperItem,
    MtStepperItemSlotProps,
    MtStepperItemState,
    MtStepperProps,
    MtStepperSlotProps,
    MtStepperSlots,
  } from "./Stepper.types";

  interface StepperEntry {
    item: MtStepperItem;
    step: number;
    state: MtStepperItemState;
    selectable: boolean;
    hasDescription: boolean;
    slotProps: MtStepperItemSlotProps;
  }

  const props = withDefaults(defineProps<MtStepperProps>(), {
    orientation: "horizontal",
  });

  const slots = defineSlots<MtStepperSlots>();

  const model = defineModel<number>({ default: 1 });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("stepper", STEPPER_MESSAGES, () => ({
    label: props.label,
  }));

  const baseId = useId();

  const getDescriptionId = (step: number) => `${baseId}-description-${step}`;

  const currentStep = computed(() =>
    Math.min(Math.max(model.value, 1), props.items.length + 1),
  );

  const isFinished = computed(
    () => props.items.length > 0 && currentStep.value > props.items.length,
  );

  const isCompleted = (item: MtStepperItem, step: number) =>
    !item.error &&
    (item.completed ?? (!item.disabled && step < currentStep.value));

  const getState = (item: MtStepperItem, step: number): MtStepperItemState => {
    if (step === currentStep.value) return "active";
    if (isCompleted(item, step)) return "completed";

    return "inactive";
  };

  const isSelectable = (step: number) => {
    const item = props.items[step - 1];

    if (!item || item.disabled) return false;
    if (props.nonLinear || step <= currentStep.value) return true;

    return props.items
      .slice(0, step - 1)
      .every(
        (previous, index) =>
          previous.disabled || isCompleted(previous, index + 1),
      );
  };

  const entries = computed<StepperEntry[]>(() =>
    props.items.map((item, index) => {
      const step = index + 1;
      const state = getState(item, step);

      return {
        item,
        step,
        state,
        selectable: isSelectable(step),
        hasDescription: Boolean(item.description || slots.description),
        slotProps: { item, step, state },
      };
    }),
  );

  const findEnabledStep = (from: number, direction: 1 | -1) => {
    for (
      let step = from + direction;
      step >= 1 && step <= props.items.length;
      step += direction
    ) {
      if (!props.items[step - 1]?.disabled) return step;
    }

    return null;
  };

  const goTo = (step: number) => {
    const item = props.items[step - 1];

    if (!item || item.disabled) return;

    model.value = step;
  };

  const next = () => {
    const step = findEnabledStep(currentStep.value, 1);

    model.value = step ?? props.items.length + 1;
  };

  const prev = () => {
    const step = findEnabledStep(currentStep.value, -1);

    if (step !== null) goTo(step);
  };

  const select = (step: number) => {
    if (isSelectable(step)) goTo(step);
  };

  const slotProps = computed<MtStepperSlotProps>(() => ({
    step: currentStep.value,
    item: props.items[currentStep.value - 1],
    isFirst: findEnabledStep(currentStep.value, -1) === null,
    isLast: findEnabledStep(currentStep.value, 1) === null,
    isFinished: isFinished.value,
    next,
    prev,
    goTo,
  }));

  const collapse = computed(() => {
    if (props.orientation === "vertical") return undefined;

    const count = props.items.length;

    if (count <= 3) return "lg";
    if (count === 4) return "2xl";
    if (count === 5) return "4xl";
    if (count === 6) return "5xl";

    return "7xl";
  });

  const listRef = useTemplateRef<HTMLElement>("list");
  const { dir } = useLocale();

  const { onKeydown } = useRovingFocus(listRef, {
    orientation: () => props.orientation,
    loop: false,
    dir,
    itemSelector: "[data-roving-item]:not(:disabled)",
    activeItemSelector: "[aria-current='step']",
  });

  const reduceMotion = useShouldReduceMotion();

  const scrollToCurrent = (behavior: ScrollBehavior) => {
    const list = listRef.value;
    const item = list?.querySelector("[aria-current='step']");

    if (!list || !item || props.orientation === "vertical") return;

    const listRect = list.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();

    list.scrollBy({
      left:
        itemRect.left +
        itemRect.width / 2 -
        (listRect.left + listRect.width / 2),
      behavior,
    });
  };

  onMounted(() => scrollToCurrent("instant"));

  watch(
    currentStep,
    () => scrollToCurrent(reduceMotion.value ? "instant" : "smooth"),
    { flush: "post" },
  );

  defineExpose({ next, prev, goTo });
</script>
