import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const applySafeArea = () => {
  const isAndroid = /Android/i.test(navigator.userAgent);
  if (isAndroid) {
    const viewportHeight = window.innerHeight;
    const visualHeight = window.visualViewport?.height || viewportHeight;
    const inset = viewportHeight - visualHeight;
    if (inset > 0) {
      document.documentElement.style.setProperty("--status-bar-height", `${inset}px`);
    }
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", applySafeArea);
} else {
  applySafeArea();
}

/**
 * Tools-shelf analytics.
 *
 * The client lives with the tools shelf at /tools/_analytics.js, not in this repo, because
 * every tool speaks the same contract and there should be one copy of the consent model.
 * It is injected here rather than added as a <script> tag in index.html on purpose: Vite
 * treats an absolute path in the document as a public asset it must resolve, and this file
 * deliberately lives in the website repo instead of public/.
 *
 * When the app runs standalone (`npm run dev`, or the Tauri shell) the request 404s and
 * nothing happens — window.prsTool stays undefined and every call site no-ops.
 */
const installAnalytics = () => {
  (window as unknown as { PRS_TOOL?: unknown }).PRS_TOOL = {
    id: "pixvox",
    path: "/tools/pixvox/",
  };
  const script = document.createElement("script");
  script.src = "/tools/_analytics.js";
  script.defer = true;
  script.onerror = () => {
    /* blocked or absent — the app is unaffected */
  };
  document.head.appendChild(script);
};

installAnalytics();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
