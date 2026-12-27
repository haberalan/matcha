import type { MtSize } from "~/types/field";

export interface MtAlertDialogProps {
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  size?: MtSize;
  onConfirm?: () => unknown;
}

export interface MtAlertDialogEmits {
  cancel: [];
}

export interface MtAlertDialogFooterSlotProps {
  confirm: () => Promise<void>;
  cancel: () => void;
  loading: boolean;
}

export interface MtAlertDialogSlots {
  default?: () => unknown;
  title?: () => unknown;
  description?: () => unknown;
  footer?: (props: MtAlertDialogFooterSlotProps) => unknown;
}
