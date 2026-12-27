export interface MtCollapsibleProps {
  label?: string;
  defaultOpen?: boolean;
  disabled?: boolean;
}

export interface MtCollapsibleTriggerProps {
  "aria-expanded": boolean;
  "aria-controls": string | undefined;
  "data-state": "open" | "closed";
  "data-disabled": "" | undefined;
  disabled: boolean;
  onClick: () => void;
}

export interface MtCollapsibleTriggerSlotProps {
  props: MtCollapsibleTriggerProps;
  open: boolean;
}

export interface MtCollapsibleSlots {
  trigger?: (props: MtCollapsibleTriggerSlotProps) => unknown;
  default?: (props: { open: boolean }) => unknown;
}
