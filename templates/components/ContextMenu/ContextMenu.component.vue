<template>
  <slot name="trigger" :props="triggerProps" :open="isOpen" />
  <teleport to="body">
    <span
      v-if="point"
      ref="anchor"
      aria-hidden="true"
      data-matcha-context-menu-anchor
      :style="anchorStyle"
    />
  </teleport>
  <mt-menu-content
    ref="content"
    v-bind="$attrs"
    :open="isOpen"
    :reference="anchorRef"
    :focus-intent="focusIntent"
    side="right"
    align="start"
    :side-offset="2"
    :label="props.label"
    @dismiss="onDismiss"
    @contextmenu.prevent
  >
    <slot :close="close" />
  </mt-menu-content>
</template>

<script setup lang="ts">
  import type { CSSProperties } from "vue";
  import {
    useMenuRoot,
    useTriggerElement,
    type MtMenuFocusIntent,
    type MtMenuPoint,
  } from "~/composables";
  import { MtMenuContent } from "../Menu";
  import type {
    MtContextMenuProps,
    MtContextMenuSlots,
    MtContextMenuTriggerProps,
  } from "./ContextMenu.types";

  const props = defineProps<MtContextMenuProps>();

  defineSlots<MtContextMenuSlots>();

  const open = defineModel<boolean>("open", { default: false });

  defineOptions({
    inheritAttrs: false,
  });

  const LONG_PRESS_MS = 700;
  const LONG_PRESS_TOLERANCE = 10;

  const { setElement: setTriggerElement } = useTriggerElement();

  const anchorRef = useTemplateRef<HTMLElement>("anchor");
  const contentRef =
    useTemplateRef<InstanceType<typeof MtMenuContent>>("content");

  const point = ref<MtMenuPoint | null>(null);

  let previouslyFocused: HTMLElement | null = null;
  let longPressTimer: ReturnType<typeof setTimeout> | undefined;
  let pressPoint: MtMenuPoint = { x: 0, y: 0 };
  let suppressNextContextmenu = false;

  const { isOpen, focusIntent, show, close, onDismiss } = useMenuRoot({
    open,
    disabled: () => props.disabled,
    loop: () => props.loop,
    restoreFocus: () => previouslyFocused?.focus(),
  });

  const anchorStyle = computed<CSSProperties>(() => ({
    position: "fixed",
    left: `${point.value?.x ?? 0}px`,
    top: `${point.value?.y ?? 0}px`,
    width: "0px",
    height: "0px",
    pointerEvents: "none",
  }));

  const openAt = async (x: number, y: number, intent: MtMenuFocusIntent) => {
    const wasOpen = isOpen.value;
    const active = document.activeElement;

    if (!wasOpen) {
      previouslyFocused =
        active instanceof HTMLElement && active !== document.body
          ? active
          : null;
    }

    point.value = { x, y };

    await nextTick();

    if (wasOpen) {
      contentRef.value?.updatePosition();
      return;
    }

    show(intent);
  };

  const isContextMenuKey = (event: KeyboardEvent) =>
    event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");

  const clearLongPress = () => {
    clearTimeout(longPressTimer);
    longPressTimer = undefined;
  };

  const onContextmenu = (event: MouseEvent) => {
    if (props.disabled) return;

    event.preventDefault();
    clearLongPress();

    if (suppressNextContextmenu) {
      suppressNextContextmenu = false;
      return;
    }

    openAt(event.clientX, event.clientY, "content");
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (props.disabled || !isContextMenuKey(event)) return;
    if (!(event.target instanceof HTMLElement)) return;

    event.preventDefault();

    suppressNextContextmenu = true;

    const rect = event.target.getBoundingClientRect();
    const y = Math.min(rect.bottom, window.innerHeight);

    openAt(rect.left, y, "first");
  };

  const onPointerdown = (event: PointerEvent) => {
    suppressNextContextmenu = false;

    if (props.disabled || event.pointerType === "mouse") return;

    clearLongPress();

    const { clientX, clientY } = event;

    pressPoint = { x: clientX, y: clientY };

    longPressTimer = setTimeout(
      () => openAt(clientX, clientY, "content"),
      LONG_PRESS_MS,
    );
  };

  const onPointermove = (event: PointerEvent) => {
    const distance = Math.hypot(
      event.clientX - pressPoint.x,
      event.clientY - pressPoint.y,
    );

    if (distance > LONG_PRESS_TOLERANCE) onPointerEnd(event);
  };

  const onPointerEnd = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") clearLongPress();
  };

  const triggerProps = computed<MtContextMenuTriggerProps>(() => ({
    ref: setTriggerElement,
    "data-state": isOpen.value ? "open" : "closed",
    "data-disabled": props.disabled ? "" : undefined,
    style: { WebkitTouchCallout: "none" },
    onContextmenu,
    onKeydown,
    onPointerdown,
    onPointermove,
    onPointerup: onPointerEnd,
    onPointercancel: onPointerEnd,
  }));

  onBeforeUnmount(clearLongPress);
</script>
