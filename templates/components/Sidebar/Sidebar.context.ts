import { inject, type ComputedRef, type InjectionKey, type Ref } from "vue";
import type {
  MtSidebarCollapsible,
  MtSidebarSide,
  MtSidebarState,
  MtSidebarVariant,
} from "./Sidebar.types";

export interface MtSidebarLayout {
  side: MtSidebarSide;
  variant: MtSidebarVariant;
  collapsible: MtSidebarCollapsible;
}

export interface MtSidebarContext {
  sidebarId: string;
  open: ComputedRef<boolean>;
  state: ComputedRef<MtSidebarState>;
  openMobile: Ref<boolean>;
  isMobile: Readonly<Ref<boolean>>;
  iconOnly: ComputedRef<boolean>;
  animated: ComputedRef<boolean>;
  keyShortcuts: ComputedRef<string | undefined>;
  layout: MtSidebarLayout;
  setOpen: (open: boolean) => void;
  toggle: () => void;
}

export interface MtSidebarMenuContext {
  sub: boolean;
}

export const MATCHA_SIDEBAR_KEY: InjectionKey<MtSidebarContext> =
  Symbol("MtSidebar");

export const MATCHA_SIDEBAR_MENU_KEY: InjectionKey<MtSidebarMenuContext> =
  Symbol("MtSidebarMenu");

export const MATCHA_SIDEBAR_MENU_ITEM_KEY: InjectionKey<true> =
  Symbol("MtSidebarMenuItem");

export function useSidebar(): MtSidebarContext {
  const context = inject(MATCHA_SIDEBAR_KEY, null);

  if (!context) {
    throw new Error("useSidebar must be used inside MtSidebarProvider.");
  }

  return context;
}
