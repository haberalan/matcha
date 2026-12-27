export type MtThemePreference = "light" | "dark" | "system";

export type MtResolvedTheme = "light" | "dark";

export interface MtThemeProps {
  defaultTheme?: MtThemePreference;
  storageKey?: string;
}

export interface MtThemeSlots {
  default?: () => unknown;
}
