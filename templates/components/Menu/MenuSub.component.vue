<template>
  <div
    ref="trigger"
    :id="triggerId"
    role="menuitem"
    :tabindex="props.disabled ? undefined : -1"
    aria-haspopup="menu"
    data-matcha-menu-item
    :data-text-value="props.textValue"
    :data-state="isOpen ? 'open' : 'closed'"
    :data-disabled="props.disabled ? '' : undefined"
    :aria-disabled="props.disabled || undefined"
    :aria-expanded="isOpen"
    :aria-controls="isOpen ? contentId : undefined"
    :class="triggerClasses"
    @click="onTriggerClick"
    @keydown="onTriggerKeydown"
    @pointermove="onTriggerPointermove"
    @pointerleave="onTriggerPointerleave"
  >
    <slot name="trigger" :open="isOpen">{{ props.label }}</slot>
    <mt-icon name="chevron-right" :class="menuSubChevronStyles()" />
  </div>
  <mt-menu-content
    :id="contentId"
    ref="content"
    v-bind="$attrs"
    sub
    :open="isOpen"
    :reference="triggerRef"
    :focus-intent="focusIntent"
    :side="dir === 'rtl' ? 'left' : 'right'"
    align="start"
    :side-offset="SUB_SIDE_OFFSET"
    :labelled-by="triggerId"
    @dismiss="onDismiss"
  >
    <slot />
  </mt-menu-content>
</template>

<script setup lang="ts">
  import {
    getMenuGraceArea,
    useLocale,
    useMenuContentContext,
    type MtMenuDismissReason,
    type MtMenuFocusIntent,
  } from "~/composables";
  import { MtIcon } from "../Icon";
  import MtMenuContent from "./MenuContent.component.vue";
  import type { MtMenuSubProps, MtMenuSubSlots } from "./Menu.types";
  import {
    menuItemStyles,
    menuSubChevronStyles,
    menuSubTriggerStyles,
  } from "./Menu.styles";

  const props = defineProps<MtMenuSubProps>();

  defineSlots<MtMenuSubSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const open = defineModel<boolean | undefined>("open", {
    default: undefined,
  });

  const SUB_SIDE_OFFSET = 4;
  const HOVER_OPEN_DELAY_MS = 100;

  const parent = useMenuContentContext();

  const { dir } = useLocale();

  const triggerId = useId();
  const ownContentId = useId();

  const attrs = useAttrs();

  const contentId = computed(
    () => (attrs.id as string | undefined) ?? ownContentId,
  );

  const triggerRef = useTemplateRef<HTMLElement>("trigger");
  const contentRef =
    useTemplateRef<InstanceType<typeof MtMenuContent>>("content");

  const focusIntent = ref<MtMenuFocusIntent | null>(null);

  const isOpen = computed(() => Boolean(open.value) && !props.disabled);

  const triggerClasses = computed(() =>
    menuItemStyles(
      { inset: props.inset },
      menuSubTriggerStyles(props.triggerClass),
    ),
  );

  let openTimer: ReturnType<typeof setTimeout> | undefined;

  const cancelOpenTimer = () => {
    clearTimeout(openTimer);
    openTimer = undefined;
  };

  const show = (intent: MtMenuFocusIntent | null) => {
    cancelOpenTimer();
    focusIntent.value = intent;
    open.value = true;
  };

  const close = (focusTrigger: boolean) => {
    cancelOpenTimer();

    if (focusTrigger) triggerRef.value?.focus();

    open.value = false;
  };

  const openWithKeyboard = () => {
    if (isOpen.value) {
      contentRef.value?.focusFirst();
      return;
    }

    show("first");
  };

  const onTriggerClick = () => {
    if (props.disabled || isOpen.value) return;

    triggerRef.value?.focus();
    show(null);
  };

  const onTriggerKeydown = (event: KeyboardEvent) => {
    const openKey = dir.value === "rtl" ? "ArrowLeft" : "ArrowRight";
    const isSpace = event.key === " " && !parent.isTypingAhead();
    const isOpenKey = event.key === openKey || event.key === "Enter" || isSpace;

    if (props.disabled || !isOpenKey) return;

    event.preventDefault();
    openWithKeyboard();
  };

  const onTriggerPointermove = (event: PointerEvent) => {
    const trigger = triggerRef.value;

    if (event.pointerType !== "mouse" || !trigger) return;

    if (props.disabled) {
      parent.onItemLeave(event);
      return;
    }

    if (parent.isPointerMovingToSub(event)) return;

    if (document.activeElement !== trigger) {
      trigger.focus({ preventScroll: true });
    }

    if (!isOpen.value && !openTimer) {
      openTimer = setTimeout(() => show(null), HOVER_OPEN_DELAY_MS);
    }
  };

  const onTriggerPointerleave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;

    cancelOpenTimer();

    const content = contentRef.value?.el;

    if (isOpen.value && content) {
      parent.setGraceArea(getMenuGraceArea(event, content));
      return;
    }

    parent.onItemLeave(event);
  };

  const onDismiss = (reason: MtMenuDismissReason) =>
    close(reason !== "outside");

  watch(parent.focusedItem, (item) => {
    if (isOpen.value && item !== triggerRef.value) close(false);
  });

  onMounted(() => {
    if (props.defaultOpen && open.value === undefined) show(null);
  });

  onBeforeUnmount(cancelOpenTimer);
</script>
