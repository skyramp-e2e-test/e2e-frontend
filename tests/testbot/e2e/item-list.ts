import { expect, type APIRequestContext, type Page, type Route } from "@playwright/test";

/** The frontend's pages. */
export const frontendUrl = (
  process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND ||
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ||
  "http://localhost:8080"
).replace(/\/+$/, "");

/** The items API the frontend proxies to (the frontend itself proxies no DELETE). */
export const apiUrl = (
  process.env.API_BASE_URL ||
  process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API ||
  "http://localhost:3000"
).replace(/\/+$/, "");

/**
 * Scripts GET /api/items and GET /api/items/count. The body can be swapped with set(), so a later reload
 * (for example the one after an add) answers with it.
 */
export async function stubItemList(page: Page, items: unknown[]) {
  let current = items;
  const json = (route: Route, body: unknown) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  await page.route("**/api/items/count", (route) => json(route, { count: current.length }));
  await page.route("**/api/items", (route) =>
    route.request().method() === "GET" ? json(route, current) : route.fallback(),
  );
  return { set: (next: unknown[]) => { current = next; } };
}

/** The textContent (not innerText, which collapses whitespace) of each listed item, in order. */
export async function itemTexts(page: Page): Promise<(string | null)[]> {
  return page.getByTestId("item").evaluateAll((els) => els.map((el) => el.textContent));
}

/** Waits until the list has rendered exactly `count` items. */
export async function expectListed(page: Page, count: number) {
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", String(count));
}

/** A name no other run uses. */
export const uniqueLabel = () =>
  `Label check ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** Deletes, through the API, every item whose name is one of `names`. */
export async function deleteItemsNamed(request: APIRequestContext, names: string[]) {
  if (names.length === 0) return;
  const res = await request.get(`${apiUrl}/api/items`);
  const items: { id: string; name?: string }[] = await res.json();
  for (const item of items.filter((i) => i.name !== undefined && names.includes(i.name))) {
    await request.delete(`${apiUrl}/api/items/${encodeURIComponent(item.id)}`);
  }
}
