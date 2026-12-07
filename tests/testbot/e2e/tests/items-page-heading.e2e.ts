import { checkRequestPayload, expect, test } from "@skyramp/skyramp";
import { ItemsPage, deleteItemsNamed, uniqueItemName } from "../pages/items-page";

test.describe("Items page heading", () => {
  test("heading reads exactly Your items when the page loads", async ({ page }) => {
    const itemsPage = new ItemsPage(page);
    await itemsPage.open();

    const h1 = itemsPage.page.getByRole("heading", { level: 1 });
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText(/^Your items$/);
    await expect(itemsPage.heading).toHaveText(/^Your items$/);
    // The old heading is gone.
    await expect(itemsPage.page.getByRole("heading", { level: 1, name: "Items", exact: true })).toHaveCount(0);
  });

  test("heading still reads exactly Your items after adding an item", async ({ page, request }) => {
    const name = uniqueItemName("heading-after-add");
    try {
      const itemsPage = new ItemsPage(page);
      await itemsPage.open();
      await expect(itemsPage.heading).toHaveText(/^Your items$/);

      await itemsPage.nameInput.fill(name);
      const posted = itemsPage.page.waitForResponse(
        (res) => res.url().endsWith("/api/items") && res.request().method() === "POST",
      );
      await itemsPage.addButton.click();
      const response = await posted;
      checkRequestPayload(response.request().postDataJSON(), { name });
      expect(response.status()).toBe(201);

      await expect(itemsPage.status).toHaveText(`Added "${name}"`);
      await expect(itemsPage.item(name)).toHaveCount(1);
      await expect(itemsPage.page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(itemsPage.heading).toHaveText(/^Your items$/);
    } finally {
      await deleteItemsNamed(request, name);
    }
  });
});
