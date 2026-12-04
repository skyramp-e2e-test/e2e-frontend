// Shared by the item-list browser tests: the app's addresses, unique names, exact row text and API cleanup.
import type { APIRequestContext, Locator } from "@playwright/test";

export const API_URL = (process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000").replace(/\/+$/, "");
export const UI_URL = (process.env.SKYRAMP_TEST_SERVICE_URL_UI || "http://localhost:8080").replace(/\/+$/, "");

export const unique = () => `pw-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** The exact textContent of one element (toHaveText would normalise the whitespace away). */
export async function exactText(locator: Locator): Promise<string | null> {
  return locator.evaluate((el) => el.textContent);
}

/** Deletes, through the API, every item with exactly this name. */
export async function deleteItemsNamed(request: APIRequestContext, name: string) {
  const res = await request.get(`${API_URL}/api/items`);
  const items: Array<{ id: string; name: string }> = await res.json();
  for (const item of items.filter((i) => i.name === name)) {
    await request.delete(`${API_URL}/api/items/${item.id}`);
  }
}
