/**
 * CivIQ Pre-Launch Screenshot Audit
 * Run: npx playwright test audit-screenshots.spec.ts
 * Requires: npx playwright install chromium
 *
 * Saves named PNGs to /audit-screenshots/ at desktop (1440px) and mobile (390px).
 * Pointed at the running local dev server — start it first with `npm run dev`.
 */

import { test, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

const BASE_URL = "http://localhost:8080";
const OUT_DIR = path.join(__dirname, "audit-screenshots");

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const ROUTES: { name: string; path: string; waitFor?: string }[] = [
  { name: "home",          path: "/",                   waitFor: "h1" },
  { name: "demo",          path: "/demo",                waitFor: "text=working prototype" },
  { name: "find-my-reps",  path: "/",                   waitFor: "text=Find" },
  { name: "politicians",   path: "/politicians",         waitFor: "text=Members" },
  { name: "politician-detail", path: "/politicians/C001111", waitFor: "text=Loading" },
  { name: "news",          path: "/news",                waitFor: "article, .news-card, h1" },
  { name: "world-view",    path: "/world",              waitFor: "canvas, .world-map, h1" },
  { name: "local",         path: "/local",              waitFor: "input, h1" },
  { name: "civipedia",     path: "/civipedia",          waitFor: "h1" },
  { name: "terms",         path: "/terms",              waitFor: "h1" },
  { name: "privacy",       path: "/privacy",            waitFor: "h1" },
  { name: "not-found",     path: "/this-route-does-not-exist", waitFor: "text=404, text=Not Found" },
];

const VIEWPORTS = [
  { label: "desktop", width: 1440, height: 900 },
  { label: "mobile",  width: 390,  height: 844 },
];

for (const vp of VIEWPORTS) {
  test.describe(`${vp.label} (${vp.width}px)`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    for (const route of ROUTES) {
      test(`${route.name}`, async ({ page }) => {
        await page.goto(`${BASE_URL}${route.path}`, { waitUntil: "networkidle" });

        // Try to wait for a key element but don't fail the screenshot if absent
        if (route.waitFor) {
          try {
            const selectors = route.waitFor.split(", ");
            await Promise.race(
              selectors.map((s) =>
                s.startsWith("text=")
                  ? page.waitForSelector(`text=${s.slice(5)}`, { timeout: 5000 })
                  : page.waitForSelector(s, { timeout: 5000 }),
              ),
            );
          } catch {
            // continue — screenshot regardless
          }
        }

        // Extra settle time for animations / lazy loads
        await page.waitForTimeout(800);

        const filename = `${vp.label}-${route.name}.png`;
        await page.screenshot({
          path: path.join(OUT_DIR, filename),
          fullPage: true,
        });

        // Loose smoke test: page should have a body
        const body = await page.locator("body").count();
        expect(body).toBe(1);
      });
    }
  });
}
