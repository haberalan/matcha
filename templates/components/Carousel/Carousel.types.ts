export type MtCarouselOrientation = "horizontal" | "vertical";

export interface MtCarouselProps {
  orientation?: MtCarouselOrientation;
  loop?: boolean;
  autoplay?: boolean;
  interval?: number;
  label?: string;
}

export interface MtCarouselControlsSlotProps {
  index: number;
  count: number;
  canPrev: boolean;
  canNext: boolean;
  prev: () => void;
  next: () => void;
  scrollTo: (index: number) => void;
}

export interface MtCarouselSlots {
  default?: () => unknown;
  controls?: (props: MtCarouselControlsSlotProps) => unknown;
}

export interface MtCarouselExposed {
  index: number;
  count: number;
  canPrev: boolean;
  canNext: boolean;
  prev: () => void;
  next: () => void;
  scrollTo: (index: number) => void;
}

export interface MtCarouselItemSlots {
  default?: () => unknown;
}
