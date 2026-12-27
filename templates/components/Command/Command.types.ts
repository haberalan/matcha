import type { IconName } from "~/types/icons";
import type { MtLinkProps } from "../Link";

export interface MtCommandItem {
  id?: string;
  label: string;
  icon?: IconName;
  link?: MtLinkProps;
  keywords?: string[];
  shortcut?: string[];
  disabled?: boolean;
  onSelect?: () => void;
}

export interface MtCommandGroup {
  id?: string;
  label: string;
  items: MtCommandItem[];
}

export type MtCommandFilter = (
  item: MtCommandItem,
  query: string,
  group: MtCommandGroup,
) => boolean;

export interface MtCommandPanelProps {
  options: MtCommandGroup[];
  placeholder?: string;
  emptyText?: string;
  label?: string;
  filter?: MtCommandFilter;
}

export interface MtCommandProps extends MtCommandPanelProps {
  inline?: boolean;
  persistent?: boolean;
  closeOnSelect?: boolean;
}

export interface MtCommandEmits {
  select: [item: MtCommandItem];
}

export interface MtCommandItemSlotProps {
  item: MtCommandItem;
  group: MtCommandGroup;
  active: boolean;
}

export interface MtCommandSlots {
  item?: (props: MtCommandItemSlotProps) => unknown;
  empty?: (props: { search: string }) => unknown;
  footer?: () => unknown;
}

export interface MtCommandExposed {
  focus: () => void;
}

export interface MtCommandEntry {
  key: string;
  item: MtCommandItem;
  group: MtCommandGroup;
}

export interface MtCommandVisibleGroup {
  key: string;
  group: MtCommandGroup;
  entries: { entry: MtCommandEntry; index: number }[];
}
