<template>
  <div
    ref="handle"
    v-bind="attrs"
    role="separator"
    data-resizable-handle
    :tabindex="props.disabled ? undefined : 0"
    :aria-label="t.handle"
    :aria-orientation="ariaOrientation"
    :aria-controls="state.controls"
    :aria-valuenow="state.valueNow"
    :aria-valuemin="state.valueMin"
    :aria-valuemax="state.valueMax"
    :aria-disabled="props.disabled || undefined"
    :data-orientation="orientation"
    :data-state="state.dragging ? 'drag' : 'inactive'"
    :data-disabled="props.disabled || undefined"
    :class="resizableHandleStyles({ orientation }, rootClass)"
    :style="rootStyle"
    @pointerdown="onPointerdown"
    @pointermove="group.drag"
    @pointerup="group.endDrag"
    @pointercancel="group.endDrag"
    @lostpointercapture="group.endDrag"
    @keydown="onKeydown"
  >
    <div
      v-if="props.withHandle"
      aria-hidden="true"
      :class="resizableGripStyles({ orientation })"
    >
      <mt-icon
        :name="
          orientation === 'horizontal' ? 'more-vertical' : 'more-horizontal'
        "
        class="size-3"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs, useMessages } from "~/composables";
  import { MtIcon } from "../Icon";
  import { MATCHA_RESIZABLE_KEY } from "./Resizable.context";
  import { RESIZABLE_MESSAGES } from "./Resizable.messages";
  import {
    resizableGripStyles,
    resizableHandleStyles,
  } from "./Resizable.styles";
  import type { MtResizableHandleProps } from "./Resizable.types";

  const props = defineProps<MtResizableHandleProps>();

  defineOptions({
    inheritAttrs: false,
  });

  const group = inject(MATCHA_RESIZABLE_KEY, null);

  if (!group) {
    throw new Error(
      "MtResizableHandle must be used inside MtResizablePanelGroup.",
    );
  }

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const t = useMessages("resizable", RESIZABLE_MESSAGES, () => ({
    handle: props.label,
  }));

  const handleId = useId();

  const handleRef = useTemplateRef<HTMLElement>("handle");

  const unregister = group.register({
    kind: "handle",
    id: handleId,
    element: () => handleRef.value,
  });

  const orientation = group.orientation;

  const ariaOrientation = computed(() =>
    orientation.value === "horizontal" ? "vertical" : "horizontal",
  );

  const state = computed(() => group.getHandleState(handleId));

  const onPointerdown = (event: PointerEvent) => {
    if (!props.disabled) group.startDrag(handleId, event);
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (!props.disabled) group.onHandleKeydown(handleId, event);
  };

  onMounted(group.refreshOrder);

  onBeforeUnmount(unregister);
</script>
