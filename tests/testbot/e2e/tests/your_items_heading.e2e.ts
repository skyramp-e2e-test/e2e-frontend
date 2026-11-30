import { test, expect } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { ItemsPage, apiUrl } from "../pages/items-page";

const uiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_UI || "http://localhost:8080").replace(/\/+$/, "");

test("open the items page headed Your items and add an item", async ({ page, request }) => {
  const name = `Journey item ${Date.now()}`;
  page = newSkyrampPlaywrightPage(page);
  const itemsPage = new ItemsPage(page);

  try {
    const countRes = await request.get(`${uiUrl}/api/items/count`);
    expect(countRes.status()).toBe(200);
    const n: number = (await countRes.json()).count;
    expect(typeof n).toBe("number");

    await test.step("1. open the items page", async () => {
      await page.goto("/");
      await expect.soft(itemsPage.heading).toHaveText("Your items");
      await expect.soft(itemsPage.headings).toHaveCount(1);
      await expect.soft(itemsPage.countValue).toHaveText(String(n));
      await expect.soft(itemsPage.list).toHaveAttribute("data-count", String(n));
    });

    await test.step("2. type a new item name", async () => {
      await itemsPage.nameInput.fill(name);
      await expect.soft(itemsPage.nameInput).toHaveValue(name);
    });

    await test.step("3. add the item", async () => {
      const posted = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
      await itemsPage.addButton.click();
      const req = await posted;
      expect.soft(req.postDataJSON()).toEqual({ name });
      await expect.soft(itemsPage.status).toHaveText(`Added "${name}"`);
      const added = itemsPage.list.getByText(name, { exact: true });
      await expect.soft(added).toHaveCount(1);
      // The new item is the last row: its index is n in a list of n + 1.
      await expect.soft(added).toHaveAttribute("data-index", String(n));
      await expect.soft(itemsPage.countValue).toHaveText(String(n + 1));
      await expect.soft(itemsPage.heading).toHaveText("Your items");
      await expect.soft(itemsPage.nameInput).toHaveValue("");
    });

    await test.step("4. reload the page", async () => {
      await page.goto("/");
      await expect(itemsPage.heading).toHaveText("Your items");
      await expect(itemsPage.headings).toHaveCount(1);
      const added = itemsPage.list.getByText(name, { exact: true });
      await expect(added).toHaveCount(1);
      await expect(added).toHaveAttribute("data-index", String(n));
      await expect(itemsPage.list).toHaveAttribute("data-count", String(n + 1));
      await expect(itemsPage.countValue).toHaveText(String(n + 1));
      await expect(page.getByTestId("item-count")).toHaveText(`Total items: ${n + 1}`);
      await expect(itemsPage.emptyState).toBeHidden();
    });
  } finally {
    const res = await request.get(`${apiUrl}/api/items`);
    const items: { id: string; name: string }[] = await res.json();
    for (const item of items.filter((i) => i.name === name)) {
      await request.delete(`${apiUrl}/api/items/${item.id}`);
    }
  }
});
