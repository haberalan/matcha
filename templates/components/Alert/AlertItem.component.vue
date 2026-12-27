<template>
  <div
    :class="alertItemStyles({ dismissible: props.dismissible })"
    :data-variant="variant"
  >
    <div class="flex min-w-0 gap-4">
      <mt-icon
        v-if="iconName"
        :name="iconName"
        :class="alertIconStyles({ variant })"
      />
      <div class="flex min-w-0 flex-col gap-1 wrap-anywhere">
        <p :class="alertTitleStyles()">{{ props.title }}</p>
        <p v-if="props.description" :class="alertDescriptionStyles()">
          {{ props.description }}
        </p>
      </div>
    </div>
    <mt-button
      v-if="props.action"
      size="sm"
      :variant="props.action.variant ?? 'outline'"
      @click="runAction"
    >
      {{ props.action.label }}
    </mt-button>
    <button
      v-if="props.dismissible"
      type="button"
      :class="alertCloseStyles()"
      :aria-label="props.dismissLabel"
      @click="emit('close')"
    >
      <mt-icon name="close" class="size-4" />
    </button>
    <motion.div
      v-if="showProgress"
      aria-hidden="true"
      :class="alertProgressStyles()"
      :style="{ width }"
    />
  </div>
</template>

<script setup lang="ts">
  import {
    animate,
    motion,
    useMotionValue,
    type AnimationPlaybackControls,
  } from "motion-v";
  import { MtButton } from "../Button";
  import { MtIcon } from "../Icon";
  import { ALERT_DURATION } from "./composables";
  import type { MtAlertItemEmits, MtAlertItemProps } from "./Alert.types";
  import {
    ALERT_VARIANT_ICONS,
    alertCloseStyles,
    alertDescriptionStyles,
    alertIconStyles,
    alertItemStyles,
    alertProgressStyles,
    alertTitleStyles,
  } from "./Alert.styles";

  const props = defineProps<MtAlertItemProps>();

  const emit = defineEmits<MtAlertItemEmits>();

  const variant = computed(() => props.variant ?? "default");

  const iconName = computed(() => {
    if (props.icon) return props.icon;
    if (variant.value === "default") return undefined;

    return ALERT_VARIANT_ICONS[variant.value];
  });

  const duration = computed(
    () => props.duration ?? props.defaultDuration ?? ALERT_DURATION,
  );

  const showProgress = computed(
    () => props.progress && Number.isFinite(duration.value),
  );

  const width = useMotionValue("100%");

  let controls: AnimationPlaybackControls | undefined;

  const startProgress = () => {
    controls?.stop();
    width.set("100%");

    if (!showProgress.value) return;

    controls = animate(width, "0%", {
      duration: duration.value / 1000,
      ease: "linear",
    });

    if (props.paused) controls.pause();
  };

  const runAction = () => {
    props.action?.onClick();
    emit("close");
  };

  onMounted(startProgress);

  watch(
    () => [
      props.title,
      props.description,
      props.variant,
      props.icon,
      props.action,
      props.dismissible,
      props.progress,
      duration.value,
    ],
    startProgress,
  );

  watch(
    () => props.paused,
    (paused) => {
      if (paused) controls?.pause();
      else controls?.play();
    },
  );

  onBeforeUnmount(() => controls?.stop());
</script>
