/* © 2026 Brillionaire Ventures — CivIQ™ proprietary. See /terms. */
import { createRoot } from "react-dom/client";
import { AppErrorBoundary } from "./components/AppErrorBoundary";
import { initializeNative } from "./lib/native";
import App from "./App.tsx";
import "./index.css";

// eslint-disable-next-line no-console
console.log(
  "%cCivIQ™ © 2026 Brillionaire Ventures",
  "background:#0A0E1A;color:#FFD23F;padding:6px 10px;border-radius:6px;font-weight:bold;font-size:13px;",
  "\nThis is proprietary code. Unauthorized copying, reproduction, or reuse is prohibited.\nLicensing & inquiries: brillionaireventures@gmail.com"
);

createRoot(document.getElementById("root")!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);

void initializeNative().catch(() => console.warn("Native integration unavailable."));
