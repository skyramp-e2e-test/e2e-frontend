import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { expect, newSkyrampPlaywrightPage } from "@skyramp/skyramp";

export const frontendUrl =
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ||
  process.env.SKYRAMP_TEST_SERVICE_URL_FRONTEND ||
  "http://localhost:8080";

export const apiUrl = process.env.SKYRAMP_TEST_SERVICE_URL_API || "http://localhost:3000";

/** Prefix of every item these tests add, so a stray one can be found and removed. */
export const testItemPrefix = "testbot-items-page-";

export function uniqueItemName(label: string): string {
  return `${testItemPrefix}${label}-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

/** The items page served at "/" by the frontend. */
export class ItemsPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly countLine: Locator;
  readonly countValue: Locator;
  readonly list: Locator;
  readonly items: Locator;
  readonly nameInput: Locator;
  readonly addButton: Locator;
  readonly status: Locator;
  readonly emptyState: Locator;

  constructor(page: Page) {
    // Wrap the Playwright page with the Skyramp page.
    this.page = newSkyrampPlaywrightPage(page);
    this.heading = this.page.getByTestId("page-title");
    this.countLine = this.page.getByTestId("item-count");
    this.countValue = this.page.getByTestId("item-count-value");
    this.list = this.page.getByTestId("item-list");
    this.items = this.list.getByTestId("item");
    this.nameInput = this.page.getByPlaceholder("Item name");
    this.addButton = this.page.getByRole("button", { name: "Add" });
    this.status = this.page.getByTestId("status");
    this.emptyState = this.page.getByTestId("empty-state");
  }

  item(name: string): Locator {
    return this.items.filter({ hasText: name });
  }

  /** Opens the page and waits until its list and count have loaded. */
  async open(): Promise<void> {
    await this.page.goto(`${frontendUrl}/`);
    await expect(this.countLine).toHaveAttribute("data-state", "ok");
    await expect(this.list).toHaveAttribute("data-count", /^\d+$/);
  }
}

/** Removes, through the API, every item with the given name. */
export async function deleteItemsNamed(request: APIRequestContext, name: string): Promise<void> {
  const res = await request.get(`${apiUrl}/api/items`);
  const items: Array<{ id: string | number; name: string }> = await res.json();
  for (const item of items.filter((i) => i.name === name)) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}
