<template>
  <slot name="trigger" :props="triggerProps" :open="isOpen" :close="close" />
  <mt-menu-content
    :id="contentId"
    ref="content"
    v-bind="$attrs"
    :open="isOpen"
    :reference="triggerElement"
    :focus-intent="focusIntent"
    :side="props.side"
    :align="props.align"
    :side-offset="props.sideOffset"
    :label="props.label"
    :labelled-by="triggerId"
    @dismiss="onDismiss"
  >
    <slot :close="close" />
  </mt-menu-content>
</template>

<script setup lang="ts">
  import {
    useMenuRoot,
    useTriggerElement,
    type MtMenuFocusIntent,
  } from "~/composables";
  import { MtMenuContent } from "../Menu";
  import type {
    MtDropdownMenuProps,
    MtDropdownMenuSlots,
    MtDropdownMenuTriggerProps,
  } from "./DropdownMenu.types";

  const props = withDefaults(defineProps<MtDropdownMenuProps>(), {
    side: "bottom",
    align: "center",
    sideOffset: 4,
  });

  defineSlots<MtDropdownMenuSlots>();

  const open = defineModel<boolean | undefined>("open", {
    default: undefined,
  });

  defineOptions({
    inheritAttrs: false,
  });

  const OPEN_KEYS: Record<string, MtMenuFocusIntent> = {
    Enter: "first",
    " ": "first",
    ArrowDown: "first",
    ArrowUp: "last",
  };

  const triggerId = useId();
  const ownContentId = useId();

  const attrs = useAttrs();

  const contentId = computed(
    () => (attrs.id as string | undefined) ?? ownContentId,
  );

  const { element: triggerElement, setElement: setTriggerElement } =
    useTriggerElement();

  const contentRef =
    useTemplateRef<InstanceType<typeof MtMenuContent>>("content");

  const { isOpen, focusIntent, show, close, onDismiss } = useMenuRoot({
    open,
    disabled: () => props.disabled,
    loop: () => props.loop,
    restoreFocus: () => triggerElement.value?.focus(),
  });

  const rememberTrigger = (event: Event) => {
    if (!triggerElement.value && event.currentTarget instanceof HTMLElement) {
      triggerElement.value = event.currentTarget;
    }
  };

  const onTriggerClick = (event: MouseEvent) => {
    if (props.disabled) return;

    rememberTrigger(event);

    if (isOpen.value) {
      close();
    } else {
      show("content");
    }
  };

  const onTriggerKeydown = (event: KeyboardEvent) => {
    const intent = OPEN_KEYS[event.key];

    if (props.disabled || !intent) return;

    event.preventDefault();
    rememberTrigger(event);

    if (!isOpen.value) {
      show(intent);
    } else if (event.key === "ArrowDown") {
      contentRef.value?.focusFirst();
    } else if (event.key === "ArrowUp") {
      contentRef.value?.focusLast();
    } else {
      close();
    }
  };

  const triggerProps = computed<MtDropdownMenuTriggerProps>(() => ({
    ref: setTriggerElement,
    id: triggerId,
    "aria-haspopup": "menu",
    "aria-expanded": isOpen.value,
    "aria-controls": isOpen.value ? contentId.value : undefined,
    "data-state": isOpen.value ? "open" : "closed",
    "data-disabled": props.disabled ? "" : undefined,
    disabled: props.disabled || undefined,
    onClick: onTriggerClick,
    onKeydown: onTriggerKeydown,
  }));

  onMounted(() => {
    if (props.defaultOpen && open.value === undefined) show("content");
  });
</script>
