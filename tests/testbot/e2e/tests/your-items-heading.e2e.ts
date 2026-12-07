import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { ItemsPage, deleteItemsNamed } from "../pages/items-page";

test("open the items page, add an item and see it listed under Your items", async ({ page, request }) => {
  page = newSkyrampPlaywrightPage(page);
  const items = new ItemsPage(page);
  const name = `Desk lamp your-items-heading ${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  let before = 0;

  try {
    await test.step("1. open the items page", async () => {
      await items.open();
      before = await items.loadedCount();
      await expect.soft(items.title).toHaveText("Your items");
      await expect.soft(items.headings).toHaveCount(1);
      await expect.soft(items.count).toHaveText(`Total items: ${before}`);
      if (before === 0) await expect.soft(items.emptyState).toHaveText("No items yet.");
    });

    await test.step("2. type a new item name", async () => {
      await items.nameInput.fill(name);
      await expect.soft(items.nameInput).toHaveValue(name);
    });

    await test.step("3. click Add", async () => {
      const posted = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
      await items.addButton.click();
      expect.soft((await posted).postDataJSON()).toEqual({ name });
      await expect.soft(items.status).toHaveText(`Added "${name}"`);
      await expect.soft(items.item(name)).toHaveCount(1);
      await expect.soft(items.item(name)).toHaveAttribute("data-index", await items.lastIndex());
      await expect.soft(items.count).toHaveText(`Total items: ${before + 1}`);
      await expect.soft(items.emptyState).toBeHidden();
      await expect.soft(items.title).toHaveText("Your items");
      await expect.soft(items.headings).toHaveCount(1);
      await expect.soft(items.nameInput).toHaveValue("");
    });

    await test.step("4. reload the page", async () => {
      await page.reload();
      await expect(items.title).toHaveText("Your items");
      await expect(items.headings).toHaveCount(1);
      await expect(items.item(name)).toHaveCount(1);
      await expect(items.item(name)).toHaveAttribute("data-index", await items.lastIndex());
      await expect(items.count).toHaveText(`Total items: ${before + 1}`);
      await expect(items.emptyState).toBeHidden();
    });
  } finally {
    await deleteItemsNamed(request, name);
  }
});
