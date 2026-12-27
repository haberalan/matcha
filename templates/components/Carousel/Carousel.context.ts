import type { ComputedRef, InjectionKey } from "vue";
import type { MtCarouselOrientation } from "./Carousel.types";

export type MtCarouselSlideSnap = "start" | "end" | "none";

export interface MtCarouselSlideState {
  label: string | undefined;
  current: boolean;
  hidden: boolean;
  snap: MtCarouselSlideSnap;
}

export interface MtCarouselContext {
  orientation: ComputedRef<MtCarouselOrientation>;
  getSlideState: (
    slide: HTMLElement | null | undefined,
  ) => MtCarouselSlideState;
}

export const MATCHA_CAROUSEL_KEY: InjectionKey<MtCarouselContext> =
  Symbol("MtCarousel");
