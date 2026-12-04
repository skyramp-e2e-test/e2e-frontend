// User journeys on the items page against the running app (no stubbed network):
// items are listed by their trimmed names, including one just added through the form.
import { test, expect } from "@skyramp/skyramp";
import type { Page } from "@playwright/test";
import { apiUrl, deleteItemsNamed, itemList, openItems } from "../items-page";

test.use({ viewport: { width: 1280, height: 900 } });

const isItemsPost = (r: { request(): { method(): string }; url(): string }) =>
  r.request().method() === "POST" && new URL(r.url()).pathname === "/api/items";

/** Adds `typed` through the form; returns the id the API gave it. */
async function addThroughForm(page: Page, raw: Page, typed: string, name: string) {
  await page.getByTestId("item-name-input").fill(typed);
  const post = raw.waitForResponse(isItemsPost);
  await page.getByTestId("add-item-submit").click();
  const response = await post;
  expect.soft(response.request().postDataJSON()).toEqual({ name });
  const created: { id: string } = await response.json();
  return created.id;
}

test.describe("item labels journeys", () => {
  const made: string[] = [];
  test.afterEach(async ({ request }) => {
    await deleteItemsNamed(request, made.splice(0));
  });

  test("open the item list and add an item, seeing clean labels", async ({ page: raw, request }) => {
    // An item sent to the API with padding; the page must show it with none.
    const alpha = `Alpha ${Date.now()}`;
    const gamma = `Gamma ${Date.now()}`;
    made.push(alpha, gamma);
    const seeded = await request.post(`${apiUrl}/api/items`, { data: { name: `  ${alpha}  ` } });
    expect(seeded.status()).toBe(201);
    const alphaId: string = (await seeded.json()).id;

    const page = await openItems(raw);
    const alphaRow = itemList(page).locator(`[data-item-id="${alphaId}"]`);
    await test.step("1. open the items page and see trimmed labels", async () => {
      await expect.soft(alphaRow).toHaveJSProperty("textContent", alpha);
    });

    await test.step("2. add an item and see it listed trimmed", async () => {
      const gammaId = await addThroughForm(page, raw, `  ${gamma}  `, gamma);
      await expect.soft(page.getByTestId("status")).toHaveText(`Added "${gamma}"`);
      const gammaRow = itemList(page).locator(`[data-item-id="${gammaId}"]`);
      await expect.soft(gammaRow).toHaveJSProperty("textContent", gamma);
      await expect(alphaRow).toHaveJSProperty("textContent", alpha);
    });
  });

  test("add an item against the real API and see it listed by name", async ({ page: raw }) => {
    const name = `Plan Check Item ${Date.now()}`;
    made.push(name);
    const page = await openItems(raw);
    const count = page.getByTestId("item-count");
    let before = 0;

    await test.step("1. open the items page and see the list and total load", async () => {
      await expect.soft(count).toHaveAttribute("data-state", "ok");
      await expect.soft(page.getByTestId("status")).toHaveText("");
      before = Number(await count.getAttribute("data-count"));
    });

    await test.step("2. add an item and see it listed by its trimmed name", async () => {
      const id = await addThroughForm(page, raw, `  ${name}  `, name);
      await expect.soft(page.getByTestId("status")).toHaveText(`Added "${name}"`);
      const row = itemList(page).locator(`[data-item-id="${id}"]`);
      await expect.soft(row).toHaveJSProperty("textContent", name);
      await expect(count).toHaveAttribute("data-count", String(before + 1));
    });
  });
});
