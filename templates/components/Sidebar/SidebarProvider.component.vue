<template>
  <div
    v-bind="attrs"
    data-sidebar-provider
    :data-state="state"
    :class="sidebarProviderStyles(rootClass)"
    :style="[SIZE_VARIABLES, rootStyle]"
  >
    <slot v-bind="slotProps" />
  </div>
</template>

<script setup lang="ts">
  import { useForwardedAttrs, useShouldReduceMotion } from "~/composables";
  import { MATCHA_SIDEBAR_KEY, type MtSidebarLayout } from "./Sidebar.context";
  import { sidebarProviderStyles } from "./Sidebar.styles";
  import type {
    MtSidebarProviderProps,
    MtSidebarProviderSlotProps,
    MtSidebarProviderSlots,
    MtSidebarState,
  } from "./Sidebar.types";

  const ONE_WEEK_IN_SECONDS = 60 * 60 * 24 * 7;
  const MOBILE_QUERY = "(max-width: 767.98px)";
  const EDITABLE_SELECTOR =
    "input, textarea, select, [role='textbox'], [contenteditable]:not([contenteditable='false'])";
  const SIZE_VARIABLES = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  const props = withDefaults(defineProps<MtSidebarProviderProps>(), {
    defaultOpen: true,
    keyboardShortcut: "b",
    storageKey: "matcha-sidebar",
  });

  defineSlots<MtSidebarProviderSlots>();

  const open = defineModel<boolean | undefined>("open", { default: undefined });

  defineOptions({
    inheritAttrs: false,
  });

  const { rootClass, rootStyle, attrs } = useForwardedAttrs();

  const storedOpen = props.storageKey
    ? useCookie<boolean | null>(props.storageKey, {
        maxAge: ONE_WEEK_IN_SECONDS,
        sameSite: "lax",
        path: "/",
      })
    : null;

  if (open.value === undefined) {
    open.value =
      typeof storedOpen?.value === "boolean"
        ? storedOpen.value
        : props.defaultOpen;
  }

  const sidebarId = useId();

  const isOpen = computed(() => open.value ?? props.defaultOpen);

  watch(isOpen, (value) => {
    if (storedOpen) storedOpen.value = value;
  });

  const shouldReduceMotion = useShouldReduceMotion();

  const animated = computed(() => !shouldReduceMotion.value);

  const layout = reactive<MtSidebarLayout>({
    side: "left",
    variant: "sidebar",
    collapsible: "offcanvas",
  });

  const isCollapsible = computed(() => layout.collapsible !== "none");

  const state = computed<MtSidebarState>(() =>
    isOpen.value || !isCollapsible.value ? "expanded" : "collapsed",
  );

  const isMobile = ref(false);
  const openMobile = ref(false);

  const iconOnly = computed(
    () =>
      !isMobile.value &&
      state.value === "collapsed" &&
      layout.collapsible === "icon",
  );

  const keyShortcuts = computed(() => {
    if (!props.keyboardShortcut) return undefined;

    const key = props.keyboardShortcut.toUpperCase();

    return `Control+${key} Meta+${key}`;
  });

  const setOpen = (value: boolean) => {
    open.value = value;
  };

  const toggle = () => {
    if (isMobile.value) {
      openMobile.value = !openMobile.value;
    } else if (isCollapsible.value) {
      setOpen(!isOpen.value);
    }
  };

  const isEditable = (target: EventTarget | null) =>
    target instanceof Element && Boolean(target.closest(EDITABLE_SELECTOR));

  const onKeydown = (event: KeyboardEvent) => {
    const shortcut = props.keyboardShortcut;

    if (!shortcut || event.defaultPrevented || event.isComposing) return;
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) {
      return;
    }
    if (event.key.toLowerCase() !== shortcut.toLowerCase()) return;
    if (isEditable(event.target)) return;

    event.preventDefault();
    toggle();
  };

  let mobileQuery: MediaQueryList | null = null;

  const updateIsMobile = () => {
    isMobile.value = mobileQuery?.matches ?? false;

    if (!isMobile.value) openMobile.value = false;
  };

  onMounted(() => {
    mobileQuery = window.matchMedia(MOBILE_QUERY);
    mobileQuery.addEventListener("change", updateIsMobile);
    updateIsMobile();

    window.addEventListener("keydown", onKeydown);
  });

  onBeforeUnmount(() => {
    mobileQuery?.removeEventListener("change", updateIsMobile);
    window.removeEventListener("keydown", onKeydown);
  });

  provide(MATCHA_SIDEBAR_KEY, {
    sidebarId,
    open: isOpen,
    state,
    openMobile,
    isMobile,
    iconOnly,
    animated,
    keyShortcuts,
    layout,
    setOpen,
    toggle,
  });

  const slotProps = computed<MtSidebarProviderSlotProps>(() => ({
    open: isOpen.value,
    state: state.value,
    isMobile: isMobile.value,
    openMobile: openMobile.value,
    toggle,
    setOpen,
  }));
</script>
