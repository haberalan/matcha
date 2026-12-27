<template>
  <div
    :id="panelId"
    ref="panel"
    v-bind="attrs"
    data-resizable-panel
    :data-state="collapsedState"
    :data-size="size"
    :class="resizablePanelStyles(rootClass)"
    :style="[rootStyle, { flex: group.getPanelFlex(panelId) }]"
  >
    <slot :size="size" :collapsed="collapsed" />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs } from "~/composables";
  import { MATCHA_RESIZABLE_KEY } from "./Resizable.context";
  import { isCollapsed } from "./Resizable.layout";
  import { resizablePanelStyles } from "./Resizable.styles";
  import type {
    MtResizablePanelEmits,
    MtResizablePanelProps,
    MtResizablePanelSlots,
  } from "./Resizable.types";

  const props = withDefaults(defineProps<MtResizablePanelProps>(), {
    minSize: 10,
    maxSize: 100,
    collapsedSize: 0,
  });

  const emit = defineEmits<MtResizablePanelEmits>();

  defineSlots<MtResizablePanelSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const group = inject(MATCHA_RESIZABLE_KEY, null);

  if (!group) {
    throw new Error(
      "MtResizablePanel must be used inside MtResizablePanelGroup.",
    );
  }

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const generatedId = useId();
  const panelId = props.id ?? generatedId;

  const panelRef = useTemplateRef<HTMLElement>("panel");

  const constraints = computed(() => ({
    defaultSize: props.defaultSize,
    minSize: props.minSize,
    maxSize: props.maxSize,
    collapsible: props.collapsible,
    collapsedSize: props.collapsedSize,
  }));

  const unregister = group.register({
    kind: "panel",
    id: panelId,
    element: () => panelRef.value,
    constraints,
  });

  const size = computed(() => group.getPanelSize(panelId));

  const collapsed = computed(() => isCollapsed(constraints.value, size.value));

  const collapsedState = computed(() => {
    if (!props.collapsible) return undefined;

    return collapsed.value ? "collapsed" : "expanded";
  });

  watch(size, (value) => emit("resize", value));

  watch(collapsed, (value) => {
    if (value) emit("collapse");
    else emit("expand");
  });

  onMounted(group.refreshOrder);

  onBeforeUnmount(unregister);

  defineExpose({
    size,
    isCollapsed: collapsed,
    collapse: () => group.collapsePanel(panelId),
    expand: () => group.expandPanel(panelId),
    resize: (value: number) => group.resizePanel(panelId, value),
  });
</script>
