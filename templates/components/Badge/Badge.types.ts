import type { IconName } from "~/types/icons";
import type { MtSize } from "~/types/field";
import type { MtLinkProps } from "../Link";

export type MtBadgeVariant =
  "default" | "secondary" | "outline" | "destructive" | "success" | "warning";

export interface MtBadgeProps {
  variant?: MtBadgeVariant;
  size?: MtSize;
  rounded?: boolean;
  disabled?: boolean;
  icon?: IconName;
  iconPosition?: "left" | "right";
  link?: MtLinkProps;
}

export interface MtBadgeSlots {
  default?: () => unknown;
}
