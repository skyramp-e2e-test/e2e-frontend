// Adding an item with stray spaces through the form, against the real API, lists it by its trimmed name.
import { test, expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import type { APIRequestContext, Page } from "@playwright/test";

const apiBase = process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000";

test.describe.configure({ mode: "serial" });

type Item = { id: string | number; name?: string };

async function apiItems(request: APIRequestContext): Promise<Item[]> {
  const res = await request.get(`${apiBase}/api/items`);
  expect(res.status()).toBe(200);
  const data = await res.json();
  return Array.isArray(data) ? data : data.items ?? [];
}

async function deleteItemsNamed(request: APIRequestContext, name: string) {
  for (const it of await apiItems(request)) {
    if (it.name === name) await request.delete(`${apiBase}/api/items/${encodeURIComponent(String(it.id))}`);
  }
}

const uniqueName = () => `Padded Item tb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

async function openPage(rawPage: Page): Promise<{ page: Page; before: number }> {
  const page = newSkyrampPlaywrightPage(rawPage) as unknown as Page;
  await page.goto("/");
  await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
  await expect(page.getByTestId("item-count")).toHaveAttribute("data-state", "ok");
  const before = Number(await page.getByTestId("item-list").getAttribute("data-count"));
  await expect(page.getByTestId("item-count-value")).toHaveText(String(before));
  return { page, before };
}

async function addItem(page: Page, typed: string, name: string) {
  await page.getByTestId("item-name-input").fill(typed);
  const post = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
  await page.getByTestId("add-item-submit").click();
  expect((await post).postDataJSON()).toEqual({ name });
  await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
}

test("an item added with surrounding spaces is listed by its name", async ({ page: rawPage, request }) => {
  const name = uniqueName();
  try {
    const { page, before } = await openPage(rawPage);
    await addItem(page, `  ${name}  `, name);
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", String(before + 1));
    const created = (await apiItems(request)).filter((it) => it.name === name);
    expect(created).toHaveLength(1);
    const li = page.getByTestId("item-list").getByTestId("item").filter({ hasText: name });
    await expect(li).toHaveCount(1);
    await expect(li).toHaveAttribute("data-item-id", String(created[0].id));
    expect(await li.evaluate((el) => el.textContent)).toBe(name);
    await expect(page.getByTestId("item-count-value")).toHaveText(String(before + 1));
    await expect(page.getByTestId("item")).toHaveCount(before + 1);
  } finally {
    await deleteItemsNamed(request, name);
  }
});

test("add an item with stray spaces and see it listed cleanly", async ({ page: rawPage, request }) => {
  const name = uniqueName();
  try {
    let page!: Page;
    let before = 0;
    await test.step("1. open the items page", async () => {
      ({ page, before } = await openPage(rawPage));
      expect.soft(Number.isInteger(before)).toBe(true);
    });
    await test.step("2. type the name with stray spaces and click Add", async () => {
      await addItem(page, `  ${name}  `, name);
    });
    await test.step("3. the list shows the new item once, by its trimmed name, and the total rose by one", async () => {
      await expect.soft(page.getByTestId("item-list")).toHaveAttribute("data-count", String(before + 1));
      const created = (await apiItems(request)).filter((it) => it.name === name);
      expect(created).toHaveLength(1);
      const li = page.getByTestId("item-list").getByTestId("item").filter({ hasText: name });
      await expect(li).toHaveCount(1);
      await expect.soft(li).toHaveAttribute("data-item-id", String(created[0].id));
      expect.soft(await li.evaluate((el) => el.textContent)).toBe(name);
      await expect.soft(page.getByTestId("item-count-value")).toHaveText(String(before + 1));
      await expect.soft(page.getByTestId("item")).toHaveCount(before + 1);
    });
    await test.step("after a reload the item is still listed once by its name", async () => {
      await page.reload();
      await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", String(before + 1));
      const named = page.getByTestId("item-list").getByTestId("item").filter({ hasText: name });
      await expect(named).toHaveCount(1);
      await expect(named).toHaveAttribute("data-item-id", /.+/);
      expect(await named.evaluate((el) => el.textContent)).toBe(name);
      await expect(page.getByTestId("item-count-value")).toHaveText(String(before + 1));
    });
  } finally {
    await deleteItemsNamed(request, name);
  }
});
