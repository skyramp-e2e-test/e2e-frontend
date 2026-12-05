// Item labels in the list (public/app.js itemLabel): the list API is stubbed in the page, so each
// check sees exactly the items it sends, whatever the shared API holds.
import { test, expect, type Page } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";

const frontendUrl = process.env.SKYRAMP_TEST_SERVICE_URL_UI || process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND || "http://localhost:8080";

/** Serves `items` as GET /api/items (and their count), opens the list and waits until it has rendered them. */
async function openListWith(rawPage: Page, items: unknown[]) {
  await rawPage.route("**/api/items/count", (route) => route.fulfill({ json: { count: items.length } }));
  await rawPage.route("**/api/items", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(items) }),
  );
  const page = newSkyrampPlaywrightPage(rawPage);
  await page.goto(`${frontendUrl}/`);
  const list = page.getByTestId("item-list");
  await expect(list).toHaveAttribute("data-count", String(items.length));
  return { page, list, rows: list.getByTestId("item") };
}

test.describe("item list labels", () => {
  test("string items are shown with leading and trailing whitespace removed", async ({ page }) => {
    const { rows } = await openListWith(page, ["  Apple  ", "\tBanana\n"]);
    // Raw textContent, not toHaveText: that normalizes whitespace and would pass untrimmed labels too.
    await expect.poll(() => rows.allTextContents()).toEqual(["Apple", "Banana"]);
  });

  test("number items are shown as their string form", async ({ page }) => {
    const { rows } = await openListWith(page, [42, 0]);
    await expect.poll(() => rows.allTextContents()).toEqual(["42", "0"]);
  });

  test("object items with a padded name or title are shown trimmed", async ({ page }) => {
    const { list } = await openListWith(page, [
      { id: "1", name: "  Apple  " },
      { id: "2", title: "  Pear " },
    ]);
    const apple = list.locator('[data-testid="item"][data-item-id="1"]');
    const pear = list.locator('[data-testid="item"][data-item-id="2"]');
    await expect(apple).toHaveCount(1);
    await expect(pear).toHaveCount(1);
    await expect.poll(() => apple.textContent()).toBe("Apple");
    await expect.poll(() => pear.textContent()).toBe("Pear");
  });

  test("object items are labelled by name, then title, then their JSON", async ({ page }) => {
    const { rows } = await openListWith(page, [{ id: "a", name: "Widget" }, { id: "b", title: "T" }, { id: "c" }]);
    await expect.poll(() => rows.allTextContents()).toEqual(["Widget", "T", '{"id":"c"}']);
  });
});
