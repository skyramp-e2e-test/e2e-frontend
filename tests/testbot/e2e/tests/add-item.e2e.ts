import { expect, test } from "@playwright/test";
import { apiUrl, ItemsPage } from "../pages/items-page";

// These tests add items through the real API; each removes what it added, found by the unique name it typed.

const uniqueName = () => `Delta ${Date.now()}${test.info().workerIndex}${Math.floor(Math.random() * 1000)}`;

let createdIds: string[] = [];

test.afterEach(async ({ request }) => {
  for (const id of createdIds) await request.delete(`${apiUrl}/api/items/${id}`);
  createdIds = [];
});

async function addThroughForm(items: ItemsPage, typed: string): Promise<{ id: string; sent: unknown }> {
  await items.nameInput.fill(typed);
  const [postReq, postRes] = await Promise.all([
    items.page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items"),
    items.page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/items"),
    items.addButton.click(),
  ]);
  const created = await postRes.json();
  createdIds.push(created.id);
  return { id: created.id, sent: postReq.postDataJSON() };
}

test("an item added with surrounding spaces is listed by its trimmed name", async ({ page }) => {
  const items = new ItemsPage(page);
  const name = uniqueName();
  await items.goto();
  await expect(items.status).toHaveAttribute("data-state", "ok");

  const { id, sent } = await addThroughForm(items, `  ${name}  `);
  expect(sent).toStrictEqual({ name });

  await expect(items.status).toHaveText(`Added "${name}"`);
  await expect(items.status).toHaveAttribute("data-state", "ok");
  await expect.poll(() => items.rawText(items.item(id))).toBe(name);
  await expect(items.nameInput).toHaveValue("");
  const listed = await items.list.getAttribute("data-count");
  await expect(items.countValue).toHaveText(listed ?? "");
});

test("user adds an item with stray spaces and sees it listed by its clean name", async ({ page }) => {
  const items = new ItemsPage(page);
  const name = uniqueName();
  let id = "";

  await test.step("1. open the items page", async () => {
    await items.goto();
    await expect.soft(items.list).toBeVisible();
    await expect.soft(items.list).toHaveAttribute("data-count", /^\d+$/);
    await expect.soft(items.countValue).toHaveText(/^\d+$/);
    await expect.soft(items.status).toHaveAttribute("data-state", "ok");
  });

  await test.step("2. type the name with stray spaces and add it", async () => {
    const added = await addThroughForm(items, `  ${name}  `);
    id = added.id;
    expect.soft(added.sent).toStrictEqual({ name });
    await expect.soft(items.status).toHaveText(`Added "${name}"`);
    await expect.soft.poll(() => items.rawText(items.item(id))).toBe(name);
    await expect.soft(items.nameInput).toHaveValue("");
    const listed = await items.list.getAttribute("data-count");
    await expect.soft(items.countValue).toHaveText(listed ?? "");
  });
});
