// Item labels on the items page: each label is shown trimmed of leading and trailing whitespace,
// and items from the real e2e-api are listed by their name.
// Drafted with the Skyramp walk helper, then extended by hand.
import { test, expect } from "@skyramp/skyramp";
import type { Page, Route } from "@playwright/test";
import { deleteItemsNamed, itemList, openItems } from "../items-page";

const ITEMS = "**/api/items";
const COUNT = "**/api/items/count";

test.use({ viewport: { width: 1280, height: 900 } });

/** Answers GET /api/items with `body` and GET /api/items/count with its length. */
async function stubList(page: Page, body: unknown, count: number) {
  await page.route(ITEMS, (route) => route.fulfill({ status: 200, json: body }));
  await page.route(COUNT, (route) => route.fulfill({ status: 200, json: { count } }));
}

const itemLabels = (page: Page) => itemList(page).getByTestId("item");

/** The exact DOM text of every item, in order: allTextContents does not normalize whitespace. */
const labelsOf = (page: Page) => itemLabels(page).allTextContents();

test.describe("item labels from a scripted list", () => {
  test("string labels are shown without leading or trailing whitespace", async ({ page: raw }) => {
    await stubList(raw, ["  Alpha  ", "\tBeta\n"], 2);
    const page = await openItems(raw);

    await expect(itemList(page)).toHaveAttribute("data-count", "2");
    await expect.poll(() => labelsOf(page)).toEqual(["Alpha", "Beta"]);
  });

  test("an object item's name is shown trimmed", async ({ page: raw }) => {
    await stubList(raw, [{ id: "1", name: "  Widget  " }], 1);
    const page = await openItems(raw);

    await expect(itemList(page)).toHaveAttribute("data-count", "1");
    await expect(itemLabels(page)).toHaveAttribute("data-item-id", "1");
    await expect.poll(() => labelsOf(page)).toEqual(["Widget"]);
  });

  test("an object item labelled by its title is shown trimmed", async ({ page: raw }) => {
    await stubList(raw, { items: [{ id: "2", title: "  Gadget " }] }, 1);
    const page = await openItems(raw);

    await expect(itemList(page)).toHaveAttribute("data-count", "1");
    await expect(itemLabels(page)).toHaveAttribute("data-item-id", "2");
    await expect.poll(() => labelsOf(page)).toEqual(["Gadget"]);
  });

  test("object items labelled by name and by title are both shown trimmed", async ({ page: raw }) => {
    await stubList(raw, [{ id: "1", name: "  Widget  " }, { id: "2", title: "  Gadget " }], 2);
    const page = await openItems(raw);

    await expect(itemList(page)).toHaveAttribute("data-count", "2");
    await expect.poll(() => labelsOf(page)).toEqual(["Widget", "Gadget"]);
  });

  test("inner whitespace is kept and a number is shown as its string", async ({ page: raw }) => {
    await stubList(raw, ["  New   York  ", 42], 2);
    const page = await openItems(raw);

    await expect(itemList(page)).toHaveAttribute("data-count", "2");
    await expect.poll(() => labelsOf(page)).toEqual(["New   York", "42"]);
  });

  test("the list refreshed after an add shows trimmed labels without a reload", async ({ page: raw }) => {
    let added = false;
    await raw.route(ITEMS, async (route: Route) => {
      const request = route.request();
      if (request.method() === "POST") {
        added = true;
        return route.fulfill({ status: 201, json: { id: "g", name: "Gamma" } });
      }
      return route.fulfill({ status: 200, json: added ? ["  Alpha  ", "  Gamma  "] : ["  Alpha  "] });
    });
    await raw.route(COUNT, (route) => route.fulfill({ status: 200, json: { count: added ? 2 : 1 } }));
    const page = await openItems(raw);
    await expect(itemList(page)).toHaveAttribute("data-count", "1");
    const documents: string[] = [];
    raw.on("framenavigated", (frame) => {
      if (frame === raw.mainFrame()) documents.push(frame.url());
    });

    await page.getByTestId("item-name-input").fill("Gamma");
    const post = raw.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
    await page.getByTestId("add-item-submit").click();
    expect((await post).postDataJSON()).toEqual({ name: "Gamma" });

    await expect(page.getByTestId("status")).toHaveText('Added "Gamma"');
    await expect(itemList(page)).toHaveAttribute("data-count", "2");
    await expect.poll(() => labelsOf(page)).toEqual(["Alpha", "Gamma"]);
    expect(documents).toEqual([]);
  });
});

test.describe("item labels against the running e2e-api", () => {
  const made: string[] = [];
  test.afterEach(async ({ request }) => {
    await deleteItemsNamed(request, made.splice(0));
  });

  test("an item added through the form is listed by its trimmed name", async ({ page: raw }) => {
    const name = `Plan Check Item ${Date.now()}`;
    made.push(name);
    const page = await openItems(raw);
    const count = page.getByTestId("item-count");
    await expect(count).toHaveAttribute("data-state", "ok");
    const before = Number(await count.getAttribute("data-count"));

    await page.getByTestId("item-name-input").fill(`  ${name}  `);
    const post = raw.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/items");
    await page.getByTestId("add-item-submit").click();
    const response = await post;
    expect(response.request().postDataJSON()).toEqual({ name });
    expect(response.status()).toBe(201);
    const created: { id: string; name: string } = await response.json();

    await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
    const row = itemList(page).locator(`[data-item-id="${created.id}"]`);
    await expect(row).toHaveCount(1);
    await expect(row).toHaveJSProperty("textContent", name);
    await expect(count).toHaveAttribute("data-count", String(before + 1));
    await expect(page.getByTestId("item-count-value")).toHaveText(String(before + 1));
  });
});
