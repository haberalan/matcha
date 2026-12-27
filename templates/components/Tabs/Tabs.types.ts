import type { IconName } from "~/types/icons";

export type MtTabsValue = string | number;

export interface MtTabsItem {
  label: string;
  value: MtTabsValue;
  disabled?: boolean;
  icon?: IconName;
}

export interface MtTabsProps {
  tabs: MtTabsItem[];
  defaultValue?: MtTabsValue;
  variant?: "primary" | "secondary";
  orientation?: "horizontal" | "vertical";
  activationMode?: "automatic" | "manual";
  forceMount?: boolean;
  label?: string;
}

export interface MtTabsSlotProps {
  tab: MtTabsItem;
  selected: boolean;
}

export interface MtTabsSlots {
  trigger?: (props: MtTabsSlotProps) => unknown;
  content?: (props: MtTabsSlotProps) => unknown;
  "nav-extra"?: () => unknown;
  [value: string]: ((props: MtTabsSlotProps) => unknown) | undefined;
}
