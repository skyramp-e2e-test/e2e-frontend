// Adding an item with stray spaces through the form, against the running app and API (no stubs).
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { APIRequestContext } from "@playwright/test";

const uiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_UI || process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND || "http://localhost:8080";
const apiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000";

const created: string[] = [];

/** Deletes, through the API, every item whose name this file sent. */
async function deleteCreated(request: APIRequestContext) {
  const res = await request.get(`${apiUrl}/api/items`);
  const items: { id: string; name?: string }[] = await res.json();
  for (const item of items.filter((i) => i.name && created.includes(i.name))) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}

test.afterEach(async ({ request }) => {
  await deleteCreated(request);
});

const uniqueName = () => `Padded item ${Date.now()}${Math.floor(Math.random() * 1000)}`;

test("add an item with stray spaces and see it listed by its clean name", async ({ page: rawPage }) => {
  const page = newSkyrampPlaywrightPage(rawPage);
  const name = uniqueName();
  created.push(name);
  const count = page.getByTestId("item-count");
  const status = page.getByTestId("status");
  let before = NaN;

  await test.step("1. open the items page", async () => {
    await page.goto(`${uiUrl}/`);
    await expect.soft(status).toHaveText("");
    await expect(count).toHaveAttribute("data-state", "ok");
    before = Number(await count.getAttribute("data-count"));
    expect.soft(Number.isInteger(before)).toBe(true);
  });

  await test.step("2. type a padded name and click Add", async () => {
    await page.getByTestId("item-name-input").fill(`  ${name}  `);
    const post = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
    await page.getByTestId("add-item-submit").click();
    expect.soft((await post).postDataJSON()).toEqual({ name });
    await expect.soft(status).toHaveText(`Added "${name}"`);
    await expect.soft(count).toHaveAttribute("data-count", String(before + 1));
  });

  await test.step("3. look at the list", async () => {
    const added = page.getByTestId("item").filter({ hasText: name });
    await expect(added).toHaveCount(1);
    expect.soft(await added.evaluate((el) => el.textContent)).toBe(name);
    await expect.soft(status).toHaveText(`Added "${name}"`);
    await expect.soft(count).toHaveAttribute("data-count", String(before + 1));
  });
});
