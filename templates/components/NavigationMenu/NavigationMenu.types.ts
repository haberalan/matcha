import type { MtAlign } from "~/composables";
import type { MtLinkProps } from "../Link";

export interface MtNavigationMenuProps {
  label?: string;
  openDelay?: number;
  closeDelay?: number;
}

export interface MtNavigationMenuSlots {
  default?: () => unknown;
}

export interface MtNavigationMenuItemProps {
  value?: string;
  label?: string;
  disabled?: boolean;
  align?: MtAlign;
  sideOffset?: number;
}

export interface MtNavigationMenuItemSlots {
  trigger?: (props: { open: boolean }) => unknown;
  default?: (props: { close: () => void }) => unknown;
}

export interface MtNavigationMenuLinkProps {
  href?: MtLinkProps["href"];
  to?: MtLinkProps["to"];
  active?: boolean;
  external?: boolean;
  target?: MtLinkProps["target"];
}

export interface MtNavigationMenuLinkEmits {
  select: [event: Event];
}

export interface MtNavigationMenuLinkSlots {
  default?: () => unknown;
}
