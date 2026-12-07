// Journey: open the items page, add an item, and see it kept after a reload, under the "Your items" heading.
import { test, checkRequestPayload, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { ItemsPage, apiItemCount, deleteItem } from "../items-page";

test.use({ viewport: { width: 1280, height: 900 } });

test("user opens the items page, adds an item and still sees it after a reload", async ({ page, request }) => {
  page = newSkyrampPlaywrightPage(page);
  const itemsPage = new ItemsPage(page);
  const name = `Journey item ${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  let createdId: string | number | undefined;
  let n = 0;

  try {
    await test.step("1. open the items page", async () => {
      await itemsPage.open();
      n = await apiItemCount(request);
      await expect.soft(itemsPage.heading).toHaveText("Your items");
      await expect.soft(itemsPage.levelOneHeadings).toHaveCount(1);
      await expect.soft(itemsPage.itemCount).toHaveText(`Total items: ${n}`);
      await expect.soft(itemsPage.items).toHaveCount(n);
      if (n === 0) await expect.soft(itemsPage.emptyState).toBeVisible();
      else await expect.soft(itemsPage.emptyState).toBeHidden();
    });

    await test.step("2. add an item", async () => {
      const { requestBody, id } = await itemsPage.addItem(name);
      createdId = id;
      checkRequestPayload(requestBody, { name });
      await expect.soft(itemsPage.status).toHaveText(`Added "${name}"`);
      await expect.soft(itemsPage.nameInput).toHaveValue("");
    });

    await test.step("3. look at the page after the add", async () => {
      await expect.soft(itemsPage.heading).toHaveText("Your items");
      await expect.soft(itemsPage.itemCount).toHaveText(`Total items: ${n + 1}`);
      await expect.soft(itemsPage.items).toHaveCount(n + 1);
      await expect.soft(itemsPage.itemNamed(name)).toHaveText(name);
      await expect.soft(itemsPage.itemNamed(name)).toHaveAttribute("data-index", String(n));
      await expect.soft(itemsPage.emptyState).toBeHidden();
    });

    await test.step("4. reload the page", async () => {
      await itemsPage.open();
      await expect.soft(itemsPage.heading).toHaveText("Your items");
      await expect.soft(itemsPage.levelOneHeadings).toHaveCount(1);
      await expect.soft(itemsPage.itemCount).toHaveText(`Total items: ${n + 1}`);
      await expect.soft(itemsPage.items).toHaveCount(n + 1);
      await expect.soft(itemsPage.itemNamed(name)).toHaveText(name);
      await expect.soft(itemsPage.itemNamed(name)).toHaveAttribute("data-index", String(n));
      await expect.soft(itemsPage.emptyState).toBeHidden();
    });
  } finally {
    if (createdId !== undefined) await deleteItem(request, createdId);
  }
});
