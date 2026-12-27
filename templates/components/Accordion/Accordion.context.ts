import type { ComputedRef, InjectionKey } from "vue";
import type { MtAccordionHeadingLevel } from "./Accordion.types";

export interface MtAccordionContext {
  isOpen: (value: string) => boolean;
  toggle: (value: string) => void;
  disabled: ComputedRef<boolean>;
  headingLevel: ComputedRef<MtAccordionHeadingLevel>;
}

export const MATCHA_ACCORDION_KEY: InjectionKey<MtAccordionContext> =
  Symbol("MtAccordion");
