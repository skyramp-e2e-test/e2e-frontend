import { test, expect } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { apiUrl, deleteItemsNamed, frontendUrl, uniqueLabel } from "../item-list";

// Names of the items each test adds through the real API, removed after it, passed or failed.
let created: string[] = [];
test.beforeEach(() => {
  created = [];
});
test.afterEach(async ({ request }) => {
  await deleteItemsNamed(request, created);
});

test("an item added through the form is listed by its trimmed name", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const name = uniqueLabel();
  created.push(name);
  await page.goto(`${frontendUrl}/`);
  const list = page.getByTestId("item-list");
  await expect(list).toHaveAttribute("data-count", /^\d+$/);
  const before = Number(await list.getAttribute("data-count"));

  await page.getByTestId("item-name-input").fill(`  ${name}  `);
  const post = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
  await page.getByTestId("add-item-submit").click();
  expect((await post).postDataJSON()).toEqual({ name });

  await expect(page.getByTestId("status")).toHaveText(`Added "${name}"`);
  const added = page.getByTestId("item").filter({ hasText: name });
  await expect(added).toHaveCount(1);
  await expect.poll(() => added.evaluate((el) => el.textContent)).toBe(name);
  await expect(list).toHaveAttribute("data-count", String(before + 1));
});

test("add an item and see its label in the list", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const name = uniqueLabel();
  created.push(name);
  const list = page.getByTestId("item-list");
  let before = NaN;

  await test.step("1. open the items page", async () => {
    await page.goto(`${frontendUrl}/`);
    await expect(list).toHaveAttribute("data-count", /^\d+$/);
    await expect(page.getByTestId("status")).toHaveText("");
    before = Number(await list.getAttribute("data-count"));
  });

  await test.step("2. add an item with spaces around its name", async () => {
    await page.getByTestId("item-name-input").fill(`  ${name}  `);
    const post = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
    await page.getByTestId("add-item-submit").click();
    expect.soft((await post).postDataJSON()).toEqual({ name });
    await expect.soft(page.getByTestId("status")).toHaveText(`Added "${name}"`);
    const added = page.getByTestId("item").filter({ hasText: name });
    await expect(added).toHaveCount(1);
    await expect.soft.poll(() => added.evaluate((el) => el.textContent)).toBe(name);
    await expect(list).toHaveAttribute("data-count", String(before + 1));
  });
});

test("open the list, add an item, and read trimmed item labels", async ({ page, request }) => {
  // The real API stores names trimmed, so the labels here come back without padding; the page must show them exactly.
  const alpha = `${uniqueLabel()} Alpha`;
  const padded = `${uniqueLabel()} Padded name`;
  created.push(alpha, padded);
  const seeded = await request.post(`${apiUrl}/api/items`, { data: { name: alpha } });
  expect(seeded.status()).toBe(201);
  page = newSkyrampPlaywrightPage(page);
  const list = page.getByTestId("item-list");
  const label = (name: string) => page.getByTestId("item").filter({ hasText: name });
  let before = NaN;

  await test.step("1. open the items page", async () => {
    await page.goto(`${frontendUrl}/`);
    await expect(list).toHaveAttribute("data-count", /^\d+$/);
    before = Number(await list.getAttribute("data-count"));
    await expect.soft.poll(() => label(alpha).evaluateAll((els) => els.map((el) => el.textContent))).toEqual([alpha]);
  });

  await test.step("2. add an item and read the reloaded list", async () => {
    await page.getByTestId("item-name-input").fill(`  ${padded}  `);
    const post = page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items");
    await page.getByTestId("add-item-submit").click();
    expect.soft((await post).postDataJSON()).toEqual({ name: padded });
    await expect.soft(page.getByTestId("status")).toHaveText(`Added "${padded}"`);
    await expect.soft(list).toHaveAttribute("data-count", String(before + 1));
    await expect.soft.poll(() => label(alpha).evaluateAll((els) => els.map((el) => el.textContent))).toEqual([alpha]);
    await expect.poll(() => label(padded).evaluateAll((els) => els.map((el) => el.textContent))).toEqual([padded]);
  });
});
