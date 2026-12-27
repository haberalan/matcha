export type MtResizableOrientation = "horizontal" | "vertical";

export interface MtResizablePanelGroupProps {
  orientation?: MtResizableOrientation;
  keyboardStep?: number;
  storageKey?: string;
}

export interface MtResizablePanelGroupSlots {
  default?: () => unknown;
}

export interface MtResizablePanelGroupExposed {
  layout: number[];
  setLayout: (layout: number[]) => void;
}

export interface MtResizablePanelProps {
  id?: string;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  collapsible?: boolean;
  collapsedSize?: number;
}

export interface MtResizablePanelEmits {
  resize: [size: number];
  collapse: [];
  expand: [];
}

export interface MtResizablePanelSlotProps {
  size: number;
  collapsed: boolean;
}

export interface MtResizablePanelSlots {
  default?: (props: MtResizablePanelSlotProps) => unknown;
}

export interface MtResizablePanelExposed {
  size: number;
  isCollapsed: boolean;
  collapse: () => void;
  expand: () => void;
  resize: (size: number) => void;
}

export interface MtResizableHandleProps {
  withHandle?: boolean;
  disabled?: boolean;
  label?: string;
}
