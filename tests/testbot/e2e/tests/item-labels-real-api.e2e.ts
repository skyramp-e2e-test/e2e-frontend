// Item list labels against the running frontend and the real e2e-api. Every item a test makes is named with
// "tb-labels-" and a run-unique suffix, and deleted through the API when the test ends.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { APIRequestContext, Page } from "@playwright/test";

const uiBaseUrl = process.env.SKYRAMP_TEST_SERVICE_URL_UI || "http://localhost:8080";
const apiBaseUrl = process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000";

type Item = { id: string; name: string };

const uniqueSuffix = () => `tb-labels-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

async function deleteItemsNamed(request: APIRequestContext, names: string[]) {
  const res = await request.get(`${apiBaseUrl}/api/items`);
  const items: Item[] = await res.json();
  for (const item of items.filter((i) => names.includes(i.name))) {
    await request.delete(`${apiBaseUrl}/api/items/${item.id}`);
  }
}

const itemRowNamed = (page: Page, name: string) => page.getByTestId("item").filter({ hasText: name });

async function readCount(page: Page): Promise<number> {
  const countEl = page.getByTestId("item-count");
  await expect(countEl).toHaveAttribute("data-state", "ok");
  return Number(await countEl.getAttribute("data-count"));
}

test.describe("item list labels with the real API", () => {
  const created: string[] = [];

  test.afterEach(async ({ request }) => {
    await deleteItemsNamed(request, created.splice(0));
  });

  test("an item added with surrounding spaces is listed with its name trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const name = `Label ${uniqueSuffix()}`;
    created.push(name);

    await page.goto(`${uiBaseUrl}/`);
    const before = await readCount(page);

    await page.getByTestId("item-name-input").fill(`   ${name}   `);
    const postRequest = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
    await page.getByTestId("add-item-submit").click();
    expect((await postRequest).postDataJSON()).toEqual({ name });

    await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
    await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
    await expect(itemRowNamed(page, name)).toHaveCount(1);
    expect(await itemRowNamed(page, name).textContent()).toBe(name);
    await expect.poll(() => readCount(page)).toBeGreaterThanOrEqual(before + 1);

    await page.reload();
    await expect(itemRowNamed(page, name)).toHaveCount(1);
    expect(await itemRowNamed(page, name).textContent()).toBe(name);
  });

  test("object items from the API are labelled by their name", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const sfx = uniqueSuffix();
    const made: Item[] = [];
    for (const name of [`Alpha ${sfx}`, `Beta ${sfx}`]) {
      created.push(name);
      const res = await request.post(`${apiBaseUrl}/api/items`, { data: { name } });
      expect(res.status()).toBe(201);
      made.push(await res.json());
    }

    await page.goto(`${uiBaseUrl}/`);
    for (const item of made) {
      const row = page.locator(`[data-testid="item"][data-item-id="${item.id}"]`);
      await expect(row).toHaveCount(1);
      expect(await row.textContent()).toBe(item.name);
    }
    expect(made.map((i) => i.name)).toEqual([`Alpha ${sfx}`, `Beta ${sfx}`]);
  });

  test("user adds an item whose name has extra spaces and sees it listed cleanly", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const name = `Label ${uniqueSuffix()}`;
    created.push(name);
    let before = 0;

    await test.step("1. open the items page and see the list and total load", async () => {
      await page.goto(`${uiBaseUrl}/`);
      await expect(page.getByTestId("page-title")).toHaveText("Items");
      await expect.soft(page.getByTestId("item-list")).toHaveAttribute("data-count", /^\d+$/);
      await expect.soft(page.getByTestId("status")).not.toHaveAttribute("data-state", "error");
      before = await readCount(page);
    });

    await test.step("2. type a padded name, click Add, and see the trimmed row", async () => {
      await page.getByTestId("item-name-input").fill(`   ${name}   `);
      const postRequest = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
      await page.getByTestId("add-item-submit").click();
      expect.soft((await postRequest).postDataJSON()).toEqual({ name });
      await expect.soft(page.getByTestId("status")).toHaveText(`Added "${name}"`);
      await expect(itemRowNamed(page, name)).toHaveCount(1);
      expect.soft(await itemRowNamed(page, name).textContent()).toBe(name);
      await expect.soft.poll(() => readCount(page)).toBeGreaterThanOrEqual(before + 1);
    });

    await test.step("3. reload and see the row still trimmed", async () => {
      await page.reload();
      await expect(itemRowNamed(page, name)).toHaveCount(1);
      expect(await itemRowNamed(page, name).textContent()).toBe(name);
      expect(await readCount(page)).toBeGreaterThanOrEqual(before + 1);
    });
  });
});
