// How the item list shows each item's label, with GET /api/items stubbed so each body is exactly what the case needs.
// Labels are read with textContent and compared with toBe: toHaveText normalises whitespace and would hide untrimmed labels.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { Page } from "@playwright/test";

const uiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_UI || process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND || "http://localhost:8080";

/** Opens the items page with GET /api/items answering `body`, and waits for the list to render `count` items. */
async function openWithItems(rawPage: Page, body: unknown, count: number) {
  const page = newSkyrampPlaywrightPage(rawPage);
  await page.route("**/api/items", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  });
  await page.route("**/api/items/count", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ count }) }),
  );
  await page.goto(`${uiUrl}/`);
  const list = page.getByTestId("item-list");
  await expect(list).toHaveAttribute("data-count", String(count));
  return { page, list, items: list.getByTestId("item") };
}

/** The exact textContent of each listed item, in order. */
async function labels(items: ReturnType<Page["getByTestId"]>) {
  return items.evaluateAll((els) => els.map((el) => el.textContent));
}

test.describe("item list labels", () => {
  test("a string item with surrounding spaces is shown without them", async ({ page: rawPage }) => {
    const { list, items } = await openWithItems(rawPage, ["  Apple  "], 1);
    await expect(items).toHaveCount(1);
    expect(await items.evaluate((el) => el.textContent)).toBe("Apple");
    await expect(list).toHaveAttribute("data-count", "1");
  });

  test("tab, newline and non-breaking space around a string item are trimmed", async ({ page: rawPage }) => {
    const { items } = await openWithItems(rawPage, ["\tBanana\n", " Kiwi "], 2);
    await expect(items).toHaveCount(2);
    expect(await labels(items)).toEqual(["Banana", "Kiwi"]);
  });

  test("whitespace inside a string label is kept", async ({ page: rawPage }) => {
    const { items } = await openWithItems(rawPage, ["  Green  apple  "], 1);
    await expect(items).toHaveCount(1);
    expect(await items.evaluate((el) => el.textContent)).toBe("Green  apple");
  });

  test("a whitespace-only string item is still listed with an empty label", async ({ page: rawPage }) => {
    const { page, list, items } = await openWithItems(rawPage, ["   ", "Pear"], 2);
    await expect(items).toHaveCount(2);
    expect(await labels(items)).toEqual(["", "Pear"]);
    await expect(list).toHaveAttribute("data-count", "2");
    await expect(page.getByTestId("empty-state")).toBeHidden();
  });

  test("an object item's name label is shown trimmed", async ({ page: rawPage }) => {
    const { items } = await openWithItems(rawPage, [{ id: "1", name: "  Cherry  " }], 1);
    await expect(items).toHaveCount(1);
    await expect(items).toHaveAttribute("data-item-id", "1");
    expect(await items.evaluate((el) => el.textContent)).toBe("Cherry");
  });

  test("an object item's title label is shown trimmed", async ({ page: rawPage }) => {
    const { items } = await openWithItems(rawPage, { items: [{ id: "2", title: "  Date " }] }, 1);
    await expect(items).toHaveCount(1);
    expect(await items.evaluate((el) => el.textContent)).toBe("Date");
  });

  test("padded name and title labels of object items are both shown trimmed", async ({ page: rawPage }) => {
    const { items } = await openWithItems(
      rawPage,
      [
        { id: "1", name: "  Cherry  " },
        { id: "2", title: "\tDate " },
      ],
      2,
    );
    await expect(items).toHaveCount(2);
    expect(await labels(items)).toEqual(["Cherry", "Date"]);
  });
});
