// Journey: a user sees item labels without stray spaces, then adds an item and sees it listed the same way.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import {
  deleteItemsNamed,
  frontendUrl,
  itemList,
  itemRows,
  rowTexts,
  stubItemList,
  uniqueItemName,
  unstubItemList,
} from "../support/items";

test.use({ viewport: { width: 1280, height: 900 } });

const name = uniqueItemName();

test.afterEach(async ({ request }) => {
  await deleteItemsNamed(request, name);
});

test("user sees trimmed item labels and adds an item that is listed by its name", async ({ page }) => {
  test.setTimeout(60000);
  page.setDefaultTimeout(15000);
  page = newSkyrampPlaywrightPage(page);

  await test.step("open the items page with labels padded by spaces", async () => {
    await stubItemList(page, ["  Apple  ", { id: "p1", name: "  Pear  " }]);
    await page.goto(`${frontendUrl}/`);
    await expect(itemList(page)).toHaveAttribute("data-count", "2");
    await expect(itemRows(page)).toHaveCount(2);
    await expect.soft.poll(() => rowTexts(page)).toEqual(["Apple", "Pear"]);
  });

  await test.step("add an item through the form", async () => {
    await unstubItemList(page);
    await page.getByTestId("item-name-input").fill(`  ${name}  `);
    const posted = page.waitForRequest((req) => req.method() === "POST" && new URL(req.url()).pathname === "/api/items");
    await page.getByTestId("add-item-submit").click();
    expect((await posted).postDataJSON()).toEqual({ name });
    await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
    await expect.poll(async () => (await rowTexts(page)).filter((t) => t === name)).toEqual([name]);
  });

  await test.step("after a reload the added item is still listed by exactly its name", async () => {
    await page.reload();
    await expect.poll(async () => (await rowTexts(page)).filter((t) => t === name)).toEqual([name]);
    await expect(itemRows(page).filter({ hasText: name })).toHaveAttribute("data-item-id", /\S/);
  });
});
