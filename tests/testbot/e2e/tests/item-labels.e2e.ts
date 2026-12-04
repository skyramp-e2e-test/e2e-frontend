// Item labels on the items page are shown trimmed at both ends (e2e-frontend public/app.js itemLabel).
// Label text is read as raw DOM textContent: innerText / toHaveText collapse leading and trailing
// whitespace and would pass on an untrimmed label.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { Page } from "@playwright/test";
import { baseUrl, deleteItemsNamed, rawText, uniqueSuffix } from "../support/items";

test.use({ viewport: { width: 1280, height: 900 } });

/** Opens the items page with GET /api/items answered by `body`; the count still comes from the running app. */
async function openWithItems(page: Page, body: unknown, expectedCount: number) {
  await page.route(
    (url) => url.pathname === "/api/items",
    (route) =>
      route.request().method() === "GET"
        ? route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) })
        : route.fallback(),
  );
  await page.goto(`${baseUrl}/`);
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", String(expectedCount));
  await expect(page.getByTestId("status")).toHaveText("");
}

test.describe("item labels are trimmed", () => {
  test.beforeEach(async ({ page }, testInfo) => {
    page.setDefaultTimeout(15000);
    testInfo.setTimeout(60000);
  });

  test("string labels have leading and trailing whitespace removed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, ["  apple  ", "\tbanana\n"], 2);
    const items = page.getByTestId("item-list").getByTestId("item");
    expect(await rawText(items.and(page.locator('[data-index="0"]')))).toBe("apple");
    expect(await rawText(items.and(page.locator('[data-index="1"]')))).toBe("banana");
  });

  test("whitespace inside a label is kept, only the ends are trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, ["  big   red  box "], 1);
    const item = page.getByTestId("item-list").getByTestId("item");
    expect(await rawText(item)).toBe("big   red  box");
  });

  test("an item object's name is shown trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, [{ id: "1", name: "  Widget  " }, { id: "2", name: "Plain" }], 2);
    const list = page.getByTestId("item-list");
    expect.soft(await rawText(list.locator('[data-item-id="1"]'))).toBe("Widget");
    expect.soft(await rawText(list.locator('[data-item-id="2"]'))).toBe("Plain");
  });

  test("an item object's title is shown trimmed when it has no name", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, { items: [{ id: "7", title: "  Gizmo " }] }, 1);
    expect(await rawText(page.getByTestId("item-list").locator('[data-item-id="7"]'))).toBe("Gizmo");
  });

  test("an item added through the form is shown with a trimmed label", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const suffix = uniqueSuffix();
    const name = `Trimmed Gadget ${suffix}`;
    try {
      await page.goto(`${baseUrl}/`);
      await expect(page.getByTestId("status")).toHaveText("");
      await expect(page.getByTestId("item-count")).toHaveAttribute("data-state", "ok");
      const listBefore = Number(await page.getByTestId("item-list").getAttribute("data-count"));
      const countBefore = Number(await page.getByTestId("item-count-value").textContent());

      await page.getByTestId("item-name-input").fill(`   ${name}   `);
      const posted = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
      await page.getByTestId("add-item-submit").click();
      expect((await posted).postDataJSON()).toEqual({ name });

      await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
      await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
      const added = page.getByTestId("item-list").getByTestId("item").filter({ hasText: suffix });
      await expect(added).toHaveCount(1);
      expect(await rawText(added)).toBe(name);
      // Other tests may add items meanwhile: the counts must have gone up by at least this one item.
      await expect
        .poll(async () => Number(await page.getByTestId("item-list").getAttribute("data-count")))
        .toBeGreaterThanOrEqual(listBefore + 1);
      await expect
        .poll(async () => Number(await page.getByTestId("item-count-value").textContent()))
        .toBeGreaterThanOrEqual(countBefore + 1);
    } finally {
      await deleteItemsNamed(request, suffix);
    }
  });
});
