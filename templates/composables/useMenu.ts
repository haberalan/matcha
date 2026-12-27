import {
  computed,
  inject,
  onScopeDispose,
  provide,
  ref,
  shallowRef,
  toValue,
  watch,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";
import type { MtDirection } from "./useConfig";
import { useLocale } from "./useLocale";

export type MtMenuFocusIntent = "first" | "last" | "content";

export type MtMenuDismissReason = "escape" | "outside" | "back";

export interface MtMenuCloseOptions {
  restoreFocus?: boolean;
}

export interface MtMenuPoint {
  x: number;
  y: number;
}

export interface MtMenuRootContext {
  loop: ComputedRef<boolean>;
  dir: ComputedRef<MtDirection>;
  close: (options?: MtMenuCloseOptions) => void;
  navigateAcross?: (step: 1 | -1) => void;
}

export interface MtMenuContentContext {
  element: Readonly<Ref<HTMLElement | null | undefined>>;
  focusedItem: Readonly<Ref<HTMLElement | null>>;
  isTypingAhead: () => boolean;
  isPointerMovingToSub: (event: PointerEvent) => boolean;
  setGraceArea: (area: MtMenuPoint[] | null) => void;
  onItemLeave: (event: PointerEvent) => void;
}

export const MENU_CONTENT_ATTR = "data-matcha-menu-content";
export const MENU_ITEM_ATTR = "data-matcha-menu-item";

const MENU_ITEM_SELECTOR = `[${MENU_ITEM_ATTR}]:not([data-disabled])`;
const TYPEAHEAD_RESET_MS = 1000;
const GRACE_AREA_MS = 300;
const GRACE_AREA_BLEED = 5;

export const MATCHA_MENU_ROOT_KEY: InjectionKey<MtMenuRootContext> =
  Symbol("MtMenuRoot");

export const MATCHA_MENU_CONTENT_KEY: InjectionKey<MtMenuContentContext> =
  Symbol("MtMenuContent");

const isFocusInsideMenu = (): boolean => {
  if (typeof document === "undefined") return false;

  return Boolean(document.activeElement?.closest(`[${MENU_CONTENT_ATTR}]`));
};

const isPointInPolygon = (
  point: MtMenuPoint,
  polygon: MtMenuPoint[],
): boolean => {
  let inside = false;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i]!;
    const b = polygon[j]!;
    const crossesRay =
      a.y > point.y !== b.y > point.y &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x;

    if (crossesRay) inside = !inside;
  }

  return inside;
};

export const getMenuGraceArea = (
  event: PointerEvent,
  content: HTMLElement,
): MtMenuPoint[] => {
  const rect = content.getBoundingClientRect();
  const opensRight = rect.left >= event.clientX;
  const nearEdge = opensRight ? rect.left : rect.right;
  const farEdge = opensRight ? rect.right : rect.left;
  const bleed = opensRight ? -GRACE_AREA_BLEED : GRACE_AREA_BLEED;

  return [
    { x: event.clientX + bleed, y: event.clientY },
    { x: nearEdge, y: rect.top },
    { x: farEdge, y: rect.top },
    { x: farEdge, y: rect.bottom },
    { x: nearEdge, y: rect.bottom },
  ];
};

export const getMenuItems = (
  content: HTMLElement | null | undefined,
): HTMLElement[] =>
  content
    ? Array.from(content.querySelectorAll<HTMLElement>(MENU_ITEM_SELECTOR))
    : [];

const getItemText = (item: HTMLElement): string =>
  (item.dataset.textValue ?? item.textContent ?? "").trim().toLowerCase();

const rotate = <T>(items: T[], start: number): T[] => [
  ...items.slice(start),
  ...items.slice(0, start),
];

export interface UseMenuRootOptions {
  open: Ref<boolean | undefined>;
  disabled?: MaybeRefOrGetter<boolean | undefined>;
  loop?: MaybeRefOrGetter<boolean | undefined>;
  focusIntent?: Ref<MtMenuFocusIntent>;
  restoreFocus: () => void;
  navigateAcross?: (step: 1 | -1) => void;
}

export interface UseMenuRootReturn {
  isOpen: ComputedRef<boolean>;
  focusIntent: Ref<MtMenuFocusIntent>;
  show: (intent: MtMenuFocusIntent) => void;
  close: (options?: MtMenuCloseOptions) => void;
  onDismiss: (reason: MtMenuDismissReason) => void;
}

