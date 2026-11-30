import { test, expect } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { ItemsPage } from "../pages/items-page";

test("items page heading reads exactly Your items and is the only h1", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const itemsPage = new ItemsPage(page);
  await itemsPage.open();

  await expect(itemsPage.heading).toHaveText("Your items", { useInnerText: true });
  await expect(page.getByRole("heading", { name: "Your items", exact: true, level: 1 })).toBeVisible();
  // The old heading text is gone.
  await expect(page.getByRole("heading", { name: "Items", exact: true })).toHaveCount(0);
  await expect(itemsPage.headings).toHaveCount(1);
});
