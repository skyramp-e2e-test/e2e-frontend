// Shared by the item label e2e tests: app addresses, raw label text, and items the tests create.
import { getBaseUrl } from "@skyramp/skyramp";
import type { APIRequestContext, Locator } from "@playwright/test";

export const baseUrl = getBaseUrl("SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND", "http://localhost:8080");
export const apiUrl = getBaseUrl("SKYRAMP_TEST_SERVICE_URL_E2E_API", "http://localhost:3000");

/** Raw DOM textContent: innerText / toHaveText collapse leading and trailing whitespace. */
export const rawText = (locator: Locator) => locator.evaluate((el) => el.textContent);

export function uniqueSuffix() {
  return `tb-labels-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function deleteItemsNamed(request: APIRequestContext, suffix: string) {
  const res = await request.get(`${apiUrl}/api/items`);
  const data = await res.json();
  const items: Array<{ id: string; name?: string }> = Array.isArray(data) ? data : (data.items ?? []);
  for (const item of items) {
    if (String(item.name).includes(suffix)) await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}
