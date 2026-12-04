// Journey: open the items page, read item labels, add an item; against the real app (no stubs).
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { apiUrl, baseUrl, deleteItemsNamed, rawText, uniqueSuffix } from "../support/items";

test.use({ viewport: { width: 1280, height: 900 } });

test.beforeEach(async ({ page }, testInfo) => {
  page.setDefaultTimeout(15000);
  testInfo.setTimeout(60000);
});

test("user reads trimmed item labels and adds an item with a trimmed label", async ({ page, request }) => {
  page = newSkyrampPlaywrightPage(page);
  const suffix = uniqueSuffix();
  const seededName = `Journey Widget ${suffix}`;
  const addedName = `Journey Gadget ${suffix}`;
  try {
    // Setup: an item created with surrounding spaces in its name (the e2e-api trims names on save).
    const seeded = await request.post(`${apiUrl}/api/items`, { data: { name: `  ${seededName}  ` } });
    expect(seeded.status()).toBe(201);

    let countBefore = 0;
    await test.step("1. open the items page and read the item labels", async () => {
      await page.goto(`${baseUrl}/`);
      await expect(page.getByTestId("status")).toHaveText("");
      await expect(page.getByTestId("item-count")).toHaveAttribute("data-state", "ok");
      countBefore = Number(await page.getByTestId("item-count-value").textContent());
      const seededItem = page.getByTestId("item-list").getByTestId("item").filter({ hasText: `Widget ${suffix}` });
      await expect(seededItem).toHaveCount(1);
      expect.soft(await rawText(seededItem)).toBe(seededName);
    });

    await test.step("2. add an item whose name has surrounding spaces", async () => {
      await page.getByTestId("item-name-input").fill(`   ${addedName}   `);
      await page.getByTestId("add-item-submit").click();
      await expect(page.getByTestId("status")).toHaveText(`Added "${addedName}"`);
      const addedItem = page.getByTestId("item-list").getByTestId("item").filter({ hasText: `Gadget ${suffix}` });
      await expect(addedItem).toHaveCount(1);
      expect.soft(await rawText(addedItem)).toBe(addedName);
      await expect
        .poll(async () => Number(await page.getByTestId("item-count-value").textContent()))
        .toBeGreaterThanOrEqual(countBefore + 1);
    });

    await test.step("outcome: after a reload every label of this run is trimmed", async () => {
      await page.reload();
      await expect(page.getByTestId("status")).toHaveText("");
      const ours = page.getByTestId("item-list").getByTestId("item").filter({ hasText: suffix });
      await expect(ours).toHaveCount(2);
      expect(await ours.evaluateAll((els) => els.map((el) => el.textContent).sort())).toEqual(
        [addedName, seededName].sort(),
      );
      await expect
        .poll(async () => Number(await page.getByTestId("item-count-value").textContent()))
        .toBeGreaterThanOrEqual(countBefore + 1);
    });
  } finally {
    await deleteItemsNamed(request, suffix);
  }
});
