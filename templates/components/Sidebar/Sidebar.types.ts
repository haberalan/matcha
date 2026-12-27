import type { IconName } from "~/types/icons";
import type { MtSize } from "~/types/field";
import type { MtLinkProps } from "../Link";

export type MtSidebarSide = "left" | "right";

export type MtSidebarVariant = "sidebar" | "floating" | "inset";

export type MtSidebarCollapsible = "offcanvas" | "icon" | "none";

export type MtSidebarState = "expanded" | "collapsed";

export interface MtSidebarProviderProps {
  defaultOpen?: boolean;
  keyboardShortcut?: string | false;
  storageKey?: string | false;
}

export interface MtSidebarProviderSlotProps {
  open: boolean;
  state: MtSidebarState;
  isMobile: boolean;
  openMobile: boolean;
  toggle: () => void;
  setOpen: (open: boolean) => void;
}

export interface MtSidebarProviderSlots {
  default?: (props: MtSidebarProviderSlotProps) => unknown;
}

export interface MtSidebarProps {
  side?: MtSidebarSide;
  variant?: MtSidebarVariant;
  collapsible?: MtSidebarCollapsible;
  label?: string;
  as?: string;
}

export interface MtSidebarSlots {
  default?: () => unknown;
}

export interface MtSidebarSectionSlots {
  default?: () => unknown;
}

export interface MtSidebarGroupProps {
  label?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

export interface MtSidebarGroupSlots {
  default?: () => unknown;
  label?: () => unknown;
}

export interface MtSidebarMenuButtonProps {
  label?: string;
  icon?: IconName;
  tooltip?: string;
  active?: boolean;
  disabled?: boolean;
  size?: MtSize;
  href?: MtLinkProps["href"];
  to?: MtLinkProps["to"];
  external?: boolean;
  target?: MtLinkProps["target"];
}

export interface MtSidebarMenuButtonSlots {
  default?: () => unknown;
  icon?: () => unknown;
  trailing?: () => unknown;
}

export interface MtSidebarTriggerProps {
  label?: string;
}

export interface MtSidebarInsetProps {
  as?: string;
}
