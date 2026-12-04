// Shared by the item label browser tests: where the app is, opening the items page, and cleanup of items they add.
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { APIRequestContext, Page } from "@playwright/test";

export const baseUrl = (
  process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND ||
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ||
  "http://localhost:8080"
).replace(/\/+$/, "");
export const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000").replace(/\/+$/, "");

/** Opens the items page in a Skyramp-wrapped page. */
export async function openItems(raw: Page) {
  const page = newSkyrampPlaywrightPage(raw);
  page.setDefaultTimeout(15000);
  await page.goto(`${baseUrl}/`);
  return page;
}

export const itemList = (page: Page) => page.getByTestId("item-list");

/** Removes, through the API, every item whose name is in `names`. */
export async function deleteItemsNamed(request: APIRequestContext, names: string[]) {
  if (names.length === 0) return;
  const res = await request.get(`${apiUrl}/api/items`);
  const items: Array<{ id: string; name: string }> = await res.json();
  for (const item of items) {
    if (names.includes(item.name)) await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}
