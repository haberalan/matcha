<template>
  <client-only>
    <teleport to="body">
      <section
        v-bind="attrs"
        :aria-label="t.region"
        data-matcha-overlay
        :class="alertRegionStyles(rootClass)"
        :style="[rootStyle, { zIndex: NOTIFICATION_Z }]"
      >
        <ol :class="alertListStyles()" v-bind="listeners">
          <animate-presence
            :initial="false"
            mode="popLayout"
            @exit-complete="onExitComplete"
          >
            <motion.li
              v-for="alert in items"
              :key="alert.id"
              layout
              class="pointer-events-auto"
              :initial="{ opacity: 0, y: 50, scale: 0.5 }"
              :animate="{ opacity: 1, y: 0, scale: 1 }"
              :exit="exit"
              :transition="transition"
            >
              <mt-alert-item
                v-bind="alert"
                :default-duration="props.duration"
                :paused="isPaused"
                :dismiss-label="t.dismiss"
                @close="close(alert.id)"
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
  import MtAlertItem from "./AlertItem.component.vue";
  import { ALERT_DURATION, getAlertQueue } from "./composables";
  import { ALERT_MESSAGES } from "./Alert.messages";
  import type { MtAlertEntry, MtAlertProps, MtAlertSlots } from "./Alert.types";
  import { alertListStyles, alertRegionStyles } from "./Alert.styles";

  const props = withDefaults(defineProps<MtAlertProps>(), {
    duration: ALERT_DURATION,
  });

  defineSlots<MtAlertSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("alert", ALERT_MESSAGES, () => ({
    region: props.label,
    dismiss: props.dismissLabel,
  }));

  const queue = getAlertQueue();

  const {
    items,
    isPaused,
    politeAnnouncements,
    urgentAnnouncements,
    listeners,
    onExitComplete,
  } = useNotificationRegion<MtAlertEntry>({
    queue,
    duration: () => props.duration,
    isUrgent: (alert) => alert.variant === "error",
    describe: (alert) =>
      [alert.title, alert.description].filter(Boolean).join(". "),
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
