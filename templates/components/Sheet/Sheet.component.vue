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
            :class="sheetPositionerStyles({ side: props.side })"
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
              :aria-labelledby="hasTitle ? titleId : undefined"
              :aria-describedby="hasDescription ? descriptionId : undefined"
              :aria-busy="props.loading || undefined"
              :class="
                sheetStyles(
                  { side: props.side, orientation, size: props.size },
                  rootClass,
                )
              "
              :style="rootStyle"
              v-bind="attrs"
            >
              <div
                v-if="hasTitle || hasDescription"
                :class="sheetHeaderStyles({ withClose: props.showClose })"
              >
                <h2 v-if="hasTitle" :id="titleId" :class="sheetTitleStyles()">
                  <slot name="title">{{ props.title }}</slot>
                </h2>
                <p
                  v-if="hasDescription"
                  :id="descriptionId"
                  :class="sheetDescriptionStyles()"
                >
                  <slot name="description">{{ props.description }}</slot>
                </p>
              </div>
              <slot v-bind="slotProps" />
              <div v-if="slots.footer" :class="sheetFooterStyles()">
                <slot name="footer" v-bind="slotProps" />
              </div>
              <button
                v-if="props.showClose"
                type="button"
                :class="sheetCloseStyles()"
                :aria-label="t.close"
                :disabled="props.loading"
                @click="close"
              >
                <mt-icon name="close" class="size-4" />
              </button>
            </div>
          </motion.div>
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
  import { modalOverlayStyles } from "../Modal/Modal.styles";
  import { useScale } from "../Scale";
  import { SHEET_MESSAGES } from "./Sheet.messages";
  import type {
    MtSheetEmits,
    MtSheetProps,
    MtSheetSlotProps,
    MtSheetSlots,
  } from "./Sheet.types";
  import {
    sheetCloseStyles,
    sheetDescriptionStyles,
    sheetFooterStyles,
    sheetHeaderStyles,
    sheetPositionerStyles,
    sheetStyles,
    sheetTitleStyles,
  } from "./Sheet.styles";

  const props = withDefaults(defineProps<MtSheetProps>(), {
    side: "right",
    size: "md",
  });

  const emit = defineEmits<MtSheetEmits>();

  const slots = defineSlots<MtSheetSlots>();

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

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("sheet", SHEET_MESSAGES, () => ({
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

  const scale = useScale();

  useGpuAcceleration();

  const shouldReduceMotion = useShouldReduceMotion();

  const transition = computed(() => ({
    duration: shouldReduceMotion.value ? 0 : 0.3,
    ease: "easeInOut" as const,
  }));

  const fadeTransition = computed(() => ({
    ...transition.value,
    repeatType: "mirror" as const,
  }));

  const orientation = computed(() =>
    props.side === "left" || props.side === "right" ? "horizontal" : "vertical",
  );

  const hasTitle = computed(() => Boolean(props.title || slots.title));

  const hasDescription = computed(() =>
    Boolean(props.description || slots.description),
  );

  const slotProps = computed<MtSheetSlotProps>(() => ({
    close,
    titleId,
    descriptionId,
  }));

  const syncScale = (isSheetOpen: boolean) => {
    if (isSheetOpen) scale.acquire();
    else scale.release();
  };

  onMounted(() => syncScale(isOpen.value));

  watch(isOpen, syncScale);
</script>
