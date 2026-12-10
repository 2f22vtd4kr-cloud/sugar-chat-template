export type SugarTheme = "black";

export const DEFAULT_SUGAR_THEME: SugarTheme = "black";

export function getSavedSugarTheme(): SugarTheme {
  return "black";
}

export function applySugarTheme(_theme: SugarTheme = "black"): void {
  if (typeof document === "undefined") return;
  document.documentElement.classList.remove("light");
  document.documentElement.dataset.theme = "black";
  try { localStorage.setItem("sugar_theme", "black"); } catch { /* storage unavailable */ }
}
