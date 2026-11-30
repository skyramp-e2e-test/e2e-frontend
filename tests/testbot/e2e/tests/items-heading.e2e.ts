// Items page heading: the page is headed "Your items" on load, after adding an item and after a reload.
// Drafted with the Skyramp walk helper, then strengthened.
import { test, checkRequestPayload, expect, getBaseUrl, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { APIRequestContext, Page } from "@playwright/test";

const pageTimeout = 15000;

// The pages, and the API the frontend proxies to (used only to remove what a test added).
const baseUrl = getBaseUrl("SKYRAMP_TEST_SERVICE_URL_UI", process.env.SKYRAMP_TEST_SERVICE_URL_FRONTEND || "http://localhost:8080");
const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_API || "http://localhost:3000").replace(/\/+$/, "");

// Every item these tests add starts with this prefix, so a cleanup can find them.
const NAME_PREFIX = "items-heading-e2e-";
const uniqueName = (label: string) => `${NAME_PREFIX}${label}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

test.use({ viewport: { width: 1280, height: 900 } });

async function deleteItemsNamed(request: APIRequestContext, name: string) {
  const res = await request.get(`${apiUrl}/api/items`);
  if (!res.ok()) return;
  const data = await res.json();
  const items: Array<{ id: number | string; name?: string }> = Array.isArray(data) ? data : (data.items ?? []);
  for (const item of items.filter((i) => i.name === name)) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}

async function openItemsPage(page: Page) {
  await page.goto(`${baseUrl}/`);
  // The page script clears the "Loading…" status once the list has loaded.
  await expect(page.getByRole("status")).not.toHaveText("Loading…");
  await expect(page.getByRole("status")).toHaveAttribute("data-state", "ok");
}

async function addItem(page: Page, name: string) {
  await page.getByTestId("item-name-input").fill(name);
  const responsePromise = page.waitForResponse(
    (res) => new URL(res.url()).pathname === "/api/items" && res.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Add" }).click();
  const response = await responsePromise;
  checkRequestPayload(response.request().postDataJSON(), { name });
  expect(response.status()).toBe(201);
}

test.describe("Items page heading", () => {
  const created: string[] = [];

  test.afterEach(async ({ request }) => {
    for (const name of created.splice(0)) await deleteItemsNamed(request, name);
  });

  test("the Items page is headed exactly Your items in its single h1", async ({ page }) => {
    page.setDefaultTimeout(pageTimeout);
    page = newSkyrampPlaywrightPage(page);

    await openItemsPage(page);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByTestId("page-title")).toHaveText("Your items", { useInnerText: true });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Your items");
  });

  test("the heading still reads Your items after adding an item and after a reload", async ({ page }) => {
    page.setDefaultTimeout(pageTimeout);
    page = newSkyrampPlaywrightPage(page);
    const name = uniqueName("add");

    await openItemsPage(page);
    created.push(name);
    await addItem(page, name);
    await expect(page.getByRole("status")).toHaveText(`Added "${name}"`);
    await expect(page.getByTestId("item-list").getByTestId("item").filter({ hasText: name })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByTestId("page-title")).toHaveText("Your items");

    await page.reload();
    await expect(page.getByRole("status")).toHaveAttribute("data-state", "ok");
    await expect(page.getByTestId("item-list").getByTestId("item").filter({ hasText: name })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByTestId("page-title")).toHaveText("Your items");
  });

  test("journey: open my items list and add an item", async ({ page }) => {
    test.setTimeout(60000);
    page.setDefaultTimeout(pageTimeout);
    page = newSkyrampPlaywrightPage(page);
    const name = `${NAME_PREFIX}journey-${Date.now()}`;
    const items = page.getByTestId("item-list").getByTestId("item");
    let before = 0;
    let earlier: string[] = [];

    await test.step("1. open the Items page", async () => {
      await openItemsPage(page);
      await expect.soft(page.getByTestId("page-title")).toHaveText("Your items");
      await expect(page.getByTestId("item-count-value")).toHaveText(/^\d+$/);
      before = Number(await page.getByTestId("item-count-value").textContent());
      await expect.soft(page.getByTestId("item-list")).toHaveAttribute("data-count", String(before));
      earlier = await items.allTextContents();
    });

    await test.step("2. add an item through the form", async () => {
      created.push(name);
      await addItem(page, name);
      await expect.soft(page.getByRole("status")).toHaveText(`Added "${name}"`);
      // Order is what is checked here: the new item is the list's last entry.
      await expect.soft(items).toHaveText([...earlier, name]);
      await expect.soft(page.getByTestId("item-count-value")).toHaveText(String(before + 1));
      await expect.soft(page.getByTestId("page-title")).toHaveText("Your items");
    });

    await test.step("3. reload the page", async () => {
      await page.reload();
      await expect(page.getByRole("status")).toHaveAttribute("data-state", "ok");
      await expect.soft(page.getByTestId("page-title")).toHaveText("Your items");
      await expect.soft(page.getByTestId("item-count")).toHaveText(`Total items: ${before + 1}`);
      await expect.soft(page.getByTestId("item-list")).toHaveAttribute("data-count", String(before + 1));
      await expect.soft(items).toHaveText([...earlier, name]);
    });
  });
});
