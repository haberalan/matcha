export type MtDrawerSide = "top" | "right" | "bottom" | "left";

export interface MtDrawerProps {
  side?: MtDrawerSide;
  title?: string;
  description?: string;
  persistent?: boolean;
  loading?: boolean;
  showClose?: boolean;
  closeLabel?: string;
  overlayClass?: string;
}

export interface MtDrawerEmits {
  pointerDownOutside: [event: PointerEvent];
}

export interface MtDrawerSlotProps {
  close: () => void;
  titleId: string;
  descriptionId: string;
}

export interface MtDrawerSlots {
  default?: (props: MtDrawerSlotProps) => unknown;
  title?: () => unknown;
  description?: () => unknown;
  footer?: (props: MtDrawerSlotProps) => unknown;
}
