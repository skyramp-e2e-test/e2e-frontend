// Journey: add an item with extra spaces and see it listed with a clean label, against the real app (no stubs).
import { test, expect } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { API_URL, UI_URL, unique, exactText, deleteItemsNamed } from "../item-list";

test.setTimeout(30000);

test("user adds an item with extra spaces and sees it listed with a clean label", async ({ page, request }) => {
  page = newSkyrampPlaywrightPage(page);
  const name = `Trim Journey ${unique()}`;
  const count = page.getByTestId("item-count");
  const existing = `Label Seed ${unique()}`;
  let before = 0;
  try {
    const seeded = await request.post(`${API_URL}/api/items`, { data: { name: existing } });
    expect(seeded.status()).toBe(201);
    const existingId: string = (await seeded.json()).id;

    await test.step("1. open the items page and see existing items by name with a numeric total", async () => {
      await page.goto(`${UI_URL}/`);
      await expect.soft(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
      const row = page.locator(`[data-testid="item"][data-item-id="${existingId}"]`);
      await expect.soft(row).toHaveCount(1);
      expect.soft(await exactText(row)).toBe(existing);
      await expect(count).toHaveAttribute("data-count", /^\d+$/);
      before = Number(await count.getAttribute("data-count"));
    });

    await test.step("2. add an item with surrounding spaces and see it listed trimmed", async () => {
      await page.getByTestId("item-name-input").fill(`   ${name}   `);
      const posted = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
      await page.getByTestId("add-item-submit").click();
      expect.soft((await posted).postDataJSON()).toEqual({ name });
      const status = page.getByTestId("status");
      await expect.soft(status).toHaveText(`Added "${name}"`);
      await expect.soft(status).toHaveAttribute("data-state", "ok");
      const row = page.getByTestId("item").filter({ hasText: name });
      await expect.soft(row).toHaveCount(1);
      expect.soft(await exactText(row)).toBe(name);
      await expect.soft(count).toHaveAttribute("data-count", String(before + 1));
    });

    await test.step("outcome persists after a reload", async () => {
      await page.reload();
      const row = page.getByTestId("item").filter({ hasText: name });
      await expect(row).toHaveCount(1);
      expect(await exactText(row)).toBe(name);
      await expect(count).toHaveAttribute("data-count", String(before + 1));
    });
  } finally {
    await deleteItemsNamed(request, name);
    await deleteItemsNamed(request, existing);
  }
});
