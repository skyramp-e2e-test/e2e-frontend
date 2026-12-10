import type { APIRequestContext, Page } from "@playwright/test";
import { test, checkRequestPayload, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { apiUrl, uiUrl } from "./service-urls";

// Every item these tests add starts with this prefix, so a cleanup can find what a stopped run left behind.
const ITEM_PREFIX = "Testbot heading item";
const uniqueName = (label: string) => `${ITEM_PREFIX} ${label} ${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

// The items API answers 204 for a deleted item and 404 for one already gone.
async function deleteItem(request: APIRequestContext, id: string | undefined) {
  if (!id) return;
  const response = await request.delete(`${apiUrl()}/api/items/${id}`);
  expect([204, 404]).toContain(response.status());
}

async function openItemsPage(page: Page) {
  await page.goto(`${uiUrl()}/`);
  // The page script has finished loading once the count is a number.
  await expect(page.getByTestId("item-count-value")).toHaveText(/^\d+$/);
}

async function expectHeadingReadsYourItems(page: Page, check = expect) {
  await check(page.getByTestId("page-title")).toHaveText("Your items");
  await check(page.getByRole("heading", { level: 1 })).toHaveText("Your items");
  await check(page.getByRole("heading", { name: "Items", exact: true })).toHaveCount(0);
}

/** Adds an item through the form, checks the POST body the page sent, and returns the id the API gave it. */
async function addItemThroughForm(page: Page, name: string): Promise<string> {
  await page.getByPlaceholder("Item name").fill(name);
  const responsePromise = page.waitForResponse(
    (response) => response.url().endsWith("/api/items") && response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Add" }).click();
  const response = await responsePromise;
  checkRequestPayload(response.request().postDataJSON(), { name });
  expect(response.status()).toBe(201);
  return (await response.json()).id;
}

test.describe("Items page heading", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("the page heading reads \"Your items\", not \"Items\"", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await page.goto(`${uiUrl()}/`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expectHeadingReadsYourItems(page);
  });

  test("the heading still reads \"Your items\" after adding an item and after a reload", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const name = uniqueName("added");
    let id: string | undefined;
    try {
      await openItemsPage(page);
      id = await addItemThroughForm(page, name);
      await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
      await expectHeadingReadsYourItems(page);

      await page.reload();
      await expect(page.getByTestId("item").filter({ hasText: name })).toHaveCount(1);
      await expectHeadingReadsYourItems(page);
    } finally {
      await deleteItem(request, id);
    }
  });

  test("open my items page, see it headed \"Your items\", and add an item", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const name = uniqueName("journey");
    let id: string | undefined;
    let before = 0;
    const newRow = page.getByTestId("item").filter({ hasText: name });
    try {
      await test.step("1. open the items page", async () => {
        await openItemsPage(page);
        await expect.soft(page.getByTestId("page-title")).toHaveText("Your items");
        await expectHeadingReadsYourItems(page, expect.soft);
        before = Number(await page.getByTestId("item-count-value").textContent());
        await expect.soft(page.getByTestId("item-count")).toHaveText(`Total items: ${before}`);
        await expect.soft(page.getByTestId("item")).toHaveCount(before);
        if (before === 0) await expect.soft(page.getByTestId("empty-state")).toHaveText("No items yet.");
        else await expect.soft(page.getByTestId("empty-state")).toBeHidden();
      });

      await test.step("2. add an item through the form", async () => {
        id = await addItemThroughForm(page, name);
        await expect.soft(page.getByTestId("status")).toHaveText(`Added "${name}"`);
        await expect.soft(newRow).toHaveText(name);
        // The new item is the last row: its index is the number of items there were before it.
        await expect.soft(newRow).toHaveAttribute("data-index", String(before));
        await expect.soft(page.getByTestId("item-count")).toHaveText(`Total items: ${before + 1}`);
        await expect.soft(page.getByPlaceholder("Item name")).toHaveValue("");
        await expectHeadingReadsYourItems(page, expect.soft);
      });

      await test.step("3. reload the page", async () => {
        await page.reload();
        await expect(page.getByTestId("item-count-value")).toHaveText(/^\d+$/);
        await expectHeadingReadsYourItems(page, expect.soft);
        await expect.soft(page.getByTestId("item-count")).toHaveText(`Total items: ${before + 1}`);
        await expect.soft(page.getByTestId("item")).toHaveCount(before + 1);
        await expect.soft(newRow).toHaveText(name);
        // The new item is the last row: its index is the number of items there were before it.
        await expect.soft(newRow).toHaveAttribute("data-index", String(before));
        await expect.soft(page.getByTestId("empty-state")).toBeHidden();
      });
    } finally {
      await deleteItem(request, id);
    }
  });
});
