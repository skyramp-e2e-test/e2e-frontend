// Browser tests for the Items page heading ("Your items") and the add-an-item journey.
// Recorded with the Skyramp walk helper, then strengthened.
import { test, expect, checkRequestPayload, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { APIRequestContext, Page } from "@playwright/test";

const uiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_UI || process.env.SKYRAMP_TEST_SERVICE_URL_FRONTEND || "http://localhost:8080";
const apiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_API || "http://localhost:3000";

const HEADING = "Your items";

// Every item these tests add starts with this prefix, so a cleanup can find them.
const NAME_PREFIX = "Your items e2e";

function uniqueName(label: string): string {
  return `${NAME_PREFIX} ${label} ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function deleteItemsNamed(request: APIRequestContext, name: string): Promise<void> {
  const res = await request.get(`${apiUrl}/api/items`);
  if (!res.ok()) return;
  const items: Array<{ id: string | number; name: string }> = await res.json();
  for (const item of items.filter((i) => i.name === name)) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}

// Waits until the page script has loaded the list and the count, and returns the count shown.
async function waitForLoadedCount(page: Page): Promise<number> {
  await expect(page.getByTestId("status")).toHaveText("");
  await expect(page.getByTestId("item-count-value")).toHaveText(/^\d+$/);
  return Number(await page.getByTestId("item-count-value").textContent());
}

async function addItem(page: Page, name: string): Promise<void> {
  await page.getByPlaceholder("Item name").fill(name);
  const responsePromise = page.waitForResponse((r) => r.url().endsWith("/api/items") && r.request().method() === "POST");
  await page.getByRole("button", { name: "Add" }).click();
  const response = await responsePromise;
  checkRequestPayload(response.request().postDataJSON(), { name });
  expect(response.status()).toBe(201);
}

test.describe("Items page heading", () => {
  let created: string | undefined;

  test.afterEach(async ({ request }) => {
    if (created) await deleteItemsNamed(request, created);
  });

  test("the level-1 heading reads exactly Your items after load and after adding an item", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await page.goto(`${uiUrl}/`);
    await waitForLoadedCount(page);

    const heading = page.getByTestId("page-title");
    await expect(heading).toHaveText(HEADING);
    expect(await heading.evaluate((el) => el.tagName)).toBe("H1");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(HEADING);
    await expect(page.getByRole("heading", { level: 1, name: "Items", exact: true })).toHaveCount(0);

    created = uniqueName("heading");
    await addItem(page, created);
    await expect(page.getByTestId("status")).toHaveText(`Added "${created}"`);
    await expect(heading).toHaveText(HEADING);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(HEADING);
  });
});

test.describe("Your items journey", () => {
  let created: string | undefined;

  test.afterEach(async ({ request }) => {
    if (created) await deleteItemsNamed(request, created);
  });

  test("open my items page, add an item, and see it after a reload", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const name = uniqueName("journey");
    let n = 0;

    await test.step("1. open the items page", async () => {
      await page.goto(`${uiUrl}/`);
      n = await waitForLoadedCount(page);
      await expect.soft(page.getByTestId("page-title")).toHaveText(HEADING);
      await expect.soft(page.getByTestId("item-count")).toHaveText(`Total items: ${n}`);
      await expect.soft(page.getByTestId("item")).toHaveCount(n);
      if (n === 0) await expect.soft(page.getByTestId("empty-state")).toBeVisible();
      else await expect.soft(page.getByTestId("empty-state")).toBeHidden();
      await expect.soft(page.getByTestId("status")).not.toHaveClass(/error/);
    });

    await test.step("2. add an item", async () => {
      created = name;
      await addItem(page, name);
      await expect.soft(page.getByTestId("status")).toHaveText(`Added "${name}"`);
      await expect.soft(page.getByPlaceholder("Item name")).toHaveValue("");
      await expect.soft(page.getByTestId("item")).toHaveCount(n + 1);
      await expect.soft(page.getByTestId("item").filter({ hasText: name })).toHaveAttribute("data-index", String(n));
      await expect.soft(page.getByTestId("item-count")).toHaveText(`Total items: ${n + 1}`);
      await expect.soft(page.getByTestId("empty-state")).toBeHidden();
      await expect.soft(page.getByTestId("page-title")).toHaveText(HEADING);
    });

    await test.step("3. reload the page", async () => {
      await page.reload();
      await expect(page.getByTestId("status")).toHaveText("");
      await expect.soft(page.getByTestId("page-title")).toHaveText(HEADING);
      await expect.soft(page.getByTestId("item-count")).toHaveText(`Total items: ${n + 1}`);
      await expect.soft(page.getByTestId("item")).toHaveCount(n + 1);
      await expect.soft(page.getByTestId("item").filter({ hasText: name })).toHaveAttribute("data-index", String(n));
      await expect.soft(page.getByTestId("empty-state")).toBeHidden();
      await expect.soft(page.getByTestId("status")).not.toHaveClass(/error/);
    });
  });
});
