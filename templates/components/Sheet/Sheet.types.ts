import type { MtSize } from "~/types/field";

export type MtSheetSide = "top" | "right" | "bottom" | "left";

export interface MtSheetProps {
  side?: MtSheetSide;
  size?: MtSize;
  title?: string;
  description?: string;
  persistent?: boolean;
  loading?: boolean;
  showClose?: boolean;
  closeLabel?: string;
  overlayClass?: string;
}

export interface MtSheetEmits {
  pointerDownOutside: [event: PointerEvent];
}

export interface MtSheetSlotProps {
  close: () => void;
  titleId: string;
  descriptionId: string;
}

export interface MtSheetSlots {
  default?: (props: MtSheetSlotProps) => unknown;
  title?: () => unknown;
  description?: () => unknown;
  footer?: (props: MtSheetSlotProps) => unknown;
}
