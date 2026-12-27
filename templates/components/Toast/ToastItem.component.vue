<template>
  <div :class="toastItemStyles()" :data-variant="variant">
    <mt-icon
      v-if="iconName"
      :name="iconName"
      :class="toastIconStyles({ variant })"
    />
    <div class="flex min-w-0 flex-1 flex-col py-0.5 wrap-anywhere">
      <p class="font-500">{{ props.title }}</p>
      <p v-if="props.description" class="text-xs text-muted-foreground">
        {{ props.description }}
      </p>
    </div>
    <button
      v-if="props.action"
      type="button"
      :class="toastActionStyles()"
      @click="runAction"
    >
      {{ props.action.label }}
    </button>
    <button
      v-if="props.dismissible"
      type="button"
      :class="toastCloseStyles()"
      :aria-label="props.dismissLabel"
      @click="emit('close')"
    >
      <mt-icon name="close" class="size-3.5" />
    </button>
  </div>
</template>

<script setup lang="ts">
  import { MtIcon } from "../Icon";
  import type { MtToastItemEmits, MtToastItemProps } from "./Toast.types";
  import {
    TOAST_VARIANT_ICONS,
    toastActionStyles,
    toastCloseStyles,
    toastIconStyles,
    toastItemStyles,
  } from "./Toast.styles";

  const props = defineProps<MtToastItemProps>();

  const emit = defineEmits<MtToastItemEmits>();

  const variant = computed(() => props.variant ?? "default");

  const iconName = computed(() => {
    if (props.icon) return props.icon;
    if (variant.value === "default") return undefined;

    return TOAST_VARIANT_ICONS[variant.value];
  });

  const runAction = () => {
    props.action?.onClick();
    emit("close");
  };
</script>
