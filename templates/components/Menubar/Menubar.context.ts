import type { ComputedRef, InjectionKey, Ref } from "vue";
import type { MtMenuFocusIntent } from "~/composables";

export interface MtMenubarMenuEntry {
  trigger: () => HTMLElement | null | undefined;
  isOpen: () => boolean;
  show: (intent: MtMenuFocusIntent) => void;
}

export interface MtMenubarContext {
  value: Ref<string | undefined>;
  loop: ComputedRef<boolean>;
  hasOpenMenu: () => boolean;
  register: (value: string, entry: MtMenubarMenuEntry) => void;
  unregister: (value: string) => void;
  navigateFrom: (value: string, step: 1 | -1) => void;
}

export const MATCHA_MENUBAR_KEY: InjectionKey<MtMenubarContext> =
  Symbol("MtMenubar");
