import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/summary.css";
import "./styles/binder.css";
import "./styles/opening.css";
import "./styles/sections.css";
import "./styles/marked.css";
import "./styles/scratchpad.css";
import "./styles/fixes.css";
import "./styles/theme.css";
import "./styles/packaging.css";

const root = document.getElementById("root");
if (root === null) throw new Error("Missing #root element");

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
