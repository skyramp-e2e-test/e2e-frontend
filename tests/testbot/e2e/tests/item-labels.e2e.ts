// Adding an item typed with extra spaces shows it in the list with a clean label (real API, no stubs).
// Drafted with the Skyramp walk helper, then extended with the request-body and raw label checks.
import { test, expect, type Page } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";

const baseUrl =
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ||
  process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND ||
  "http://localhost:8080";
const apiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000";

let createdLabel: string | undefined;

test.afterEach(async ({ request }) => {
  if (!createdLabel) return;
  const items = await (await request.get(`${apiUrl}/api/items`)).json();
  for (const item of items as { id: string; name?: string }[]) {
    if (item.name === createdLabel) await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
  createdLabel = undefined;
});

async function addPaddedItem(page: Page, label: string) {
  const postRequest = page.waitForRequest(
    (req) => req.method() === "POST" && new URL(req.url()).pathname === "/api/items",
  );
  await page.getByTestId("item-name-input").fill(`  ${label}  `);
  await page.getByTestId("add-item-submit").click();
  expect((await postRequest).postDataJSON()).toEqual({ name: label });
}

test("an item added with surrounding spaces is listed with a trimmed label", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const label = `Spaced label ${Date.now()}-a`;
  createdLabel = label;
  await page.goto(`${baseUrl}/`);
  await addPaddedItem(page, label);
  await expect(page.getByTestId("status")).toHaveText(`Added "${label}"`);
  await expect.poll(() => page.getByTestId("item").allTextContents()).toContain(label);
});

test("user adds an item typed with extra spaces and sees it listed with a clean label", async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const label = `Spaced label ${Date.now()}-j`;
  createdLabel = label;

  await test.step("1. open the items page", async () => {
    await page.goto(`${baseUrl}/`);
    await expect(page.getByTestId("page-title")).toHaveText("Items");
    // An empty list has no height, so the list is checked as loaded through its count.
    await expect(page.getByTestId("item-list")).toHaveAttribute("data-count", /\d+/);
    await expect(page.getByTestId("add-item-form")).toBeVisible();
    await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
  });

  await test.step("2. type a padded name and click Add", async () => {
    await addPaddedItem(page, label);
    await expect.soft(page.getByTestId("status")).toHaveText(`Added "${label}"`);
    await expect.soft(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
  });

  await test.step("3. see the new item listed with a trimmed label", async () => {
    await expect.poll(() => page.getByTestId("item").allTextContents()).toContain(label);
    await page.reload();
    await expect(page.getByTestId("status")).toHaveAttribute("data-state", "ok");
    await expect.poll(() => page.getByTestId("item").allTextContents()).toContain(label);
  });
});
