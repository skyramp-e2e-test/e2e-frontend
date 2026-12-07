import { checkRequestPayload, expect, test } from "@skyramp/skyramp";
import { ItemsPage, deleteItemsNamed, uniqueItemName } from "../pages/items-page";

test("open my items page and add an item", async ({ page, request }) => {
  const name = uniqueItemName("journey");
  const itemsPage = new ItemsPage(page);
  let before: string[] = [];
  let n = 0;
  try {
    await test.step("1. open the items page", async () => {
      await itemsPage.open();
      await expect.soft(itemsPage.heading).toHaveText(/^Your items$/);
      before = await itemsPage.items.allTextContents();
      n = before.length;
      await expect.soft(itemsPage.countLine).toHaveText(`Total items: ${n}`);
    });

    await test.step("2. add an item through the form", async () => {
      await itemsPage.nameInput.fill(name);
      const posted = itemsPage.page.waitForResponse(
        (res) => res.url().endsWith("/api/items") && res.request().method() === "POST",
      );
      await itemsPage.addButton.click();
      const response = await posted;
      checkRequestPayload(response.request().postDataJSON(), { name });
      await expect(itemsPage.status).toHaveText(`Added "${name}"`);
    });

    await test.step("3. look over the page after the add", async () => {
      await expect.soft(itemsPage.heading).toHaveText(/^Your items$/);
      await expect.soft(itemsPage.countLine).toHaveText(`Total items: ${n + 1}`);
      await expect.soft(itemsPage.items).toHaveText([...before, name]);
      await expect.soft(itemsPage.emptyState).toBeHidden();
      await expect.soft(itemsPage.nameInput).toHaveValue("");
    });

    await test.step("4. reload the page", async () => {
      await itemsPage.open();
      await expect.soft(itemsPage.heading).toHaveText(/^Your items$/);
      await expect.soft(itemsPage.items).toHaveText([...before, name]);
      await expect.soft(itemsPage.countLine).toHaveText(`Total items: ${n + 1}`);
      await expect.soft(itemsPage.emptyState).toBeHidden();
    });
  } finally {
    await deleteItemsNamed(request, name);
  }
});
