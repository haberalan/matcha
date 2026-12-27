import { MATCHA_THEME_KEY, type MtThemeContext } from "../Theme.context";

export const useTheme = (): MtThemeContext => {
  const context = inject(MATCHA_THEME_KEY, null);

  if (!context) {
    throw new Error("useTheme must be used inside MtTheme.");
  }

  return context;
};
