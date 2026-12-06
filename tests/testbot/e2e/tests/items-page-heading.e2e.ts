import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { ItemsPage, deleteItemsNamed, uiBaseUrl } from "../pages/items-page";

test.describe("items page heading", () => {
  const added: string[] = [];

  test.afterEach(async () => {
    for (const name of added.splice(0)) await deleteItemsNamed(name);
  });

  test('main heading reads "Your items" on load, after adding an item and after a reload', async ({ page }) => {
    page = newSkyrampPlaywrightPage(page);
    const items = new ItemsPage(page);
    const name = `Heading item ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    await test.step("open the items page", async () => {
      await items.open();
      await expect.soft(items.levelOneHeadings).toHaveCount(1);
      await expect.soft(items.heading).toHaveText("Your items", { useInnerText: true });
      await expect.soft(items.levelOneHeadings).toHaveText("Your items", { useInnerText: true });
      await expect.soft(page.getByRole("heading", { level: 1, name: "Items", exact: true })).toHaveCount(0);
    });

    await test.step("add an item through the form", async () => {
      added.push(name);
      expect(await items.addItem(name)).toEqual({ name });
      await expect(items.status).toHaveText(`Added "${name}"`);
      await expect(items.itemNamed(name)).toHaveCount(1);
      await expect.soft(items.levelOneHeadings).toHaveCount(1);
      await expect.soft(items.heading).toHaveText("Your items", { useInnerText: true });
    });

    await test.step("reload the page", async () => {
      await page.goto(`${uiBaseUrl}/`);
      await expect(items.itemNamed(name)).toHaveCount(1);
      await expect.soft(items.levelOneHeadings).toHaveCount(1);
      await expect.soft(items.heading).toHaveText("Your items", { useInnerText: true });
    });
  });
});
