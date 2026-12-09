import "./i18n";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./theme-surfaces.css";
import "./monochrome-system.css";
// Must load after the entire legacy theme stack so graphite tokens win the cascade.
import "./matte-redesign.css";

createRoot(document.getElementById("root")!).render(<App />);
