<template>
  <client-only>
    <teleport to="body">
      <animate-presence @exit-complete="onExitComplete">
        <motion.div
          v-if="isOpen"
          class="fixed inset-0"
          data-matcha-overlay
          data-matcha-modal
          :data-matcha-modal-id="layerId"
          :style="{ zIndex }"
          initial="closed"
          animate="open"
          exit="closed"
          :variants="ROOT_VARIANTS"
          :transition="transition"
        >
          <motion.div
            :class="modalOverlayStyles(props.overlayClass)"
            aria-hidden="true"
            :variants="OVERLAY_VARIANTS"
            :transition="fadeTransition"
          />
          <motion.div
            :class="drawerPositionerStyles({ side: props.side })"
            :variants="PANEL_VARIANTS[props.side]"
            :transition="fadeTransition"
          >
            <div
              ref="panel"
              role="dialog"
              aria-modal="true"
              tabindex="-1"
              data-state="open"
              :data-side="props.side"
              :data-dragging="isDragging || undefined"
              :aria-labelledby="hasTitle ? titleId : undefined"
              :aria-describedby="hasDescription ? descriptionId : undefined"
              :aria-busy="props.loading || undefined"
              :class="drawerStyles({ side: props.side }, rootClass)"
              :style="[rootStyle, dragStyle]"
              v-bind="attrs"
            >
              <div
                aria-hidden="true"
                data-drawer-handle
                :class="drawerHandleStyles({ side: props.side })"
                @pointerdown="onDragStart"
                @pointermove="onDragMove"
                @pointerup="onDragEnd"
                @pointercancel="onDragCancel"
                @lostpointercapture="onDragCancel"
              >
                <span :class="drawerHandleBarStyles({ axis })" />
              </div>
              <div :class="drawerBodyStyles({ side: props.side })">
                <div :class="drawerContentStyles({ side: props.side })">
                  <div
                    v-if="hasTitle || hasDescription"
                    :class="drawerHeaderStyles({ withClose: props.showClose })"
                  >
                    <h2
                      v-if="hasTitle"
                      :id="titleId"
                      :class="drawerTitleStyles()"
                    >
                      <slot name="title">{{ props.title }}</slot>
                    </h2>
                    <p
                      v-if="hasDescription"
                      :id="descriptionId"
                      :class="drawerDescriptionStyles()"
                    >
                      <slot name="description">{{ props.description }}</slot>
                    </p>
                  </div>
                  <slot v-bind="slotProps" />
                  <div v-if="slots.footer" :class="drawerFooterStyles()">
                    <slot name="footer" v-bind="slotProps" />
                  </div>
                </div>
                <button
                  v-if="props.showClose"
                  type="button"
                  :class="drawerCloseStyles({ side: props.side })"
                  :aria-label="t.close"
                  :disabled="props.loading"
                  @click="close"
                >
                  <mt-icon name="close" class="size-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </animate-presence>
    </teleport>
  </client-only>
</template>

