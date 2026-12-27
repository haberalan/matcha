export type MtScrollAreaOrientation = "vertical" | "horizontal" | "both";

export type MtScrollAreaAxis = "vertical" | "horizontal";

export interface MtScrollAreaProps {
  orientation?: MtScrollAreaOrientation;
  type?: "hover" | "always";
}

export interface MtScrollAreaSlots {
  default?: () => unknown;
}

export interface MtScrollAreaExposed {
  viewport: HTMLElement | undefined;
}
