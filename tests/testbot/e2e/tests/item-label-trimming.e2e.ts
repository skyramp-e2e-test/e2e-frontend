// How the item list labels each item GET /api/items returns. The list is stubbed in the browser, since the
// README ("Expected API shapes") lets any API back the page and the real API already trims names it stores.
// Labels are read as raw textContent and compared with ===: toHaveText normalises whitespace and CSS hides it.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { Page } from "@playwright/test";

async function openWithItems(rawPage: Page, items: unknown[]): Promise<Page> {
  await rawPage.route("**/api/items", (route) =>
    route.request().method() === "GET"
      ? route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(items) })
      : route.continue(),
  );
  await rawPage.route("**/api/items/count", (route) => route.fulfill({ json: { count: items.length } }));
  const page = newSkyrampPlaywrightPage(rawPage) as unknown as Page;
  await page.goto("/");
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", String(items.length));
  await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
  return page;
}

async function labels(page: Page): Promise<(string | null)[]> {
  return page.getByTestId("item-list").getByTestId("item").evaluateAll((els) => els.map((el) => el.textContent));
}

test("string items are shown without leading or trailing spaces, tabs and newlines", async ({ page }) => {
  page = await openWithItems(page, ["  Milk  ", "\tTab\n"]);
  await expect(page.getByTestId("item")).toHaveCount(2);
  expect(await labels(page)).toEqual(["Milk", "Tab"]);
});

test("an object item's name is shown trimmed", async ({ page }) => {
  page = await openWithItems(page, [{ id: "b1", name: "  Bread  " }]);
  const item = page.getByTestId("item");
  await expect(item).toHaveCount(1);
  await expect(item).toHaveAttribute("data-item-id", "b1");
  expect(await labels(page)).toEqual(["Bread"]);
});

test("an object item's title is shown trimmed when it has no name", async ({ page }) => {
  page = await openWithItems(page, [{ id: "t1", title: "  Titled  " }]);
  await expect(page.getByTestId("item")).toHaveCount(1);
  expect(await labels(page)).toEqual(["Titled"]);
});

test("object items' name and title labels lose surrounding spaces, tabs and newlines", async ({ page }) => {
  page = await openWithItems(page, [
    { id: "b1", name: "  Bread  " },
    { id: "t1", title: "\tTitled\n" },
  ]);
  await expect(page.getByTestId("item")).toHaveCount(2);
  expect(await labels(page)).toEqual(["Bread", "Titled"]);
});

test("trimming keeps whitespace inside the label", async ({ page }) => {
  page = await openWithItems(page, ["  a  b  "]);
  await expect(page.getByTestId("item")).toHaveCount(1);
  expect(await labels(page)).toEqual(["a  b"]);
});

test("number and boolean items are shown as their string form", async ({ page }) => {
  page = await openWithItems(page, [42, true]);
  await expect(page.getByTestId("item")).toHaveCount(2);
  expect(await labels(page)).toEqual(["42", "true"]);
  await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
});

test("a whitespace-only string item is kept in the list with an empty label", async ({ page }) => {
  page = await openWithItems(page, ["   ", "X"]);
  await expect(page.getByTestId("item")).toHaveCount(2);
  expect(await labels(page)).toEqual(["", "X"]);
  await expect(page.getByTestId("empty-state")).toBeHidden();
});
