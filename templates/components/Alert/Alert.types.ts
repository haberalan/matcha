import type { IconName } from "~/types/icons";
import type { MtButtonProps } from "../Button";

export type MtAlertVariant =
  "default" | "success" | "error" | "warning" | "info";

export interface MtAlertAction {
  label: string;
  onClick: () => void;
  variant?: MtButtonProps["variant"];
}

export interface MtAlertOptions {
  title: string;
  description?: string;
  variant?: MtAlertVariant;
  icon?: IconName;
  duration?: number;
  dismissible?: boolean;
  progress?: boolean;
  action?: MtAlertAction;
}

export interface MtAlertEntry extends MtAlertOptions {
  id: string;
}

export interface MtAlertItemProps extends MtAlertEntry {
  defaultDuration?: number;
  paused?: boolean;
  dismissLabel?: string;
}

export interface MtAlertItemEmits {
  close: [];
}

export interface MtAlertProps {
  duration?: number;
  label?: string;
  dismissLabel?: string;
}

export interface MtAlertSlots {
  default?: () => unknown;
}

export interface MtAlertApi {
  push: (alert: MtAlertOptions) => string;
  update: (id: string, patch: Partial<MtAlertOptions>) => void;
  close: (id: string) => void;
  clear: () => void;
}
