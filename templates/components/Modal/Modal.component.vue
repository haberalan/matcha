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
          <div class="scrollbar absolute inset-0 overflow-y-auto">
            <motion.div
              :class="modalViewportStyles()"
              :variants="VIEWPORT_VARIANTS"
              :transition="fadeTransition"
            >
              <div
                ref="panel"
                role="dialog"
                aria-modal="true"
                tabindex="-1"
                data-state="open"
                :aria-labelledby="hasTitle ? titleId : undefined"
                :aria-describedby="hasDescription ? descriptionId : undefined"
                :aria-busy="props.loading || undefined"
                :class="modalStyles({ size: props.size }, rootClass)"
                :style="rootStyle"
                v-bind="attrs"
              >
                <div
                  v-if="hasTitle || hasDescription"
                  :class="modalHeaderStyles({ withClose: props.showClose })"
                >
                  <h2 v-if="hasTitle" :id="titleId" :class="modalTitleStyles()">
                    <slot name="title">{{ props.title }}</slot>
                  </h2>
                  <p
                    v-if="hasDescription"
                    :id="descriptionId"
                    :class="modalDescriptionStyles()"
                  >
                    <slot name="description">{{ props.description }}</slot>
                  </p>
                </div>
                <slot v-bind="slotProps" />
                <div v-if="slots.footer" :class="modalFooterStyles()">
                  <slot name="footer" v-bind="slotProps" />
                </div>
                <button
                  v-if="props.showClose"
                  type="button"
                  :class="modalCloseStyles()"
                  :aria-label="t.close"
                  :disabled="props.loading"
                  @click="close"
                >
                  <mt-icon name="close" class="size-4" />
                </button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </animate-presence>
    </teleport>
  </client-only>
</template>

<script setup lang="ts">
  import { AnimatePresence, motion } from "motion-v";
  import {
    useDialog,
    useForwardedAttrs,
    useGpuAcceleration,
    useMessages,
    useShouldReduceMotion,
  } from "~/composables";
  import { MtIcon } from "../Icon";
  import { MODAL_MESSAGES } from "./Modal.messages";
  import type {
    MtModalEmits,
    MtModalProps,
    MtModalSlotProps,
    MtModalSlots,
  } from "./Modal.types";
  import {
    modalCloseStyles,
    modalDescriptionStyles,
    modalFooterStyles,
    modalHeaderStyles,
    modalOverlayStyles,
    modalStyles,
    modalTitleStyles,
    modalViewportStyles,
  } from "./Modal.styles";

  const props = withDefaults(defineProps<MtModalProps>(), {
    size: "md",
  });

  const emit = defineEmits<MtModalEmits>();

  const slots = defineSlots<MtModalSlots>();

  const open = defineModel<boolean>("open", { default: false });

  defineOptions({
    inheritAttrs: false,
  });

  const ROOT_VARIANTS = { open: {}, closed: {} };

  const OVERLAY_VARIANTS = {
    open: { opacity: 1 },
    closed: { opacity: 0 },
  };

  const VIEWPORT_VARIANTS = {
    open: { scale: 1, opacity: 1 },
    closed: { scale: 0.95, opacity: 0 },
  };

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("modal", MODAL_MESSAGES, () => ({
    close: props.closeLabel,
  }));

  const panelRef = useTemplateRef<HTMLElement>("panel");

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
    dismissible: () => !props.persistent && !props.loading,
    onPointerDownOutside: (event) => emit("pointerDownOutside", event),
  });

  useGpuAcceleration();

  const shouldReduceMotion = useShouldReduceMotion();

  const transition = computed(() => ({
    duration: shouldReduceMotion.value ? 0 : 0.15,
    ease: "easeInOut" as const,
  }));

  const fadeTransition = computed(() => ({
    ...transition.value,
    repeatType: "mirror" as const,
  }));

  const hasTitle = computed(() => Boolean(props.title || slots.title));

  const hasDescription = computed(() =>
    Boolean(props.description || slots.description),
  );

  const slotProps = computed<MtModalSlotProps>(() => ({
    close,
    titleId,
    descriptionId,
  }));
</script>
