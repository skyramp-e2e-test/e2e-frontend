import { test, expect } from "@playwright/test";
import { uiBaseUrl } from "../pages/items-page";

test('served page has one h1 page-title reading exactly "Your items"', async ({ request }) => {
  for (const path of ["/", "/index.html"]) {
    await test.step(`GET ${path}`, async () => {
      const res = await request.get(`${uiBaseUrl}${path}`);
      expect.soft(res.status(), path).toBe(200);
      expect.soft(res.headers()["content-type"], path).toMatch(/^text\/html/);
      const html = await res.text();
      const h1s = [...html.matchAll(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/gi)];
      expect.soft(h1s, `${path}: number of <h1>`).toHaveLength(1);
      expect.soft(h1s[0]?.[1] ?? "", path).toMatch(/\bdata-testid="page-title"/);
      expect.soft(h1s[0]?.[2], path).toBe("Your items");
      expect.soft(html, path).not.toContain('<h1 data-testid="page-title">Items</h1>');
    });
  }
});
