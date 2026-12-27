import type { InjectionKey } from "vue";

export interface MtScaleProps {
  scale?: number;
  duration?: number;
}

export interface MtScaleSlots {
  default?: () => unknown;
}

export interface MtScaleContext {
  acquire: () => void;
  release: () => void;
}

export const MATCHA_SCALE_KEY: InjectionKey<MtScaleContext> = Symbol("MtScale");
