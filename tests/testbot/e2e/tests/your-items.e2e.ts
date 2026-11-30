// The items page is headed "Your items"; the count, add form and list work as before.
import { test, expect, type Page, type APIRequestContext } from "@playwright/test";
import { checkRequestPayload, newSkyrampPlaywrightPage } from "@skyramp/skyramp";

const baseUrl =
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ?? process.env.SKYRAMP_TEST_SERVICE_URL_FRONTEND ?? "http://localhost:8080";
const apiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_API ?? "http://localhost:3000";

const HEADING = "Your items";

type Item = { id: string; name: string };

/** Names of items these tests add, so their cleanup finds them. */
const created: string[] = [];

function uniqueName(): string {
  const name = `your-items-e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  created.push(name);
  return name;
}

async function deleteCreatedItems(request: APIRequestContext): Promise<void> {
  if (created.length === 0) return;
  const res = await request.get(`${apiUrl}/api/items`);
  const data = await res.json();
  const items: Item[] = Array.isArray(data) ? data : data.items;
  for (const item of items.filter((i) => created.includes(i.name))) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
  created.length = 0;
}

function itemsPage(page: Page) {
  return {
    heading: page.getByRole("heading", { level: 1 }),
    pageTitle: page.getByTestId("page-title"),
    oldHeading: page.getByRole("heading", { name: "Items", exact: true }),
    count: page.getByTestId("item-count"),
    countValue: page.getByTestId("item-count-value"),
    nameInput: page.getByPlaceholder("Item name"),
    addButton: page.getByRole("button", { name: "Add" }),
    status: page.getByRole("status"),
    emptyState: page.getByTestId("empty-state"),
    list: page.getByTestId("item-list"),
    rows: page.getByTestId("item-list").getByRole("listitem"),
    row: (name: string) => page.getByTestId("item-list").getByRole("listitem").filter({ hasText: name }),
  };
}

/** The shown count, once the page has loaded it as a number. */
async function shownCount(page: Page): Promise<number> {
  const p = itemsPage(page);
  await expect(p.countValue).toHaveText(/^\d+$/);
  return Number(await p.countValue.textContent());
}

/** The heading reads exactly "Your items", it is the only h1, and no heading reads just "Items". */
async function expectYourItemsHeading(page: Page): Promise<void> {
  const p = itemsPage(page);
  await expect.soft(p.heading).toHaveCount(1);
  await expect.soft(p.heading).toHaveText(HEADING);
  await expect.soft(p.pageTitle).toHaveText(HEADING);
  await expect.soft(p.oldHeading).toHaveCount(0);
}

/** "Total items: N" equals the number of rows in the list. */
async function expectCountMatchesList(page: Page, expected: number): Promise<void> {
  const p = itemsPage(page);
  await expect.soft(p.count).toHaveText(`Total items: ${expected}`);
  await expect.soft(p.rows).toHaveCount(expected);
}

/** Adds an item through the form and checks the POST body the page sends. */
async function addItem(page: Page, name: string): Promise<void> {
  const p = itemsPage(page);
  await p.nameInput.fill(name);
  const responsePromise = page.waitForResponse(
    (r) => r.url().endsWith("/api/items") && r.request().method() === "POST",
  );
  await p.addButton.click();
  const response = await responsePromise;
  checkRequestPayload(response.request().postDataJSON(), { name });
  expect(response.ok()).toBe(true);
}

test.describe("items page heading", () => {
  test.afterEach(async ({ request }) => {
    await deleteCreatedItems(request);
  });

  test("shows the heading Your items when the page opens", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await page.goto(`${baseUrl}/`);
    await expectYourItemsHeading(page);
  });

  test("keeps the heading Your items after adding an item and reloading", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const p = itemsPage(page);
    const name = uniqueName();
    await page.goto(`${baseUrl}/`);
    const before = await shownCount(page);

    await addItem(page, name);
    await expect.soft(p.status).toHaveText(`Added "${name}"`);
    await expectYourItemsHeading(page);
    await expect.soft(p.row(name)).toHaveText(name);
    await expect.soft(p.count).toHaveText(`Total items: ${before + 1}`);

    await page.reload();
    await expectYourItemsHeading(page);
    await expect.soft(p.row(name)).toHaveText(name);
    await expect.soft(p.count).toHaveText(`Total items: ${before + 1}`);
    await expect.soft(p.rows).toHaveCount(before + 1);
  });

  test("open my items page, add an item, and see it under the Your items heading", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const p = itemsPage(page);
    const name = uniqueName();
    let before = 0;
    let earlierNames: string[] = [];

    await test.step("1. open / and see the Your items heading and the count", async () => {
      await page.goto(`${baseUrl}/`);
      await expectYourItemsHeading(page);
      before = await shownCount(page);
      await expectCountMatchesList(page, before);
      earlierNames = await p.rows.allTextContents();
      if (before === 0) await expect.soft(p.emptyState).toHaveText("No items yet.");
    });

    await test.step("2. add an item through the form", async () => {
      await addItem(page, name);
      await expect.soft(p.status).toHaveText(`Added "${name}"`);
      await expect.soft(p.rows).toHaveText([...earlierNames, name]);
      await expect.soft(p.row(name)).toHaveCount(1);
      await expect.soft(p.emptyState).toBeHidden();
      await expectCountMatchesList(page, before + 1);
      await expectYourItemsHeading(page);
    });

    await test.step("3. reload and see the heading, the new item and the count unchanged", async () => {
      await page.reload();
      await expectYourItemsHeading(page);
      await expect.soft(p.rows).toHaveText([...earlierNames, name]);
      await expect.soft(p.row(name)).toHaveCount(1);
      await expect.soft(p.emptyState).toBeHidden();
      await expectCountMatchesList(page, before + 1);
    });
  });
});
