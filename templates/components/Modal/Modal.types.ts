import type { MtSize } from "~/types/field";

export interface MtModalProps {
  title?: string;
  description?: string;
  size?: MtSize;
  persistent?: boolean;
  loading?: boolean;
  showClose?: boolean;
  closeLabel?: string;
  overlayClass?: string;
}

export interface MtModalEmits {
  pointerDownOutside: [event: PointerEvent];
}

export interface MtModalSlotProps {
  close: () => void;
  titleId: string;
  descriptionId: string;
}

export interface MtModalSlots {
  default?: (props: MtModalSlotProps) => unknown;
  title?: () => unknown;
  description?: () => unknown;
  footer?: (props: MtModalSlotProps) => unknown;
}
