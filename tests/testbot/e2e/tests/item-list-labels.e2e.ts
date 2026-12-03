// Item labels shown in the list are trimmed of leading and trailing whitespace.
// GET /api/items is answered in the browser so each case controls the labels it shows;
// /api/items/count stays real.
import { test, expect, type Page } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";

const baseUrl =
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ||
  process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND ||
  "http://localhost:8080";

async function openWithItems(rawPage: Page, items: unknown[]): Promise<Page> {
  await rawPage.route(
    (url) => url.pathname === "/api/items",
    (route) =>
      route.request().method() === "GET"
        ? route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(items) })
        : route.continue(),
  );
  const page = newSkyrampPlaywrightPage(rawPage);
  await page.goto(`${baseUrl}/`);
  await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", String(items.length));
  return page;
}

// Raw textContent: toHaveText would normalise whitespace and pass on untrimmed labels.
const rawLabels = (page: Page) => page.getByTestId("item").allTextContents();
const rawLabelOf = (page: Page, id: string) =>
  page.locator(`[data-testid="item"][data-item-id="${id}"]`).evaluate((el) => el.textContent);

test.describe("item list labels", () => {
  test("string items with surrounding whitespace are shown trimmed", async ({ page }) => {
    page = await openWithItems(page, ["  apple  ", "\tpear\n"]);
    expect(await rawLabels(page)).toEqual(["apple", "pear"]);
  });

  test("object items with a padded name are shown with the name trimmed", async ({ page }) => {
    page = await openWithItems(page, [
      { id: "1", name: "  Padded  " },
      { id: "2", name: "\tTab\n" },
    ]);
    expect(await rawLabelOf(page, "1")).toBe("Padded");
    expect(await rawLabelOf(page, "2")).toBe("Tab");
  });

  test("object items without a name are shown with the title trimmed", async ({ page }) => {
    page = await openWithItems(page, [{ id: "3", title: "  Titled  " }]);
    expect(await rawLabelOf(page, "3")).toBe("Titled");
  });

  test("padded name and title object items are both shown trimmed", async ({ page }) => {
    page = await openWithItems(page, [
      { id: "1", name: "  Padded  " },
      { id: "3", title: "  Titled  " },
    ]);
    expect(await rawLabelOf(page, "1")).toBe("Padded");
    expect(await rawLabelOf(page, "3")).toBe("Titled");
  });

  test("a whitespace-only string item is still listed with an empty label", async ({ page }) => {
    page = await openWithItems(page, ["   ", "x"]);
    await expect(page.getByTestId("item")).toHaveCount(2);
    expect(await rawLabels(page)).toEqual(["", "x"]);
    await expect(page.getByTestId("empty-state")).toBeHidden();
  });

  test("whitespace inside a label is kept", async ({ page }) => {
    page = await openWithItems(page, ["  a  b  "]);
    expect(await rawLabels(page)).toEqual(["a  b"]);
  });

  test("number and boolean items are shown as their string form", async ({ page }) => {
    page = await openWithItems(page, [42, true]);
    expect(await rawLabels(page)).toEqual(["42", "true"]);
    await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
  });
});
