import type { MtAlign, MtSide, MtTriggerRef } from "~/composables";

export interface MtDropdownMenuProps {
  side?: MtSide;
  align?: MtAlign;
  sideOffset?: number;
  loop?: boolean;
  disabled?: boolean;
  defaultOpen?: boolean;
  label?: string;
}

export interface MtDropdownMenuTriggerProps {
  ref: MtTriggerRef;
  id: string;
  "aria-haspopup": "menu";
  "aria-expanded": boolean;
  "aria-controls": string | undefined;
  "data-state": "open" | "closed";
  "data-disabled": "" | undefined;
  disabled: true | undefined;
  onClick: (event: MouseEvent) => void;
  onKeydown: (event: KeyboardEvent) => void;
}

export interface MtDropdownMenuTriggerSlotProps {
  props: MtDropdownMenuTriggerProps;
  open: boolean;
  close: () => void;
}

export interface MtDropdownMenuSlots {
  trigger?: (props: MtDropdownMenuTriggerSlotProps) => unknown;
  default?: (props: { close: () => void }) => unknown;
}
