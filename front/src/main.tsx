// Application entry point: mounts the React tree into #root (see index.html).
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css"; // global styles, loaded once for the whole app

// "!" asserts #root exists — it is declared statically in index.html.
createRoot(document.getElementById("root")!).render(
  // StrictMode adds dev-only checks (double-invokes effects, flags legacy APIs).
  <StrictMode>
    <App />
  </StrictMode>,
);
