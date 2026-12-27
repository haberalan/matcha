import type { IconName } from "~/types/icons";
import type { MtSize } from "~/types/field";
import type { MtLinkProps } from "../Link";
import type { MtButtonVariant } from "../Button";

export interface MtIconButtonProps {
  label: string;
  icon?: IconName;
  variant?: Exclude<MtButtonVariant, "link">;
  size?: MtSize;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
  rounded?: boolean;
  link?: MtLinkProps;
}

export interface MtIconButtonEmits {
  click: [event: MouseEvent];
}

export interface MtIconButtonSlots {
  default?: () => unknown;
}
