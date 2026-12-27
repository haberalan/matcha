import type { ComputedRef, InjectionKey } from "vue";
import type { MtResolvedTheme, MtThemePreference } from "./Theme.types";

export interface MtThemeContext {
  preference: ComputedRef<MtThemePreference>;
  theme: ComputedRef<MtResolvedTheme>;
  setTheme: (preference: MtThemePreference) => void;
}

export const MATCHA_THEME_KEY: InjectionKey<MtThemeContext> = Symbol("MtTheme");

export const isThemePreference = (value: unknown): value is MtThemePreference =>
  value === "light" || value === "dark" || value === "system";
