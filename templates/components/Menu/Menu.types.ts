import type {
  MtAlign,
  MtMenuDismissReason,
  MtMenuFocusIntent,
  MtSide,
} from "~/composables";
import type { MtLinkProps } from "../Link";

export type MtMenuItemVariant = "default" | "destructive";

export type MtMenuCheckboxValue = boolean | "indeterminate";

export interface MtMenuContentProps {
  open: boolean;
  reference: HTMLElement | null | undefined;
  focusIntent: MtMenuFocusIntent | null;
  side: MtSide;
  align: MtAlign;
  sideOffset: number;
  sub?: boolean;
  label?: string;
  labelledBy?: string;
}

export interface MtMenuContentEmits {
  dismiss: [reason: MtMenuDismissReason];
}

export interface MtMenuItemProps {
  disabled?: boolean;
  variant?: MtMenuItemVariant;
  inset?: boolean;
  textValue?: string;
  href?: MtLinkProps["href"];
  to?: MtLinkProps["to"];
}

export interface MtMenuItemEmits {
  select: [event: Event];
}

export interface MtMenuCheckboxItemProps {
  disabled?: boolean;
  textValue?: string;
}

export interface MtMenuRadioGroupProps {
  label?: string;
}

export interface MtMenuRadioItemProps {
  value: string;
  disabled?: boolean;
  textValue?: string;
}

export interface MtMenuLabelProps {
  inset?: boolean;
}

export interface MtMenuGroupProps {
  label?: string;
  inset?: boolean;
}

export interface MtMenuSubProps {
  label?: string;
  disabled?: boolean;
  inset?: boolean;
  textValue?: string;
  triggerClass?: string;
  defaultOpen?: boolean;
}

export interface MtMenuSlots {
  default?: () => unknown;
}

export interface MtMenuSubSlots {
  trigger?: (props: { open: boolean }) => unknown;
  default?: () => unknown;
}
