import type { IconName } from "~/types/icons";

export type MtStepperOrientation = "horizontal" | "vertical";

export type MtStepperItemState = "completed" | "active" | "inactive";

export interface MtStepperItem {
  title: string;
  description?: string;
  icon?: IconName;
  completed?: boolean;
  error?: boolean;
  disabled?: boolean;
}

export interface MtStepperProps {
  items: MtStepperItem[];
  orientation?: MtStepperOrientation;
  nonLinear?: boolean;
  label?: string;
}

export interface MtStepperItemSlotProps {
  item: MtStepperItem;
  step: number;
  state: MtStepperItemState;
}

export interface MtStepperSlotProps {
  step: number;
  item: MtStepperItem | undefined;
  isFirst: boolean;
  isLast: boolean;
  isFinished: boolean;
  next: () => void;
  prev: () => void;
  goTo: (step: number) => void;
}

export interface MtStepperSlots {
  default?: (props: MtStepperSlotProps) => unknown;
  indicator?: (props: MtStepperItemSlotProps) => unknown;
  title?: (props: MtStepperItemSlotProps) => unknown;
  description?: (props: MtStepperItemSlotProps) => unknown;
}

export interface MtStepperExposed {
  next: () => void;
  prev: () => void;
  goTo: (step: number) => void;
}
