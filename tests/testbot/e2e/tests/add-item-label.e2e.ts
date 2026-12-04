// Adding an item through the form against the real API: the reloaded list shows it by its name.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import {
  deleteItemsNamed,
  frontendUrl,
  itemList,
  itemRows,
  rowTexts,
  savedItemsNamed,
  uniqueItemName,
} from "../support/items";

test.use({ viewport: { width: 1280, height: 900 } });

const name = uniqueItemName();

test.afterEach(async ({ request }) => {
  await deleteItemsNamed(request, name);
});

test("an added item is listed by exactly its name, with its id", async ({ page, request }) => {
  test.setTimeout(60000);
  page.setDefaultTimeout(15000);
  page = newSkyrampPlaywrightPage(page);

  await page.goto(`${frontendUrl}/`);
  await expect(itemList(page)).toHaveAttribute("data-count", /^\d+$/);
  await expect(page.getByTestId("status")).toHaveText("");

  await page.getByTestId("item-name-input").fill(`  ${name}  `);
  const posted = page.waitForRequest((req) => req.method() === "POST" && new URL(req.url()).pathname === "/api/items");
  await page.getByTestId("add-item-submit").click();
  expect((await posted).postDataJSON()).toEqual({ name });

  await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
  await expect.poll(async () => (await rowTexts(page)).filter((t) => t === name)).toEqual([name]);
  const row = itemRows(page).filter({ hasText: name });
  const saved = await savedItemsNamed(request, name);
  expect(saved).toHaveLength(1);
  await expect(row).toHaveAttribute("data-item-id", saved[0].id);
  const count = await itemList(page).getAttribute("data-count");
  await expect(page.getByTestId("item-count-value")).toHaveText(count ?? "");
});
