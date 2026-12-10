// Items page: the heading reads "Your items", on load, after adding an item, and after a reload.
import { test, checkRequestPayload, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { APIRequestContext, Page } from "@playwright/test";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set: it must give the address of the service under test`);
  return value.replace(/\/+$/, "");
}

const baseUrl = requireEnv("SKYRAMP_TEST_SERVICE_URL_UI");
const apiUrl = requireEnv("SKYRAMP_TEST_SERVICE_URL_API");

const uniqueName = (label: string) => `${label} ${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

// Removes the items this test added, found by the name it sent.
async function deleteItemsNamed(request: APIRequestContext, name: string) {
  const res = await request.get(`${apiUrl}/api/items`);
  const items: Array<{ id: string; name: string }> = await res.json();
  for (const item of items.filter((i) => i.name === name)) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}

function itemsPage(page: Page) {
  return {
    heading: page.getByTestId("page-title"),
    countValue: page.getByTestId("item-count-value"),
    nameInput: page.getByPlaceholder("Item name"),
    addButton: page.getByRole("button", { name: "Add" }),
    status: page.getByTestId("status"),
    list: page.getByTestId("item-list"),
    items: page.getByTestId("item-list").getByTestId("item"),
    emptyState: page.getByTestId("empty-state"),
    itemNamed: (name: string) => page.getByTestId("item-list").getByText(name, { exact: true }),
  };
}

// Waits for the count to load, then reads it.
async function readCount(page: Page): Promise<number> {
  const { countValue } = itemsPage(page);
  await expect(countValue).toHaveText(/^\d+$/);
  return Number(await countValue.textContent());
}

// Adds an item through the form and checks the request the page sent.
async function addItem(page: Page, name: string) {
  const p = itemsPage(page);
  await p.nameInput.fill(name);
  const responsePromise = page.waitForResponse((r) => r.url().endsWith("/api/items") && r.request().method() === "POST");
  await p.addButton.click();
  const response = await responsePromise;
  checkRequestPayload(response.request().postDataJSON(), { name });
  expect(response.status()).toBe(201);
}

test.describe("Items page heading", () => {
  test("home page heading reads exactly Your items", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const p = itemsPage(page);

    await page.goto(`${baseUrl}/`);
    await expect(p.heading).toHaveText("Your items");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your items");
    await expect(page.getByRole("heading", { name: "Items", exact: true })).toHaveCount(0);
  });

  test("heading still reads Your items after adding an item", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const p = itemsPage(page);
    const name = uniqueName("Heading item");

    try {
      await page.goto(`${baseUrl}/`);
      await expect(p.heading).toHaveText("Your items");
      await addItem(page, name);
      await expect(p.status).toHaveText(`Added "${name}"`);
      await expect(p.itemNamed(name)).toHaveCount(1);
      await expect(p.heading).toHaveText("Your items");
      await expect(page.getByRole("heading", { name: "Items", exact: true })).toHaveCount(0);
    } finally {
      await deleteItemsNamed(request, name);
    }
  });

  test("open the items page, add an item and reload", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const p = itemsPage(page);
    const name = uniqueName("Journey item");
    let before = 0;

    try {
      await test.step("1. open the items page", async () => {
        await page.goto(`${baseUrl}/`);
        await expect.soft(p.heading).toHaveText("Your items");
        before = await readCount(page);
        await expect.soft(p.items).toHaveCount(before);
        await expect.soft(p.emptyState).toBeVisible({ visible: before === 0 });
      });

      await test.step("2. add an item", async () => {
        await addItem(page, name);
        await expect.soft(p.status).toHaveText(`Added "${name}"`);
        // The new item is the last entry: its list index equals the number of items before it.
        await expect.soft(p.itemNamed(name)).toHaveAttribute("data-index", String(before));
        await expect.soft(p.itemNamed(name)).toHaveCount(1);
        await expect.soft(p.countValue).toHaveText(String(before + 1));
        await expect.soft(p.items).toHaveCount(before + 1);
        await expect.soft(p.emptyState).toBeHidden();
        await expect.soft(p.nameInput).toHaveValue("");
        await expect.soft(p.heading).toHaveText("Your items");
      });

      await test.step("3. reload the page", async () => {
        await page.goto(`${baseUrl}/`);
        await expect.soft(p.heading).toHaveText("Your items");
        await expect.soft(p.itemNamed(name)).toHaveCount(1);
        await expect.soft(p.countValue).toHaveText(String(before + 1));
        await expect.soft(p.items).toHaveCount(before + 1);
        await expect.soft(p.emptyState).toBeHidden();
      });
    } finally {
      await deleteItemsNamed(request, name);
    }
  });
});
