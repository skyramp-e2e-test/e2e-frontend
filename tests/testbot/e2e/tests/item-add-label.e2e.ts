// Adding an item through the form against the real API: the reloaded list shows it by its (trimmed) name and id.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";

const baseUrl = process.env.SKYRAMP_TEST_SERVICE_URL_UI || process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND || "http://localhost:8080";
const apiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000";

test.use({ viewport: { width: 1280, height: 900 } });

test("an item added through the form is listed by its name with its id", async ({ page, request }) => {
  test.setTimeout(60000);
  page.setDefaultTimeout(15000);
  page = newSkyrampPlaywrightPage(page);
  const name = `TrimLabel-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;

  try {
    await page.goto(`${baseUrl}/`);
    await expect(page.getByTestId("status")).toHaveText("");
    const countEl = page.getByTestId("item-count");
    await expect(countEl).toHaveAttribute("data-count", /^\d+$/);
    const before = Number(await countEl.getAttribute("data-count"));

    await page.getByTestId("item-name-input").fill(`  ${name}  `);
    const posted = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
    await page.getByTestId("add-item-submit").click();
    expect((await posted).postDataJSON()).toEqual({ name });

    await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);

    const all = await (await request.get(`${apiUrl}/api/items`)).json();
    const created = all.filter((i: { name: string }) => i.name === name);
    expect(created).toHaveLength(1);

    const entry = page.getByTestId("item-list").getByTestId("item").filter({ hasText: name });
    await expect(entry).toHaveCount(1);
    await expect(entry).toHaveAttribute("data-item-id", created[0].id);
    await expect.poll(() => entry.evaluate((li) => li.textContent)).toBe(name);
    await expect(countEl).toHaveAttribute("data-count", String(before + 1));
  } finally {
    const all = await (await request.get(`${apiUrl}/api/items`)).json();
    for (const it of all.filter((i: { name: string }) => i.name === name)) {
      await request.delete(`${apiUrl}/api/items/${it.id}`);
    }
  }
});
