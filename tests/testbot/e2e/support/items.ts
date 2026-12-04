// Shared helpers for the item list tests: stubbing the list the page loads, reading row labels
// exactly as shown, and removing items a test added through the real API.
import type { APIRequestContext, Page } from "@playwright/test";

export const frontendUrl = process.env.SKYRAMP_TEST_SERVICE_URL_UI || "http://localhost:8080";
export const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000").replace(/\/+$/, "");

/** Prefix every item these tests add starts with, so a leftover can be found and removed. */
export const ADDED_ITEM_PREFIX = "Label check tb-";

export function uniqueItemName(): string {
  return `${ADDED_ITEM_PREFIX}${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

/** Answers GET /api/items with `items` and GET /api/items/count with their number; other methods go to the app. */
export async function stubItemList(page: Page, items: unknown[]): Promise<void> {
  await page.route("**/api/items", async (route) => {
    if (route.request().method() !== "GET") return route.fallback();
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(items) });
  });
  await page.route("**/api/items/count", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ count: items.length }) }),
  );
}

export async function unstubItemList(page: Page): Promise<void> {
  await page.unroute("**/api/items");
  await page.unroute("**/api/items/count");
}

export const itemList = (page: Page) => page.getByTestId("item-list");
export const itemRows = (page: Page) => itemList(page).getByTestId("item");

/** Each row's textContent as it is, whitespace included (toHaveText would normalise it). */
export async function rowTexts(page: Page): Promise<string[]> {
  return itemRows(page).evaluateAll((rows) => rows.map((row) => row.textContent ?? ""));
}

/** The items the API holds named `name`. */
export async function savedItemsNamed(request: APIRequestContext, name: string): Promise<Array<{ id: string; name: string }>> {
  const res = await request.get(`${apiUrl}/api/items`);
  const items = (await res.json()) as Array<{ id: string; name: string }>;
  return items.filter((i) => i.name === name);
}

/** Deletes, through the API, every item named `name`. */
export async function deleteItemsNamed(request: APIRequestContext, name: string): Promise<void> {
  for (const item of await savedItemsNamed(request, name)) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}
