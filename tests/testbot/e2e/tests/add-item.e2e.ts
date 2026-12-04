// Adding an item through the form against the real app and API: the list shows the new item by its name.
import { test, expect, type Page, type APIRequestContext } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";

const pageTimeout = 15000;
const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000").replace(/\/+$/, "");

let created: string[] = [];

function uniqueName(): string {
  return `Widget-tb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function deleteItemsNamed(request: APIRequestContext, names: string[]): Promise<void> {
  if (names.length === 0) return;
  const res = await request.get(`${apiUrl}/api/items`);
  const body = await res.json();
  const items: Array<{ id: string; name?: string }> = Array.isArray(body) ? body : (body.items ?? []);
  for (const item of items) {
    if (item.name && names.includes(item.name)) await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}

test.afterEach(async ({ request }) => {
  await deleteItemsNamed(request, created);
  created = [];
});

async function openItemsPage(page: Page): Promise<{ page: Page; count: number }> {
  page.setDefaultTimeout(pageTimeout);
  const skyrampPage = newSkyrampPlaywrightPage(page);
  await skyrampPage.goto("/");
  await expect(skyrampPage.getByTestId("item-count")).toHaveAttribute("data-count", /^\d+$/);
  await expect(skyrampPage.getByTestId("status")).toHaveText("");
  const count = Number(await skyrampPage.getByTestId("item-count").getAttribute("data-count"));
  return { page: skyrampPage, count };
}

async function addThroughForm(page: Page, typed: string, name: string): Promise<void> {
  await page.getByTestId("item-name-input").fill(typed);
  const post = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
  created.push(name);
  await page.getByTestId("add-item-submit").click();
  expect((await post).postDataJSON()).toEqual({ name });
}

test("an item added through the form is listed by its name without a reload", async ({ page }) => {
  const name = uniqueName();
  const opened = await openItemsPage(page);
  page = opened.page;

  await addThroughForm(page, `  ${name}  `, name);

  await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
  const item = page.getByTestId("item-list").getByTestId("item").filter({ hasText: name });
  await expect(item).toHaveCount(1);
  await expect(item).toHaveJSProperty("textContent", name);
  await expect(page.getByTestId("item-count")).toHaveAttribute("data-count", String(opened.count + 1));
});

test("add an item and see it listed by its name", async ({ page }) => {
  const name = uniqueName();
  let before = 0;

  await test.step("1. open the items page", async () => {
    const opened = await openItemsPage(page);
    page = opened.page;
    before = opened.count;
    await expect.soft(page.getByTestId("item-count-value")).toHaveText(String(before));
  });

  await test.step("2. type the name with surrounding spaces and click Add", async () => {
    await addThroughForm(page, `  ${name}  `, name);
    await expect.soft(page.getByTestId("status")).toHaveText(`Added "${name}"`);
  });

  await test.step("3. look at the list", async () => {
    const item = page.getByTestId("item-list").getByTestId("item").filter({ hasText: name });
    await expect.soft(item).toHaveCount(1);
    await expect.soft(item).toHaveJSProperty("textContent", name);
    await expect.soft(page.getByTestId("item-count")).toHaveAttribute("data-count", String(before + 1));
    await expect.soft(page.getByTestId("item-count-value")).toHaveText(String(before + 1));
  });
});
