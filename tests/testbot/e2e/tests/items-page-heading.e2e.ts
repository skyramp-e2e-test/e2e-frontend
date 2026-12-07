import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { ItemsPage } from "../pages/items-page";

test("the Items page shows one h1 heading reading exactly Your items", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const items = new ItemsPage(page);

  await items.open();

  await expect(items.title).toHaveCount(1);
  await expect(items.title).toHaveText("Your items");
  expect(await items.title.evaluate((el) => el.tagName)).toBe("H1");
  // The only h1 on the page is that heading, and the old "Items" title is gone.
  await expect(items.headings).toHaveCount(1);
  await expect(items.headings).toHaveText("Your items");
  await expect(page.getByRole("heading", { name: "Items", exact: true })).toHaveCount(0);
});
