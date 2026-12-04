// How the items page labels what GET /api/items returns. The API answer is stubbed in the page,
// so each test controls the exact items the list renders and touches no shared data.
import { test, expect, type Page } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";

const pageTimeout = 15000;

async function openWithItems(page: Page, items: unknown[]): Promise<Page> {
  page.setDefaultTimeout(pageTimeout);
  const skyrampPage = newSkyrampPlaywrightPage(page);
  await skyrampPage.route("**/api/items", (route) =>
    route.request().method() === "GET"
      ? route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(items) })
      : route.continue(),
  );
  await skyrampPage.route("**/api/items/count", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ count: items.length }) }),
  );
  await skyrampPage.goto("/");
  await expect(skyrampPage.getByTestId("item-list")).toHaveAttribute("data-count", String(items.length));
  return skyrampPage;
}

test("string labels are shown with leading and trailing whitespace removed", async ({ page }) => {
  page = await openWithItems(page, ["  apple \t\n", "\tbanana  "]);
  const items = page.getByTestId("item-list").getByTestId("item");
  await expect(items.filter({ hasText: "apple" })).toHaveJSProperty("textContent", "apple");
  await expect(items.filter({ hasText: "banana" })).toHaveJSProperty("textContent", "banana");
});

test("whitespace inside a string label is kept", async ({ page }) => {
  page = await openWithItems(page, ["  big  red apple  "]);
  const item = page.getByTestId("item-list").getByTestId("item").filter({ hasText: "apple" });
  await expect(item).toHaveJSProperty("textContent", "big  red apple");
});

test("number and boolean items are shown as their string form", async ({ page }) => {
  page = await openWithItems(page, [42, false]);
  const items = page.getByTestId("item-list").getByTestId("item");
  await expect(items.filter({ hasText: "42" })).toHaveJSProperty("textContent", "42");
  await expect(items.filter({ hasText: "false" })).toHaveJSProperty("textContent", "false");
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", "2");
  await expect(page.getByTestId("empty-state")).toBeHidden();
});

test("an item name with surrounding whitespace is shown trimmed", async ({ page }) => {
  page = await openWithItems(page, [{ id: "1", name: "  pear  " }]);
  const item = page.locator('[data-testid="item"][data-item-id="1"]');
  await expect(item).toHaveJSProperty("textContent", "pear");
});

test("item name and title labels are both shown trimmed", async ({ page }) => {
  page = await openWithItems(page, [
    { id: "1", name: "  pear  " },
    { id: "2", title: "\tplum " },
  ]);
  await expect(page.locator('[data-testid="item"][data-item-id="1"]')).toHaveJSProperty("textContent", "pear");
  await expect(page.locator('[data-testid="item"][data-item-id="2"]')).toHaveJSProperty("textContent", "plum");
});
