// Item labels in the list are shown without leading or trailing whitespace (the list the page loads is stubbed).
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { frontendUrl, itemList, itemRows, rowTexts, stubItemList } from "../support/items";

async function openWithItems(page, items: unknown[]) {
  await stubItemList(page, items);
  await page.goto(`${frontendUrl}/`);
  await expect(itemList(page)).toHaveAttribute("data-count", String(items.length));
}

test.describe("item list labels", () => {
  test.beforeEach(async ({ page }) => {
    page.setDefaultTimeout(15000);
  });

  test("string labels lose leading and trailing spaces, tabs and newlines", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, ["  Apple  ", "\tBanana\n"]);
    await expect.poll(() => rowTexts(page)).toEqual(["Apple", "Banana"]);
    await expect(itemList(page)).toHaveAttribute("data-count", "2");
  });

  test("whitespace inside a string label is kept", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, ["  Green  apple  "]);
    await expect.poll(() => rowTexts(page)).toEqual(["Green  apple"]);
  });

  test("a number is shown as its string form and a whitespace-only label keeps an empty row", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, [42, "   "]);
    await expect(itemRows(page)).toHaveCount(2);
    await expect(itemList(page)).toHaveAttribute("data-count", "2");
    await expect.poll(() => rowTexts(page)).toEqual(["42", ""]);
    await expect(page.getByTestId("empty-state")).toBeHidden();
  });

  test("an object label taken from its name is trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, [{ id: "p1", name: "  Pear  " }]);
    await expect(itemRows(page)).toHaveAttribute("data-item-id", "p1");
    await expect.poll(() => rowTexts(page)).toEqual(["Pear"]);
  });

  test("an object label taken from its title is trimmed", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, [{ id: "t1", title: "  Plum " }]);
    await expect.poll(() => rowTexts(page)).toEqual(["Plum"]);
  });

  test("object labels from name and from title are both trimmed in one list", async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    await openWithItems(page, [
      { id: "p1", name: "  Pear  " },
      { id: "t1", title: "\tPlum " },
    ]);
    await expect.poll(() => rowTexts(page)).toEqual(["Pear", "Plum"]);
  });
});