export function useMenuRoot(options: UseMenuRootOptions): UseMenuRootReturn {
  const { dir } = useLocale();

  const isOpen = computed(
    () => Boolean(options.open.value) && !toValue(options.disabled),
  );

  const focusIntent = options.focusIntent ?? ref<MtMenuFocusIntent>("content");

  let skipFocusRestore = false;

  const show = (intent: MtMenuFocusIntent) => {
    focusIntent.value = intent;
    options.open.value = true;
  };

  const close = ({ restoreFocus = true }: MtMenuCloseOptions = {}) => {
    if (!isOpen.value) return;

    if (restoreFocus && isFocusInsideMenu()) options.restoreFocus();

    skipFocusRestore = !restoreFocus;
    options.open.value = false;
  };

  const onDismiss = (reason: MtMenuDismissReason) =>
    close({ restoreFocus: reason !== "outside" });

  watch(isOpen, (open) => {
    if (open) return;

    if (!skipFocusRestore && isFocusInsideMenu()) options.restoreFocus();

    skipFocusRestore = false;
  });

  provide(MATCHA_MENU_ROOT_KEY, {
    loop: computed(() => Boolean(toValue(options.loop))),
    dir,
    close,
    navigateAcross: options.navigateAcross,
  });

  return { isOpen, focusIntent, show, close, onDismiss };
}

export function useMenuRootContext(): MtMenuRootContext {
  const context = inject(MATCHA_MENU_ROOT_KEY, null);

  if (!context) {
    throw new Error(
      "Menu parts must be used inside MtDropdownMenu, MtContextMenu or MtMenubarMenu.",
    );
  }

  return context;
}

export function useMenuContentContext(): MtMenuContentContext {
  const context = inject(MATCHA_MENU_CONTENT_KEY, null);

  if (!context) {
    throw new Error("Menu items must be rendered inside a menu.");
  }

  return context;
}

export interface UseMenuContentOptions {
  isSub: MaybeRefOrGetter<boolean | undefined>;
  onBack: () => void;
}

export interface UseMenuContentReturn {
  onKeydown: (event: KeyboardEvent) => void;
  onFocusin: (event: FocusEvent) => void;
  focusFirst: () => void;
  focusLast: () => void;
  getInitialFocus: (intent: MtMenuFocusIntent) => HTMLElement | null;
}

