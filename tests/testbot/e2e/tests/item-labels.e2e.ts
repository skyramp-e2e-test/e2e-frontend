// Item labels in the item list are shown trimmed of leading and trailing whitespace,
// and items from the real API are still listed by name (also right after adding one).
import { test, expect, getBaseUrl, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { Page } from "@playwright/test";

const baseUrl = getBaseUrl("SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND", "http://localhost:8080");
const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000").replace(/\/+$/, "");

test.use({ viewport: { width: 1280, height: 900 } });

/** Answers the page's GET /api/items with `items` and GET /api/items/count with their number. */
async function stubItemList(page: Page, items: unknown[]): Promise<void> {
  await page.route("**/api/items", (route) =>
    route.request().method() === "GET"
      ? route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(items) })
      : route.fallback(),
  );
  await page.route("**/api/items/count", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ count: items.length }) }),
  );
}

/** The raw textContent of the list row at `index` (not whitespace-normalised, unlike toHaveText). */
function rowText(page: Page, index: number): Promise<string | null> {
  return page
    .getByTestId("item-list")
    .locator(`[data-testid="item"][data-index="${index}"]`)
    .evaluate((el) => el.textContent);
}

function rowTextById(page: Page, id: string): Promise<string | null> {
  return page
    .getByTestId("item-list")
    .locator(`[data-testid="item"][data-item-id="${id}"]`)
    .evaluate((el) => el.textContent);
}

async function openList(page: Page, expectedCount: number): Promise<void> {
  await page.goto(`${baseUrl}/`);
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", String(expectedCount));
}

test.describe("item list labels", () => {
  test("string labels are shown without surrounding whitespace, inner whitespace kept", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, ["  apple  ", "\tpear\n", "two  words "]);
    await openList(page, 3);
    await expect(page.getByTestId("item")).toHaveCount(3);
    await expect.poll(() => rowText(page, 0)).toBe("apple");
    await expect.poll(() => rowText(page, 1)).toBe("pear");
    await expect.poll(() => rowText(page, 2)).toBe("two  words");
  });

  test("whitespace-only and empty string items render as empty rows", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, ["   ", ""]);
    await openList(page, 2);
    await expect(page.getByTestId("item")).toHaveCount(2);
    await expect.poll(() => rowText(page, 0)).toBe("");
    await expect.poll(() => rowText(page, 1)).toBe("");
    await expect(page.getByTestId("empty-state")).toBeHidden();
  });

  test("number and boolean items are shown as their string form", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, [42, true, 0]);
    await openList(page, 3);
    await expect.poll(() => rowText(page, 0)).toBe("42");
    await expect.poll(() => rowText(page, 1)).toBe("true");
    await expect.poll(() => rowText(page, 2)).toBe("0");
  });

  test("object item name and title labels are shown trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, [
      { id: 1, name: "  padded  " },
      { id: 2, title: "  titled  " },
    ]);
    await openList(page, 2);
    await expect(page.getByTestId("item-list").locator('[data-testid="item"][data-item-id="1"]')).toHaveCount(1);
    await expect(page.getByTestId("item-list").locator('[data-testid="item"][data-item-id="2"]')).toHaveCount(1);
    await expect.poll(() => rowTextById(page, "1")).toBe("padded");
    await expect.poll(() => rowTextById(page, "2")).toBe("titled");
  });

  test("a null item renders as an empty row and the rest of the list still shows", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, [null, " x "]);
    await openList(page, 2);
    await expect.poll(() => rowText(page, 0)).toBe("");
    await expect.poll(() => rowText(page, 1)).toBe("x");
    await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
  });
});

/** Deletes every item of the real API whose name is `name`. */
async function deleteItemsNamed(page: Page, name: string): Promise<void> {
  const res = await page.request.get(`${apiUrl}/api/items`);
  const items = (await res.json()) as Array<{ id: string; name: string }>;
  for (const item of items.filter((i) => i.name === name)) {
    await page.request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}

async function shownCount(page: Page): Promise<number> {
  const countEl = page.getByTestId("item-count");
  await expect(countEl).toHaveAttribute("data-state", "ok");
  return Number(await countEl.getAttribute("data-count"));
}

test("an item added with spaces around its name is listed by its trimmed name", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const name = `Trim journey item ${Date.now()}-${test.info().workerIndex}`;
  try {
    await page.goto(`${baseUrl}/`);
    await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
    const before = await shownCount(page);

    await page.getByTestId("item-name-input").fill(`  ${name}  `);
    const postRequest = page.waitForRequest((r) => r.url().endsWith("/api/items") && r.method() === "POST");
    await page.getByTestId("add-item-submit").click();
    expect((await postRequest).postDataJSON()).toEqual({ name });

    await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
    await expect(page.getByTestId("item-name-input")).toHaveValue("");
    const row = page.getByTestId("item-list").getByTestId("item").filter({ hasText: name });
    await expect(row).toHaveCount(1);
    await expect.poll(() => row.evaluate((el) => el.textContent)).toBe(name);
    await expect(page.getByTestId("item-count")).toHaveAttribute("data-count", String(before + 1));
  } finally {
    await deleteItemsNamed(page, name);
  }
});
