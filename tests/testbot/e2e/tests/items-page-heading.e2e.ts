// Items page heading: the page's h1 reads "Your items", on load, after adding an item and after a reload.
// Drafted from Skyramp walks of each case, then fitted and strengthened by hand.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { APIRequestContext, Page } from "@playwright/test";

function requireUrl(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set: it must give the address these tests run against`);
  return value.replace(/\/+$/, "");
}

const uiUrl = requireUrl("SKYRAMP_TEST_SERVICE_URL_UI");
const apiUrl = requireUrl("SKYRAMP_TEST_SERVICE_URL_API");

// Every item these tests create starts with this prefix, so a cleanup can find what a stopped run left behind.
const NAME_PREFIX = "testbot-heading-";
const uniqueName = (label: string) =>
  `${NAME_PREFIX}${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

async function deleteItemsNamed(request: APIRequestContext, name: string) {
  const res = await request.get(`${apiUrl}/api/items`, { params: { q: name } });
  if (!res.ok()) return;
  const items: Array<{ id: string; name: string }> = await res.json();
  for (const item of items.filter((i) => i.name === name)) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}

function itemsPage(page: Page) {
  return {
    title: page.getByRole("heading", { level: 1 }),
    titleById: page.getByTestId("page-title"),
    countLine: page.getByTestId("item-count"),
    countValue: page.getByTestId("item-count-value"),
    rows: page.getByTestId("item"),
    nameInput: page.getByPlaceholder("Item name"),
    addButton: page.getByRole("button", { name: "Add" }),
    status: page.getByTestId("status"),
    row: (name: string) => page.getByTestId("item").filter({ hasText: name }),
  };
}

// The page has loaded when the count shows a number and the list has rendered (or is shown empty).
async function waitForLoaded(page: Page) {
  const p = itemsPage(page);
  await expect(p.countValue).toHaveText(/^\d+$/);
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", /^\d+$/);
}

async function addItem(page: Page, name: string) {
  const p = itemsPage(page);
  await p.nameInput.fill(name);
  const posted = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
  await p.addButton.click();
  // The request the Add button sends carries the name typed.
  expect((await posted).postDataJSON()).toEqual({ name });
  await expect(p.status).toHaveText(`Added "${name}"`);
}

test.describe("Items page heading", () => {
  test.use({ baseURL: uiUrl });

  test("shows the heading Your items on opening the page", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const p = itemsPage(page);
    await page.goto("/");
    await expect(p.title).toHaveText("Your items");
    await expect(p.titleById).toHaveText("Your items");
    // The h1 found by role is the page-title element.
    await expect(p.title).toHaveAttribute("data-testid", "page-title");
    await expect(page.getByRole("heading", { level: 1, name: "Items", exact: true })).toHaveCount(0);
  });

  test("keeps the heading Your items after adding an item and after a reload", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const p = itemsPage(page);
    const name = uniqueName("case");
    try {
      await page.goto("/");
      await waitForLoaded(page);
      await addItem(page, name);
      await expect(p.row(name)).toHaveCount(1);
      await expect(p.titleById).toHaveText("Your items");
      await expect(p.title).toHaveText("Your items");

      await page.reload();
      await waitForLoaded(page);
      await expect(p.row(name)).toHaveCount(1);
      await expect(p.titleById).toHaveText("Your items");
      await expect(p.title).toHaveText("Your items");
    } finally {
      await deleteItemsNamed(request, name);
    }
  });

  test("opens the items page under its new heading and adds an item", async ({ page, request }) => {
    page = newSkyrampPlaywrightPage(page);
    const p = itemsPage(page);
    const name = uniqueName("journey");
    let before = 0;
    try {
      await test.step("1. opens the items page", async () => {
        await page.goto("/");
        await waitForLoaded(page);
        await expect.soft(p.titleById).toHaveText("Your items");
        before = Number(await p.countValue.textContent());
        await expect.soft(p.countLine).toHaveText(`Total items: ${before}`);
        await expect.soft(p.rows).toHaveCount(before);
      });

      await test.step("2. adds an item through the form", async () => {
        await addItem(page, name);
        // The added row sits last: its index is the old count, of before + 1 rows.
        await expect.soft(p.row(name)).toHaveAttribute("data-index", String(before));
        await expect.soft(p.countValue).toHaveText(String(before + 1));
        await expect.soft(p.rows).toHaveCount(before + 1);
        await expect.soft(p.titleById).toHaveText("Your items");
      });

      await test.step("3. reloads the page", async () => {
        await page.goto("/");
        await waitForLoaded(page);
        await expect.soft(p.titleById).toHaveText("Your items");
        await expect.soft(p.row(name)).toHaveCount(1);
        // The added row sits last: its index is the old count, of before + 1 rows.
        await expect.soft(p.row(name)).toHaveAttribute("data-index", String(before));
        await expect.soft(p.countLine).toHaveText(`Total items: ${before + 1}`);
        await expect.soft(p.rows).toHaveCount(before + 1);
      });
    } finally {
      await deleteItemsNamed(request, name);
    }
  });
});