export function useMenuContent(
  content: Readonly<Ref<HTMLElement | null | undefined>>,
  options: UseMenuContentOptions,
): UseMenuContentReturn {
  const root = useMenuRootContext();

  const focusedItem = shallowRef<HTMLElement | null>(null);

  let search = "";
  let searchTimer: ReturnType<typeof setTimeout> | undefined;
  let graceArea: MtMenuPoint[] | null = null;
  let graceTimer: ReturnType<typeof setTimeout> | undefined;

  const focus = (el: HTMLElement | null | undefined) => el?.focus();

  const focusFirst = () => focus(getMenuItems(content.value)[0]);

  const focusLast = () => focus(getMenuItems(content.value).at(-1));

  const getInitialFocus = (intent: MtMenuFocusIntent) => {
    const items = getMenuItems(content.value);

    if (intent === "first") return items[0] ?? content.value ?? null;
    if (intent === "last") return items.at(-1) ?? content.value ?? null;

    return content.value ?? null;
  };

  const getSibling = (
    items: HTMLElement[],
    current: HTMLElement | undefined,
    step: 1 | -1,
  ): HTMLElement | undefined => {
    if (!current) return step === 1 ? items[0] : items.at(-1);

    const index = items.indexOf(current) + step;

    if (index >= 0 && index < items.length) return items[index];
    if (!root.loop.value) return current;

    return items[(index + items.length) % items.length];
  };

  const getNavigationTarget = (
    key: string,
    items: HTMLElement[],
    current: HTMLElement | undefined,
  ): HTMLElement | undefined => {
    switch (key) {
      case "ArrowDown":
        return getSibling(items, current, 1);
      case "ArrowUp":
        return getSibling(items, current, -1);
      case "Home":
      case "PageUp":
        return items[0];
      case "End":
      case "PageDown":
        return items.at(-1);
      default:
        return undefined;
    }
  };

  const typeahead = (
    key: string,
    items: HTMLElement[],
    current: HTMLElement | undefined,
  ) => {
    search += key.toLowerCase();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => (search = ""), TYPEAHEAD_RESET_MS);

    const isRepeated = [...search].every((char) => char === search[0]);
    const query = isRepeated ? search.charAt(0) : search;
    const start = current ? items.indexOf(current) : 0;

    let candidates = rotate(items, Math.max(start, 0));

    if (query.length === 1) {
      candidates = candidates.filter((item) => item !== current);
    }

    const match = candidates.find((item) =>
      getItemText(item).startsWith(query),
    );

    if (match && match !== current) match.focus();
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing) return;

    if (event.key === "Tab") {
      root.close({ restoreFocus: true });
      return;
    }

    if (event.ctrlKey || event.altKey || event.metaKey) return;

    const isRtl = root.dir.value === "rtl";
    const forwardKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const backKey = isRtl ? "ArrowRight" : "ArrowLeft";

    if (event.key === backKey && toValue(options.isSub)) {
      event.preventDefault();
      options.onBack();
      return;
    }

    if (
      (event.key === forwardKey || event.key === backKey) &&
      root.navigateAcross
    ) {
      event.preventDefault();
      root.navigateAcross(event.key === forwardKey ? 1 : -1);
      return;
    }

    const items = getMenuItems(content.value);
    const current = items.find((item) => item === document.activeElement);
    const target = getNavigationTarget(event.key, items, current);

    if (target) {
      event.preventDefault();
      target.focus();
      return;
    }

    if (event.key.length === 1 && (event.key !== " " || search !== "")) {
      event.preventDefault();
      typeahead(event.key, items, current);
    }
  };

  const onFocusin = (event: FocusEvent) => {
    const target = event.target instanceof HTMLElement ? event.target : null;

    focusedItem.value =
      target?.closest<HTMLElement>(`[${MENU_ITEM_ATTR}]`) ?? null;
  };

  const setGraceArea = (area: MtMenuPoint[] | null) => {
    clearTimeout(graceTimer);
    graceArea = area;

    if (area) graceTimer = setTimeout(() => (graceArea = null), GRACE_AREA_MS);
  };

  const isPointerMovingToSub = (event: PointerEvent) =>
    graceArea !== null &&
    isPointInPolygon({ x: event.clientX, y: event.clientY }, graceArea);

  const onItemLeave = (event: PointerEvent) => {
    if (isPointerMovingToSub(event)) return;

    content.value?.focus({ preventScroll: true });
  };

  watch(content, (el) => {
    if (el) return;

    focusedItem.value = null;
    search = "";
    setGraceArea(null);
  });

  onScopeDispose(() => {
    clearTimeout(searchTimer);
    clearTimeout(graceTimer);
  });

  provide(MATCHA_MENU_CONTENT_KEY, {
    element: content,
    focusedItem,
    isTypingAhead: () => search !== "",
    isPointerMovingToSub,
    setGraceArea,
    onItemLeave,
  });

  return { onKeydown, onFocusin, focusFirst, focusLast, getInitialFocus };
}

export interface UseMenuItemOptions {
  disabled: MaybeRefOrGetter<boolean | undefined>;
  onSelect: (event: Event) => void;
  keepOpenOnSpace?: boolean;
}

export interface UseMenuItemReturn {
  onClick: (event: MouseEvent) => void;
  onKeydown: (event: KeyboardEvent) => void;
  onPointermove: (event: PointerEvent) => void;
  onPointerleave: (event: PointerEvent) => void;
}

export const MENU_SELECT_EVENT = "matcha-menu-select";

export function useMenuItem(
  element: Readonly<Ref<HTMLElement | null | undefined>>,
  options: UseMenuItemOptions,
): UseMenuItemReturn {
  const root = useMenuRootContext();
  const content = useMenuContentContext();

  const isDisabled = () => Boolean(toValue(options.disabled));

  const select = (closeMenu: boolean) => {
    const event = new CustomEvent(MENU_SELECT_EVENT, { cancelable: true });

    options.onSelect(event);

    if (closeMenu && !event.defaultPrevented) root.close();
  };

  const onClick = (event: MouseEvent) => {
    if (isDisabled()) {
      event.preventDefault();
      return;
    }

    select(true);
  };

  const onKeydown = (event: KeyboardEvent) => {
    const isSpace = event.key === " " && !content.isTypingAhead();

    if (isDisabled() || (event.key !== "Enter" && !isSpace)) return;

    event.preventDefault();

    if (isSpace && options.keepOpenOnSpace) {
      select(false);
      return;
    }

    element.value?.click();
  };

  const onPointermove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;

    if (isDisabled()) {
      content.onItemLeave(event);
      return;
    }

    const el = element.value;

    if (!el || content.isPointerMovingToSub(event)) return;
    if (document.activeElement !== el) el.focus({ preventScroll: true });
  };

  const onPointerleave = (event: PointerEvent) => {
    if (event.pointerType === "mouse") content.onItemLeave(event);
  };

  return { onClick, onKeydown, onPointermove, onPointerleave };
}
