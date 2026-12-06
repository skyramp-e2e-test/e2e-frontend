import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { ItemsPage, deleteItemsNamed, uiBaseUrl } from "../pages/items-page";

test('add an item and see it under the "Your items" heading, also after a reload', async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const items = new ItemsPage(page);
  const name = `Journey item ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  try {
    await test.step("1. open the items page", async () => {
      await items.open();
      await expect.soft(items.heading).toHaveText("Your items", { useInnerText: true });
      await expect.soft(items.levelOneHeadings).toHaveText("Your items", { useInnerText: true });
      await expect.soft(items.itemNamed(name)).toHaveCount(0);
    });

    await test.step("2. add an item through the form", async () => {
      expect.soft(await items.addItem(name)).toEqual({ name });
      await expect.soft(items.status).toHaveText(`Added "${name}"`);
      await expect.soft(items.itemNamed(name)).toHaveCount(1);
      await expect.soft(items.heading).toHaveText("Your items", { useInnerText: true });
    });

    await test.step("3. reload the page", async () => {
      await page.goto(`${uiBaseUrl}/`);
      await expect.soft(items.heading).toHaveText("Your items", { useInnerText: true });
      await expect.soft(items.levelOneHeadings).toHaveCount(1);
      await expect.soft(page.getByRole("heading", { level: 1, name: "Items", exact: true })).toHaveCount(0);
      await expect.soft(items.itemNamed(name)).toHaveCount(1);
      await expect.soft(items.status).toHaveText("");
      // Other tests share this app, so "Total items" is checked against the list shown, not a remembered N + 1.
      await expect
        .soft.poll(async () => `${await items.countValue.innerText()} of ${await items.items.count()}`)
        .toMatch(/^(\d+) of \1$/);
    });
  } finally {
    await deleteItemsNamed(name);
  }
});
