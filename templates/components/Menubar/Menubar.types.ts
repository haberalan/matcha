import type { MtAlign, MtSide } from "~/composables";

export interface MtMenubarProps {
  loop?: boolean;
  label?: string;
}

export interface MtMenubarSlots {
  default?: () => unknown;
}

export interface MtMenubarMenuProps {
  value?: string;
  label?: string;
  disabled?: boolean;
  side?: MtSide;
  align?: MtAlign;
  sideOffset?: number;
  triggerClass?: string;
}

export interface MtMenubarMenuSlots {
  trigger?: (props: { open: boolean }) => unknown;
  default?: (props: { close: () => void }) => unknown;
}
