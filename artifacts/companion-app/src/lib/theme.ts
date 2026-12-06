export type SugarTheme = "red" | "black" | "white";

export const DEFAULT_SUGAR_THEME: SugarTheme = "black";

export function isSugarTheme(value: string): value is SugarTheme {
  return value === "red" || value === "black" || value === "white";
}

/** Read the saved theme, accepting the previous light/dark values for upgrades. */
export function getSugarTheme(): SugarTheme {
  try {
    const saved = localStorage.getItem("sugar_theme");
    if (isSugarTheme(saved ?? "")) return saved as SugarTheme;
    if (saved === "light") return "white";
    if (saved === "dark") return "black";
  } catch {
    // Storage can be unavailable in private or embedded browser contexts.
  }
  return DEFAULT_SUGAR_THEME;
}

/** Apply one coherent theme to both Sugar's tokens and Glisse's material system. */
export function applySugarTheme(theme: SugarTheme): void {
  const root = document.documentElement;
  root.dataset.sugarTheme = theme;
  root.dataset.theme = theme === "white" ? "light" : "dark";
  root.classList.toggle("light", theme === "white");
  try {
    localStorage.setItem("sugar_theme", theme);
  } catch {
    // The current session still receives the chosen theme when persistence is blocked.
  }
}
