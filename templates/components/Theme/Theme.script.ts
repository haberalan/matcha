import type { MtThemePreference } from "./Theme.types";

const toScriptLiteral = (value: string) =>
  JSON.stringify(value).replace(/</g, "\\u003c");

export function createThemeScript(
  storageKey: string,
  defaultTheme: MtThemePreference,
): string {
  return `(function () {
  try {
    var cookieName = ${toScriptLiteral(storageKey)} + "=";
    var preference = ${toScriptLiteral(defaultTheme)};
    var cookies = document.cookie ? document.cookie.split("; ") : [];

    for (var i = 0; i < cookies.length; i++) {
      if (cookies[i].indexOf(cookieName) === 0) {
        var stored = decodeURIComponent(cookies[i].slice(cookieName.length));

        if (stored === "light" || stored === "dark" || stored === "system") {
          preference = stored;
        }
      }
    }

    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var theme = preference === "system" ? (prefersDark ? "dark" : "light") : preference;
    var root = document.documentElement;

    root.classList.remove("light", "dark");
    root.classList.add(theme);
    root.style.colorScheme = theme;
  } catch (error) {}
})();`;
}
