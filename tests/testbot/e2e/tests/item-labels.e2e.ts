// Adding an item through the form against the real frontend and API: a name typed with
// surrounding spaces is saved and listed without them.
import { test, expect, type APIRequestContext, type Page } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";

const baseUrl =
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ||
  process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND ||
  "http://localhost:8080";
const apiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000";

// Every item these tests add starts with this, so a cleanup can find them.
const NAME_PREFIX = "mango-testbot-";

type StoredItem = { id: string; name: string };

async function storedItemsNamed(request: APIRequestContext, name: string): Promise<StoredItem[]> {
  const res = await request.get(`${apiUrl}/api/items`);
  expect(res.status()).toBe(200);
  const items = (await res.json()) as StoredItem[];
  return items.filter((item) => typeof item.name === "string" && item.name.trim() === name);
}

// Raw textContent of every listed item whose label, once trimmed, is `name`.
async function labelsMatching(page: Page, name: string): Promise<string[]> {
  const all = await page
    .getByTestId("item-list")
    .getByTestId("item")
    .evaluateAll((els) => els.map((el) => el.textContent ?? ""));
  return all.filter((label) => label.trim() === name);
}

let created: string[] = [];

test.afterEach(async ({ request }) => {
  for (const name of created) {
    for (const item of await storedItemsNamed(request, name)) {
      await request.delete(`${apiUrl}/api/items/${item.id}`);
    }
  }
  created = [];
});

function uniqueName(): string {
  const name = `${NAME_PREFIX}${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  created.push(name);
  return name;
}

test("an item added with surrounding spaces is listed with a trimmed label", async ({ page, request }) => {
  page = newSkyrampPlaywrightPage(page);
  const name = uniqueName();

  await page.goto(`${baseUrl}/`);
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", /^\d+$/);

  await page.getByTestId("item-name-input").fill(`   ${name}   `);
  const postRequest = page.waitForRequest((req) => req.method() === "POST" && req.url().endsWith("/api/items"));
  await page.getByTestId("add-item-submit").click();
  expect((await postRequest).postDataJSON()).toStrictEqual({ name });

  await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
  await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
  await expect.poll(() => labelsMatching(page, name)).toStrictEqual([name]);

  const stored = await storedItemsNamed(request, name);
  expect(stored.map((item) => item.name)).toStrictEqual([name]);
});

test("user adds an item with stray spaces and sees it listed cleanly", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const name = uniqueName();
  let countBefore = NaN;

  await test.step("1. opens the items page and waits for the list to load", async () => {
    await page.goto(`${baseUrl}/`);
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", /^\d+$/);
    await expect(page.getByTestId("status")).toHaveText("");
    await expect(page.getByTestId("item-count")).toHaveAttribute("data-count", /^\d+$/);
    countBefore = Number(await page.getByTestId("item-count").getAttribute("data-count"));
  });

  await test.step("2. types the name with surrounding spaces and clicks Add", async () => {
    await page.getByTestId("item-name-input").fill(`   ${name}   `);
    await page.getByTestId("add-item-submit").click();
    await expect.soft(page.getByTestId("status")).toHaveText(`Added "${name}"`);
    await expect.soft(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
  });

  await test.step("3. looks at the refreshed list", async () => {
    await expect.poll(() => labelsMatching(page, name)).toStrictEqual([name]);
    await expect(page.getByTestId("item-count")).toHaveAttribute("data-count", String(countBefore + 1));
  });

  await test.step("the new item is still listed cleanly after a reload", async () => {
    await page.reload();
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", /^\d+$/);
    await expect.poll(() => labelsMatching(page, name)).toStrictEqual([name]);
    await expect(page.getByTestId("item-count-value")).toHaveText(String(countBefore + 1));
  });
});
