/** Anonymous, persistent per-browser identifier used for civic engagement
 *  (reactions, comments) on this public app where there is no end-user sign-in. */
const KEY = "civiq:device-id";

export function getDeviceId(): string {
  try {
    let v = localStorage.getItem(KEY);
    if (!v) {
      v = (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36));
      localStorage.setItem(KEY, v);
    }
    return v;
  } catch {
    // SSR / privacy modes: return an ephemeral id so inserts still validate.
    return "anon-" + Math.random().toString(36).slice(2, 14);
  }
}
