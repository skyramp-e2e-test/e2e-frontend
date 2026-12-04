// Journey: open the items page and see each label without surrounding spaces, also after adding an item.
import { test, expect } from "@playwright/test";
import { checkRequestPayload, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { ItemsPage, stubItemsList } from "./items-page";

const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000").replace(/\/+$/, "");

test("labels are shown trimmed on load and after adding an item", async ({ page, request }) => {
  test.setTimeout(60_000);
  const name = "Cherry";
  let createdId: string | undefined;

  // The first list load and the reload after the add are scripted; the POST goes to the real API.
  await stubItemsList(page, [
    ["  Apple  ", { id: "a1", name: "  Padded name  " }],
    ["  Apple  ", `  ${name}  `, 42],
  ]);
  const items = new ItemsPage(newSkyrampPlaywrightPage(page));

  try {
    await test.step("1. open the items page and see both labels trimmed", async () => {
      await page.goto("/");
      await expect(items.list).toHaveAttribute("data-count", "2");
      await expect.soft.poll(() => items.labels()).toEqual(["Apple", "Padded name"]);
    });

    await test.step(`2. add "${name}" and see the reloaded list trimmed`, async () => {
      // Marks this document, so a full page reload would lose it.
      await page.evaluate(() => { (window as unknown as { notReloaded: boolean }).notReloaded = true; });
      await items.nameInput.fill(name);
      const posted = page.waitForResponse((r) => r.request().method() === "POST" && /\/api\/items$/.test(r.url()));
      await items.submit.click();
      const response = await posted;
      checkRequestPayload(response.request().postDataJSON(), { name });
      expect(response.status()).toBe(201);
      createdId = (await response.json()).id;

      await expect.soft(items.status).toHaveText(`Added "${name}"`);
      await expect.soft(items.list).toHaveAttribute("data-count", "3");
      await expect.soft.poll(() => items.labels()).toEqual(["Apple", name, "42"]);
      expect.soft(await page.evaluate(() => (window as unknown as { notReloaded?: boolean }).notReloaded)).toBe(true);
    });
  } finally {
    if (createdId) await request.delete(`${apiUrl}/api/items/${createdId}`);
  }
});
