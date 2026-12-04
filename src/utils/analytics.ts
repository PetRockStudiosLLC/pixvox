/**
 * Analytics for the tools shelf.
 *
 * The client itself is served from the website (public/tools/_analytics.js) and installed
 * by src/main.tsx. This is only the guarded call site, so no feature code ever needs a
 * try/catch or a null check of its own.
 *
 * Deliberately no personal data: an export is reported as "a GLB was exported, from a
 * model of N voxels", never as anything that could identify the person who made it.
 */

type Props = Record<string, string | number | boolean>;

interface ToolsAnalytics {
  track?: (name: string, props?: Props) => void;
}

export function track(name: string, props?: Props): void {
  try {
    const analytics = (window as unknown as { prsTool?: ToolsAnalytics }).prsTool;
    if (analytics && typeof analytics.track === "function") {
      analytics.track(name, props);
    }
  } catch {
    /* analytics must never break an export */
  }
}
