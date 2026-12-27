import type { InjectionKey, Ref } from "vue";
import type { MtNavigationMenuMotion } from "./NavigationMenu.motion";

export interface MtNavigationMenuContext {
  value: Ref<string | undefined>;
  list: Readonly<Ref<HTMLElement | null>>;
  motion: MtNavigationMenuMotion;
  toggle: (value: string) => void;
  close: () => void;
  scheduleOpen: (value: string) => void;
  scheduleClose: () => void;
  cancelTimer: () => void;
}

export interface MtNavigationMenuItemContext {
  close: () => void;
}

export const MATCHA_NAVIGATION_MENU_KEY: InjectionKey<MtNavigationMenuContext> =
  Symbol("MtNavigationMenu");

export const MATCHA_NAVIGATION_MENU_ITEM_KEY: InjectionKey<MtNavigationMenuItemContext> =
  Symbol("MtNavigationMenuItem");
