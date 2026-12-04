// How the item list labels what GET /api/items returns: string labels are trimmed,
// object labels (name, then title) are trimmed, and other values keep their string form.
// The list response is stubbed in the browser so each test controls the exact labels.
import { test, expect, type Page } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";

const baseUrl =
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ||
  process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND ||
  "http://localhost:8080";

// Answers GET /api/items with `body` and GET /api/items/count with its length, then opens the
// page and waits for the list to render. Returns each item's raw textContent, in list order.
async function openListWith(page: Page, body: unknown[]): Promise<string[]> {
  await page.route("**/api/items", (route) => {
    if (route.request().method() !== "GET") return route.continue();
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  });
  await page.route("**/api/items/count", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ count: body.length }) }),
  );
  await page.goto(`${baseUrl}/`);
  // The list sets data-count once it has rendered the response.
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", String(body.length));
  const items = page.getByTestId("item-list").getByTestId("item");
  await expect(items).toHaveCount(body.length);
  // textContent, not innerText or toHaveText: those collapse and strip whitespace themselves.
  return items.evaluateAll((els) => els.map((el) => el.textContent ?? ""));
}

test.describe("item list labels", () => {
  test("string items with surrounding spaces are shown without them", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const labels = await openListWith(page, ["  apple  ", "banana   "]);
    expect(labels).toStrictEqual(["apple", "banana"]);
  });

  test("tabs and newlines around a string label are removed, inner spaces kept", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const labels = await openListWith(page, ["\tkiwi\n", "  red  apple "]);
    expect(labels).toStrictEqual(["kiwi", "red  apple"]);
  });

  test("an object item's name is shown trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const labels = await openListWith(page, [{ id: "a1", name: "  pear  " }]);
    await expect(page.getByTestId("item-list").getByTestId("item")).toHaveAttribute("data-item-id", "a1");
    expect(labels).toStrictEqual(["pear"]);
  });

  test("an object item without a name shows its title trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const labels = await openListWith(page, [{ id: "b2", title: "  plum " }]);
    expect(labels).toStrictEqual(["plum"]);
  });

  test("object name and title labels with spaces, tabs and newlines are shown trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const labels = await openListWith(page, [
      { id: "a1", name: "  pear  " },
      { id: "b2", title: "\tplum\n" },
    ]);
    expect(labels).toStrictEqual(["pear", "plum"]);
  });

  test("a whitespace-only string item is listed with an empty label", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const labels = await openListWith(page, ["   ", "fig"]);
    await expect(page.getByTestId("empty-state")).toBeHidden();
    expect(labels).toStrictEqual(["", "fig"]);
  });

  test("number and boolean items are shown as their string form", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const labels = await openListWith(page, [42, false]);
    expect(labels).toStrictEqual(["42", "false"]);
  });
});
