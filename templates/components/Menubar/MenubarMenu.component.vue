<template>
  <button
    :id="triggerId"
    ref="trigger"
    type="button"
    role="menuitem"
    aria-haspopup="menu"
    data-matcha-menubar-trigger
    :aria-expanded="isOpen"
    :aria-controls="isOpen ? contentId : undefined"
    :data-state="isOpen ? 'open' : 'closed'"
    :data-disabled="props.disabled ? '' : undefined"
    :disabled="props.disabled"
    :class="menubarTriggerStyles(props.triggerClass)"
    @click="onTriggerClick"
    @keydown="onTriggerKeydown"
    @pointerenter="onTriggerPointerenter"
  >
    <slot name="trigger" :open="isOpen">{{ props.label }}</slot>
  </button>
  <mt-menu-content
    :id="contentId"
    ref="content"
    v-bind="$attrs"
    :open="isOpen"
    :reference="triggerRef"
    :focus-intent="focusIntent"
    :side="props.side"
    :align="props.align"
    :side-offset="props.sideOffset"
    :labelled-by="triggerId"
    @dismiss="onDismiss"
  >
    <slot :close="close" />
  </mt-menu-content>
</template>

<script setup lang="ts">
  import { useMenuRoot, type MtMenuFocusIntent } from "~/composables";
  import { MtMenuContent } from "../Menu";
  import { MATCHA_MENUBAR_KEY } from "./Menubar.context";
  import type { MtMenubarMenuProps, MtMenubarMenuSlots } from "./Menubar.types";
  import { menubarTriggerStyles } from "./Menubar.styles";

  const props = withDefaults(defineProps<MtMenubarMenuProps>(), {
    side: "bottom",
    align: "start",
    sideOffset: 8,
  });

  defineSlots<MtMenubarMenuSlots>();

  defineOptions({
    inheritAttrs: false,
  });

  const OPEN_KEYS: Record<string, MtMenuFocusIntent> = {
    Enter: "first",
    " ": "first",
    ArrowDown: "first",
    ArrowUp: "last",
  };

  const menubar = inject(MATCHA_MENUBAR_KEY, null);

  if (!menubar) {
    throw new Error("MtMenubarMenu must be used inside MtMenubar.");
  }

  const fallbackValue = useId();
  const triggerId = useId();
  const ownContentId = useId();

  const attrs = useAttrs();

  const contentId = computed(
    () => (attrs.id as string | undefined) ?? ownContentId,
  );

  const menuValue = computed(() => props.value ?? fallbackValue);

  const triggerRef = useTemplateRef<HTMLElement>("trigger");
  const contentRef =
    useTemplateRef<InstanceType<typeof MtMenuContent>>("content");

  const open = computed<boolean | undefined>({
    get: () => menubar.value.value === menuValue.value,
    set: (value) => {
      if (value) {
        menubar.value.value = menuValue.value;
      } else if (menubar.value.value === menuValue.value) {
        menubar.value.value = undefined;
      }
    },
  });

  const { isOpen, focusIntent, show, close, onDismiss } = useMenuRoot({
    open,
    disabled: () => props.disabled,
    loop: () => menubar.loop.value,
    restoreFocus: () => triggerRef.value?.focus(),
    navigateAcross: (step) => menubar.navigateFrom(menuValue.value, step),
  });

  const onTriggerClick = () => {
    if (props.disabled) return;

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

    if (!isOpen.value) {
      show(intent);
    } else if (intent === "last") {
      contentRef.value?.focusLast();
    } else {
      contentRef.value?.focusFirst();
    }
  };

  const onTriggerPointerenter = (event: PointerEvent) => {
    const isAnotherMenuOpen = !isOpen.value && menubar.hasOpenMenu();

    if (event.pointerType === "touch" || props.disabled || !isAnotherMenuOpen) {
      return;
    }

    triggerRef.value?.focus();
    show("content");
  };

  watch(
    menuValue,
    (value, previous) => {
      if (previous) menubar.unregister(previous);

      menubar.register(value, {
        trigger: () => triggerRef.value,
        isOpen: () => isOpen.value,
        show,
      });
    },
    { immediate: true },
  );

  onBeforeUnmount(() => menubar.unregister(menuValue.value));
</script>
