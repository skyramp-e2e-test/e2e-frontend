// Item labels in the list are trimmed before they are shown (public/app.js itemLabel).
// GET /api/items and /api/items/count are stubbed per test, so each test controls exactly what the list receives.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { Page } from "@playwright/test";

const baseUrl = process.env.SKYRAMP_TEST_SERVICE_URL_UI || process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND || "http://localhost:8080";
const apiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000";

test.use({ viewport: { width: 1280, height: 900 } });

/** Stubs the items API with `items`, opens the items page and waits until the list has rendered them. */
async function openWithItems(page: Page, items: unknown[]) {
  await page.route("**/api/items/count", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ count: items.length }) }),
  );
  await page.route("**/api/items", (route) => {
    if (route.request().method() !== "GET") return route.fallback();
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(items) });
  });
  await page.goto(`${baseUrl}/`);
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", String(items.length));
  await expect(page.getByTestId("status")).toHaveText("");
}

/** The exact textContent of each list entry, in order (not innerText, which collapses whitespace). */
const labels = (page: Page) =>
  page.getByTestId("item-list").getByTestId("item").evaluateAll((entries) => entries.map((entry) => entry.textContent));

test.describe("item labels", () => {
  test.beforeEach(async ({ page }) => {
    page.setDefaultTimeout(15000);
  });

  test("string items are shown with surrounding whitespace removed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, ["  Apple  ", "\tBanana\n"]);
    await expect.poll(() => labels(page)).toEqual(["Apple", "Banana"]);
  });

  test("an object item is shown by its name with surrounding whitespace removed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, [{ id: "a1", name: "  Apple  " }]);
    await expect(page.getByTestId("item")).toHaveAttribute("data-item-id", "a1");
    await expect.poll(() => labels(page)).toEqual(["Apple"]);
  });

  test("an object item without a name is shown by its title with surrounding whitespace removed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, [{ id: "t1", title: "  Report  " }]);
    await expect(page.getByTestId("item")).toHaveAttribute("data-item-id", "t1");
    await expect.poll(() => labels(page)).toEqual(["Report"]);
  });

  test("only the ends are trimmed: inner whitespace is kept and plain labels are unchanged", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, ["  Big  Apple  ", "Pear", 42]);
    await expect.poll(() => labels(page)).toEqual(["Big  Apple", "Pear", "42"]);
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", "3");
    await expect(page.getByTestId("empty-state")).toBeHidden();
  });

  test("a whitespace-only item is still listed as its own empty entry", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, ["   ", "Pear"]);
    await expect(page.getByTestId("item")).toHaveCount(2);
    await expect.poll(() => labels(page)).toEqual(["", "Pear"]);
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", "2");
    await expect(page.getByTestId("empty-state")).toBeHidden();
  });

  test("journey: open the items page and read the trimmed labels", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const run = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
    const names = [`TrimLabel-Apple-${run}`, `TrimLabel-Big  Apple-${run}`];
    const created: { id: string; name: string }[] = [];
    try {
      // Setup: items created through the real API with whitespace around their names.
      for (const name of names) {
        const res = await request.post(`${apiUrl}/api/items`, { data: { name: `  ${name}  ` } });
        expect(res.status()).toBe(201);
        created.push(await res.json());
      }
      const entryOf = (name: string) =>
        page.getByTestId("item-list").getByTestId("item").filter({ hasText: name });
      await test.step("1. open the items page: the list renders every item", async () => {
        await page.goto(`${baseUrl}/`);
        await expect(page.getByTestId("status")).toHaveText("");
        for (const item of created) {
          await expect.soft(entryOf(item.name)).toHaveAttribute("data-item-id", item.id);
        }
        await expect.soft(page.getByTestId("empty-state")).toBeHidden();
      });
      await test.step("2. read each entry: labels are trimmed at both ends, inner whitespace kept", async () => {
        for (const name of names) {
          await expect.soft.poll(() => entryOf(name).evaluate((entry) => entry.textContent)).toBe(name);
        }
      });
    } finally {
      for (const item of created) await request.delete(`${apiUrl}/api/items/${item.id}`);
    }
  });
});
