// Item labels on the items page: every label the list shows has leading and trailing whitespace removed,
// and items from the real API keep being labelled by their name, including after adding one through the form.
import { test, expect, type Page } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { API_URL, UI_URL, unique, exactText, deleteItemsNamed } from "../item-list";

// Tests in this file run in order in one worker (the config sets no fullyParallel), so the total count the
// real-API tests read changes only by what each adds.
test.setTimeout(30000);

/** Answers the page's GET /api/items with `body`; POST and /api/items/count go on to the real server. */
async function stubItemList(page: Page, body: unknown) {
  await page.route("**/api/items", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  });
}

/** The exact textContent of each item row, in order (toHaveText would normalise the whitespace away). */
async function rowTexts(page: Page): Promise<string[]> {
  return page.getByTestId("item").evaluateAll((els) => els.map((el) => el.textContent ?? ""));
}

test.describe("item labels from a stubbed list", () => {
  test("bare string labels are shown without leading or trailing whitespace", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, ["  Apple  ", "\tBanana\n"]);
    await page.goto(`${UI_URL}/`);
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", "2");
    await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
    expect(await rowTexts(page)).toEqual(["Apple", "Banana"]);
  });

  test("object labels by name are shown trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, [
      { id: "a1", name: "  Apple  " },
      { id: "a2", name: "\tPear\n" },
    ]);
    await page.goto(`${UI_URL}/`);
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", "2");
    const items = page.getByTestId("item");
    await expect(items).toHaveCount(2);
    await expect(page.locator('[data-testid="item"][data-item-id="a1"]')).toHaveCount(1);
    await expect(page.locator('[data-testid="item"][data-item-id="a2"]')).toHaveCount(1);
    expect(await rowTexts(page)).toEqual(["Apple", "Pear"]);
  });

  test("an object labelled by its title inside an items envelope is shown trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, { items: [{ id: "t1", title: "  Cherry\n" }] });
    await page.goto(`${UI_URL}/`);
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", "1");
    expect(await rowTexts(page)).toEqual(["Cherry"]);
  });

  test("an object labelled by its title in a bare array is shown trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, [{ id: "t1", title: "  Cherry  " }]);
    await page.goto(`${UI_URL}/`);
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", "1");
    expect(await rowTexts(page)).toEqual(["Cherry"]);
  });

  test("trimming keeps whitespace inside a label", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, ["  Green  Apple  "]);
    await page.goto(`${UI_URL}/`);
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", "1");
    expect(await rowTexts(page)).toEqual(["Green  Apple"]);
  });

  test("trimming keeps every item, in order, and the list count", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await stubItemList(page, ["  b ", "a", " c"]);
    await page.goto(`${UI_URL}/`);
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", "3");
    await expect(page.getByTestId("empty-state")).toBeHidden();
    const items = page.getByTestId("item");
    await expect(items).toHaveCount(3);
    expect(await rowTexts(page)).toEqual(["b", "a", "c"]);
    expect(await items.evaluateAll((els) => els.map((el) => el.getAttribute("data-index")))).toEqual(["0", "1", "2"]);
  });
});

test.describe("item labels from the real API", () => {
  test("items the API returns are labelled by their name", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const name = `Label Seed ${unique()}`;
    const res = await request.post(`${API_URL}/api/items`, { data: { name } });
    expect(res.status()).toBe(201);
    const { id } = await res.json();
    try {
      await page.goto(`${UI_URL}/`);
      const row = page.locator(`[data-testid="item"][data-item-id="${id}"]`);
      await expect(row).toHaveCount(1);
      expect(await exactText(row)).toBe(name);
    } finally {
      await request.delete(`${API_URL}/api/items/${id}`);
    }
  });

  test("adding an item with surrounding spaces lists it by its trimmed name", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const name = `Trim Form ${unique()}`;
    try {
      await page.goto(`${UI_URL}/`);
      const count = page.getByTestId("item-count");
      await expect(count).toHaveAttribute("data-count", /^\d+$/);
      const before = Number(await count.getAttribute("data-count"));

      await page.getByTestId("item-name-input").fill(`   ${name}   `);
      const posted = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
      await page.getByTestId("add-item-submit").click();
      expect((await posted).postDataJSON()).toEqual({ name });

      const status = page.getByTestId("status");
      await expect(status).toHaveText(`Added "${name}"`);
      await expect(status).toHaveAttribute("data-state", "ok");
      const row = page.getByTestId("item").filter({ hasText: name });
      await expect(row).toHaveCount(1);
      expect(await exactText(row)).toBe(name);
      await expect(count).toHaveAttribute("data-count", String(before + 1));
    } finally {
      await deleteItemsNamed(request, name);
    }
  });
});
