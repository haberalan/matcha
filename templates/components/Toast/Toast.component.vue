<template>
  <client-only>
    <teleport to="body">
      <section
        v-bind="attrs"
        :aria-label="t.region"
        data-matcha-overlay
        :class="toastRegionStyles(rootClass)"
        :style="[rootStyle, { zIndex: NOTIFICATION_Z }]"
      >
        <ol :class="toastListStyles()" v-bind="listeners">
          <animate-presence
            :initial="false"
            mode="popLayout"
            @exit-complete="onExitComplete"
          >
            <motion.li
              v-for="toast in items"
              :key="toast.id"
              layout
              class="pointer-events-auto max-w-full"
              :initial="{ opacity: 0, y: 50, scale: 0.5 }"
              :animate="{ opacity: 1, y: 0, scale: 1 }"
              :exit="exit"
              :transition="transition"
            >
              <mt-toast-item
                v-bind="toast"
                :dismiss-label="t.dismiss"
                @close="close(toast.id)"
              />
            </motion.li>
          </animate-presence>
        </ol>
        <div class="sr-only" role="status">
          <p v-for="entry in politeAnnouncements" :key="entry.id">
            {{ entry.text }}
          </p>
        </div>
        <div class="sr-only" role="alert">
          <p v-for="entry in urgentAnnouncements" :key="entry.id">
            {{ entry.text }}
          </p>
        </div>
      </section>
    </teleport>
  </client-only>
  <slot />
</template>

<script setup lang="ts">
  import { AnimatePresence, motion } from "motion-v";
  import {
    NOTIFICATION_Z,
    useForwardedAttrs,
    useMessages,
    useNotificationRegion,
    useShouldReduceMotion,
  } from "~/composables";
  import MtToastItem from "./ToastItem.component.vue";
  import { getToastQueue, TOAST_DURATION } from "./composables";
  import { TOAST_MESSAGES } from "./Toast.messages";
  import type { MtToastEntry, MtToastProps, MtToastSlots } from "./Toast.types";
  import { toastListStyles, toastRegionStyles } from "./Toast.styles";

  const props = withDefaults(defineProps<MtToastProps>(), {
    duration: TOAST_DURATION,
  });

  defineSlots<MtToastSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("toast", TOAST_MESSAGES, () => ({
    region: props.label,
    dismiss: props.dismissLabel,
  }));

  const queue = getToastQueue();

  const {
    items,
    politeAnnouncements,
    urgentAnnouncements,
    listeners,
    onExitComplete,
  } = useNotificationRegion<MtToastEntry>({
    queue,
    duration: () => props.duration,
    isUrgent: (toast) => toast.variant === "error",
    describe: (toast) =>
      [toast.title, toast.description].filter(Boolean).join(". "),
  });

  const shouldReduceMotion = useShouldReduceMotion();

  const transition = computed(() =>
    shouldReduceMotion.value ? { duration: 0 } : undefined,
  );

  const exit = computed(() => ({
    opacity: 0,
    scale: 0.5,
    pointerEvents: "none" as const,
    transition: { duration: shouldReduceMotion.value ? 0 : 0.2 },
  }));

  const close = (id: string) => queue?.close(id);
</script>
