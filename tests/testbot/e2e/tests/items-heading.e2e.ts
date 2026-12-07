// The items page is headed "Your items" (was "Items"), on load and after adding an item.
import { test, checkRequestPayload, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { ItemsPage, deleteItem } from "../items-page";

test.use({ viewport: { width: 1280, height: 900 } });

test("page heading reads Your items on load", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const itemsPage = new ItemsPage(page);

  await itemsPage.open();

  await expect(itemsPage.heading).toHaveText("Your items");
  await expect(itemsPage.levelOneHeadings).toHaveCount(1);
  await expect(itemsPage.levelOneHeadings).toHaveText("Your items");
});

test("page heading still reads Your items after adding an item", async ({ page, request }) => {
  page = newSkyrampPlaywrightPage(page);
  const itemsPage = new ItemsPage(page);
  const name = `Heading test item ${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  let createdId: string | number | undefined;

  try {
    await itemsPage.open();
    const { requestBody, id } = await itemsPage.addItem(name);
    createdId = id;
    checkRequestPayload(requestBody, { name });

    await expect(itemsPage.status).toHaveText(`Added "${name}"`);
    await expect(itemsPage.items.filter({ hasText: name })).toHaveCount(1);
    await expect(itemsPage.heading).toHaveText("Your items");
    await expect(itemsPage.levelOneHeadings).toHaveCount(1);
  } finally {
    if (createdId !== undefined) await deleteItem(request, createdId);
  }
});
