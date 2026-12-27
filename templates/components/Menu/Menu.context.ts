import type { ComputedRef, InjectionKey } from "vue";

export interface MtMenuRadioGroupContext {
  value: ComputedRef<string | undefined>;
  select: (value: string) => void;
}

export const MATCHA_MENU_RADIO_GROUP_KEY: InjectionKey<MtMenuRadioGroupContext> =
  Symbol("MtMenuRadioGroup");
