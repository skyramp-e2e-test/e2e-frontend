// Items page heading: the page's one h1 reads "Your items" (not "Items") on load, after adding an item and after a reload.
// Drafted with the Skyramp walk helper, then extended to check every step.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { APIRequestContext, Page } from "@playwright/test";

const uiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_UI || process.env.SKYRAMP_TEST_SERVICE_URL_FRONTEND || "http://localhost:8080").replace(/\/+$/, "");
const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_API || "http://localhost:3000").replace(/\/+$/, "");

const HEADING = "Your items";

type Item = { id: number | string; name: string };

/** Deletes, through the API, every item whose name is exactly `name`. */
async function deleteItemsNamed(request: APIRequestContext, name: string): Promise<void> {
  const res = await request.get(`${apiUrl}/api/items`, { params: { q: name } });
  if (!res.ok()) return;
  const body = await res.json();
  const items: Item[] = Array.isArray(body) ? body : body.items ?? [];
  for (const item of items.filter((i) => i.name === name)) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}

/** Adds an item through the form, checking the POST /api/items body it sends. */
async function addItem(page: Page, name: string): Promise<void> {
  await page.getByPlaceholder("Item name").fill(name);
  const posted = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
  await page.getByRole("button", { name: "Add" }).click();
  expect.soft((await posted).postDataJSON()).toEqual({ name });
  await expect.soft(page.getByRole("status")).toHaveText(`Added "${name}"`);
}

async function expectHeading(page: Page): Promise<void> {
  await expect.soft(page.getByTestId("page-title")).toHaveText(HEADING);
  await expect.soft(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect.soft(page.getByRole("heading", { level: 1 })).toHaveText(HEADING);
  await expect.soft(page.getByRole("heading", { level: 1, name: "Items", exact: true })).toHaveCount(0);
}

test.use({ viewport: { width: 1280, height: 900 } });

test.describe("Items page heading", () => {
  test("the page heading reads exactly Your items on load, after adding an item and after a reload", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const name = `Heading case item ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      await test.step("open the Items page", async () => {
        await page.goto(`${uiUrl}/`);
        await expectHeading(page);
      });
      await test.step("after the page script loads the list", async () => {
        await expect.soft(page.getByTestId("item-count-value")).toHaveText(/^\d+$/);
        await expectHeading(page);
      });
      await test.step("after adding an item", async () => {
        await addItem(page, name);
        await expect.soft(page.getByTestId("item").filter({ hasText: name })).toHaveCount(1);
        await expectHeading(page);
      });
      await test.step("after a reload", async () => {
        await page.goto(`${uiUrl}/`);
        await expect.soft(page.getByTestId("item").filter({ hasText: name })).toHaveCount(1);
        await expectHeading(page);
      });
    } finally {
      await deleteItemsNamed(request, name);
    }
  });

  test("open my items page, add an item and see it listed under the Your items heading", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const name = `Heading journey item ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const item = page.getByTestId("item-list").getByTestId("item");
    try {
      await test.step("1. open / with an empty store", async () => {
        await page.goto(`${uiUrl}/`);
        await expect.soft(page.getByTestId("page-title")).toHaveText(HEADING);
        await expect.soft(page.getByTestId("item-count")).toHaveText("Total items: 0");
        await expect.soft(page.getByTestId("empty-state")).toBeVisible();
        await expect.soft(page.getByTestId("empty-state")).toHaveText("No items yet.");
        await expect.soft(item).toHaveCount(0);
      });
      await test.step("2. add an item through the form", async () => {
        await addItem(page, name);
        await expect.soft(item).toHaveCount(1);
        await expect.soft(item).toHaveText([name]);
        await expect.soft(page.getByTestId("item-count")).toHaveText("Total items: 1");
        await expect.soft(page.getByTestId("empty-state")).toBeHidden();
        await expect.soft(page.getByTestId("page-title")).toHaveText(HEADING);
      });
      await test.step("3. reload the page", async () => {
        await page.goto(`${uiUrl}/`);
        await expect.soft(page.getByTestId("page-title")).toHaveText(HEADING);
        await expect.soft(page.getByRole("heading", { level: 1 })).toHaveCount(1);
        await expect.soft(item).toHaveCount(1);
        await expect.soft(item).toHaveText([name]);
        await expect.soft(page.getByTestId("item-count")).toHaveText("Total items: 1");
        await expect.soft(page.getByTestId("empty-state")).toBeHidden();
      });
    } finally {
      await deleteItemsNamed(request, name);
    }
  });
});
