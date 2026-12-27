import type { IconName } from "~/types/icons";

export type MtToastVariant =
  "default" | "success" | "error" | "warning" | "info";

export interface MtToastAction {
  label: string;
  onClick: () => void;
}

export interface MtToastOptions {
  title: string;
  description?: string;
  variant?: MtToastVariant;
  icon?: IconName;
  duration?: number;
  dismissible?: boolean;
  action?: MtToastAction;
}

export interface MtToastEntry extends MtToastOptions {
  id: string;
}

export interface MtToastItemProps extends MtToastEntry {
  dismissLabel?: string;
}

export interface MtToastItemEmits {
  close: [];
}

export interface MtToastProps {
  duration?: number;
  label?: string;
  dismissLabel?: string;
}

export interface MtToastSlots {
  default?: () => unknown;
}

export interface MtToastApi {
  push: (toast: MtToastOptions) => string;
  update: (id: string, patch: Partial<MtToastOptions>) => void;
  close: (id: string) => void;
  clear: () => void;
}
