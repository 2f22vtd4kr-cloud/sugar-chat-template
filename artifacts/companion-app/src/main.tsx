import "./i18n";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./theme-surfaces.css";
import "./matte-redesign.css";
// Load last so the monochrome contract overrides all legacy and page-specific themes.
import "./monochrome-system.css";
import "./flat-monochrome.css";

createRoot(document.getElementById("root")!).render(<App />);