<script setup lang="ts">
  import { AnimatePresence, motion } from "motion-v";
  import type { CSSProperties } from "vue";
  import {
    useDialog,
    useForwardedAttrs,
    useGpuAcceleration,
    useMessages,
    useShouldReduceMotion,
  } from "~/composables";
  import { MtIcon } from "../Icon";
  import { modalOverlayStyles } from "../Modal/Modal.styles";
  import { DRAWER_MESSAGES } from "./Drawer.messages";
  import type {
    MtDrawerEmits,
    MtDrawerProps,
    MtDrawerSlotProps,
    MtDrawerSlots,
  } from "./Drawer.types";
  import {
    drawerBodyStyles,
    drawerCloseStyles,
    drawerContentStyles,
    drawerDescriptionStyles,
    drawerFooterStyles,
    drawerHandleBarStyles,
    drawerHandleStyles,
    drawerHeaderStyles,
    drawerPositionerStyles,
    drawerStyles,
    drawerTitleStyles,
  } from "./Drawer.styles";

  const props = withDefaults(defineProps<MtDrawerProps>(), {
    side: "bottom",
  });

  const emit = defineEmits<MtDrawerEmits>();

  const slots = defineSlots<MtDrawerSlots>();

  const open = defineModel<boolean>("open", { default: false });

  defineOptions({
    inheritAttrs: false,
  });

  const ROOT_VARIANTS = { open: {}, closed: {} };

  const OVERLAY_VARIANTS = {
    open: { opacity: 1 },
    closed: { opacity: 0 },
  };

  const PANEL_VARIANTS = {
    left: { open: { x: 0, opacity: 1 }, closed: { x: "-100%", opacity: 0 } },
    right: { open: { x: 0, opacity: 1 }, closed: { x: "100%", opacity: 0 } },
    top: { open: { y: 0, opacity: 1 }, closed: { y: "-100%", opacity: 0 } },
    bottom: { open: { y: 0, opacity: 1 }, closed: { y: "100%", opacity: 0 } },
  };

  const DISMISS_DISTANCE_RATIO = 0.25;
  const DISMISS_VELOCITY = 0.5;
  const VELOCITY_WINDOW_MS = 100;
  const LOCKED_RESISTANCE = 0.1;

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("drawer", DRAWER_MESSAGES, () => ({
    close: props.closeLabel,
  }));

  const panelRef = useTemplateRef<HTMLElement>("panel");

  const isDismissible = computed(() => !props.persistent && !props.loading);

  const {
    layerId,
    zIndex,
    isOpen,
    titleId,
    descriptionId,
    close,
    onExitComplete,
  } = useDialog({
    open,
    content: panelRef,
    dismissible: isDismissible,
    onPointerDownOutside: (event) => emit("pointerDownOutside", event),
  });

  const shouldReduceMotion = useShouldReduceMotion();

  const transition = computed(() => ({
    duration: shouldReduceMotion.value ? 0 : 0.3,
    ease: "easeInOut" as const,
  }));

  const fadeTransition = computed(() => ({
    ...transition.value,
    repeatType: "mirror" as const,
  }));

  useGpuAcceleration();

  const hasTitle = computed(() => Boolean(props.title || slots.title));

  const hasDescription = computed(() =>
    Boolean(props.description || slots.description),
  );

  const slotProps = computed<MtDrawerSlotProps>(() => ({
    close,
    titleId,
    descriptionId,
  }));

  const axis = computed(() =>
    props.side === "top" || props.side === "bottom" ? "y" : "x",
  );

  const dismissDirection = computed(() =>
    props.side === "bottom" || props.side === "right" ? 1 : -1,
  );

  const dragOffset = ref(0);
  const isDragging = ref(false);

  interface DragSample {
    position: number;
    time: number;
  }

  interface Drag {
    pointerId: number;
    start: number;
    size: number;
    samples: DragSample[];
  }

  let drag: Drag | null = null;

  const pointerPosition = (event: PointerEvent) =>
    axis.value === "y" ? event.clientY : event.clientX;

  const addSample = (samples: DragSample[], event: PointerEvent) => [
    ...samples.filter(
      ({ time }) => event.timeStamp - time <= VELOCITY_WINDOW_MS,
    ),
    { position: pointerPosition(event), time: event.timeStamp },
  ];

  const getVelocity = (samples: DragSample[]) => {
    const first = samples[0];
    const last = samples.at(-1);

    if (!first || !last || last.time === first.time) return 0;

    return (
      ((last.position - first.position) * dismissDirection.value) /
      (last.time - first.time)
    );
  };

  const onDragStart = (event: PointerEvent) => {
    const panel = panelRef.value;

    if (event.button !== 0 || !panel || drag) return;

    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);

    drag = {
      pointerId: event.pointerId,
      start: pointerPosition(event),
      size: axis.value === "y" ? panel.offsetHeight : panel.offsetWidth,
      samples: addSample([], event),
    };
    isDragging.value = true;
  };

  const onDragMove = (event: PointerEvent) => {
    if (drag?.pointerId !== event.pointerId) return;

    const distance =
      (pointerPosition(event) - drag.start) * dismissDirection.value;
    const resistance = isDismissible.value ? 1 : LOCKED_RESISTANCE;

    drag.samples = addSample(drag.samples, event);
    dragOffset.value = Math.max(0, distance * resistance);
  };

  const endDrag = async (event: PointerEvent, canDismiss: boolean) => {
    if (drag?.pointerId !== event.pointerId) return;

    const velocity = getVelocity(addSample(drag.samples, event));
    const isFarEnough = dragOffset.value > drag.size * DISMISS_DISTANCE_RATIO;

    drag = null;
    isDragging.value = false;

    const shouldClose =
      canDismiss &&
      isDismissible.value &&
      (isFarEnough || velocity > DISMISS_VELOCITY);

    if (shouldClose) {
      close();
      await nextTick();
    }

    if (isOpen.value) dragOffset.value = 0;
  };

  const onDragEnd = (event: PointerEvent) => endDrag(event, true);

  const onDragCancel = (event: PointerEvent) => endDrag(event, false);

  const dragStyle = computed<CSSProperties>(() => {
    const offset = dragOffset.value * dismissDirection.value;
    const translate =
      axis.value === "y"
        ? `translate3d(0, ${offset}px, 0)`
        : `translate3d(${offset}px, 0, 0)`;

    return {
      transform: dragOffset.value === 0 ? undefined : translate,
      transition:
        isDragging.value || shouldReduceMotion.value
          ? "none"
          : "transform 200ms ease-out",
    };
  });

  watch(isOpen, (value) => {
    if (!value) return;

    drag = null;
    isDragging.value = false;
    dragOffset.value = 0;
  });
</script>
