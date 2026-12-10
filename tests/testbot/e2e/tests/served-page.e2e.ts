import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { uiUrl } from "./service-urls";

test("the served Items page HTML has the h1 page-title reading exactly \"Your items\"", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const response = await page.request.get(`${uiUrl()}/`);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/html");

  const html = await response.text();
  const headings = [...html.matchAll(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/gi)];
  expect(headings).toHaveLength(1);
  const [, attributes, text] = headings[0];
  expect(attributes).toContain('data-testid="page-title"');
  expect(text.trim()).toBe("Your items");
});
