// User journeys through the item list, against the real app and API (no network stubs).
import { test, expect, getBaseUrl, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { Page } from "@playwright/test";

const baseUrl = getBaseUrl("SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND", "http://localhost:8080");
const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000").replace(/\/+$/, "");

test.use({ viewport: { width: 1280, height: 900 } });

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

test("open the item list and see each item label without stray spaces", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const name = `Trim journey item ${Date.now()}-${test.info().workerIndex}`;
  try {
    // The real API only returns objects and stores names trimmed, so the journey seeds an item
    // whose name was sent with surrounding whitespace and reads how the list shows it.
    const created = await page.request.post(`${apiUrl}/api/items`, { data: { name: `  ${name}\t` } });
    expect(created.status()).toBe(201);
    const id = String((await created.json()).id);

    await test.step("1. open the items page", async () => {
      await page.goto(`${baseUrl}/`);
      await expect.soft(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
      await expect.soft(page.getByTestId("empty-state")).toBeHidden();
    });

    await test.step("2. read the seeded item's label in the list", async () => {
      const row = page.getByTestId("item-list").locator(`[data-testid="item"][data-item-id="${id}"]`);
      await expect.soft(row).toHaveCount(1);
      await expect.soft.poll(() => row.evaluate((el) => el.textContent)).toBe(name);
    });
  } finally {
    await deleteItemsNamed(page, name);
  }
});

test("add an item with spaces around its name and see it listed", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const name = `Trim journey item ${Date.now()}-${test.info().workerIndex}`;
  try {
    await page.goto(`${baseUrl}/`);
    await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
    const before = await shownCount(page);

    await test.step("1. type the name with surrounding spaces", async () => {
      await page.getByTestId("item-name-input").fill(`  ${name}  `);
      await expect.soft(page.getByTestId("item-name-input")).toHaveValue(`  ${name}  `);
      await expect.soft(page.getByTestId("item-list").getByTestId("item").filter({ hasText: name })).toHaveCount(0);
      await expect.soft(page.getByTestId("item-count")).toHaveAttribute("data-count", String(before));
    });

    await test.step("2. click Add", async () => {
      const postRequest = page.waitForRequest((r) => r.url().endsWith("/api/items") && r.method() === "POST");
      await page.getByTestId("add-item-submit").click();
      expect.soft((await postRequest).postDataJSON()).toEqual({ name });
      await expect.soft(page.getByTestId("status")).toHaveText(`Added "${name}"`);
      await expect.soft(page.getByTestId("item-name-input")).toHaveValue("");
      await expect.soft(page.getByTestId("item-count")).toHaveAttribute("data-count", String(before + 1));
      const row = page.getByTestId("item-list").getByTestId("item").filter({ hasText: name });
      await expect.soft(row).toHaveCount(1);
      await expect.soft.poll(() => row.evaluate((el) => el.textContent)).toBe(name);
    });
  } finally {
    await deleteItemsNamed(page, name);
  }
});
