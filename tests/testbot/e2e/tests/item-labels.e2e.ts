// Item list labels, with GET /api/items scripted in the browser so each label rule is checked on its own input.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { Page } from "@playwright/test";

const uiBaseUrl = process.env.SKYRAMP_TEST_SERVICE_URL_UI || "http://localhost:8080";

async function openWithItems(page: Page, items: unknown[]) {
  await page.route("**/api/items", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(items) }),
  );
  await page.route("**/api/items/count", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ count: items.length }) }),
  );
  await page.goto(`${uiBaseUrl}/`);
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", String(items.length));
}

const rowAt = (page: Page, index: number) => page.locator(`[data-testid="item"][data-index="${index}"]`);
const rowWithId = (page: Page, id: string) => page.locator(`[data-testid="item"][data-item-id="${id}"]`);

test.describe("item list labels", () => {
  test("plain-string items are shown without leading or trailing whitespace", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, ["  Milk  and eggs \t", "\n Bread "]);

    // textContent, not innerText: the browser collapses whitespace in innerText.
    expect(await rowAt(page, 0).textContent()).toBe("Milk  and eggs");
    expect(await rowAt(page, 1).textContent()).toBe("Bread");
  });

  test("object items with a padded name or title are shown trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, [
      { id: "a1", name: "  Padded  " },
      { id: "a2", title: "\tTitled " },
    ]);

    expect.soft(await rowWithId(page, "a1").textContent()).toBe("Padded");
    expect.soft(await rowWithId(page, "a2").textContent()).toBe("Titled");
  });
});
