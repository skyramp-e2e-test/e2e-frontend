import { expect, type APIRequestContext, type Locator, type Page } from "@playwright/test";

/** The frontend that serves the Items page. */
export const frontendUrl = (
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ||
  process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND ||
  "http://localhost:8080"
).replace(/\/+$/, "");

/** The backend API: the frontend proxies only GET and POST, so tests delete what they made here. */
export const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000").replace(/\/+$/, "");

/** The Items page at `/`. */
export class ItemsPage {
  readonly title: Locator;
  readonly headings: Locator;
  readonly count: Locator;
  readonly countValue: Locator;
  readonly nameInput: Locator;
  readonly addButton: Locator;
  readonly status: Locator;
  readonly emptyState: Locator;
  readonly list: Locator;
  readonly items: Locator;

  constructor(readonly page: Page) {
    this.title = page.getByTestId("page-title");
    this.headings = page.getByRole("heading", { level: 1 });
    this.count = page.getByTestId("item-count");
    this.countValue = page.getByTestId("item-count-value");
    this.nameInput = page.getByPlaceholder("Item name");
    this.addButton = page.getByRole("button", { name: "Add" });
    this.status = page.getByRole("status");
    this.emptyState = page.getByTestId("empty-state");
    this.list = page.getByTestId("item-list");
    this.items = this.list.getByTestId("item");
  }

  async open(): Promise<void> {
    await this.page.goto(`${frontendUrl}/`);
  }

  /** The row showing exactly this item name. */
  item(name: string): Locator {
    return this.items.filter({ hasText: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`) });
  }

  /** The position the page script gives the list's last row (its data-index). */
  async lastIndex(): Promise<string> {
    return String(Number(await this.list.getAttribute("data-count")) - 1);
  }

  /** Waits for the page's count line to load, and returns the number it shows. */
  async loadedCount(): Promise<number> {
    await expect(this.countValue).toHaveText(/^\d+$/);
    return Number(await this.countValue.textContent());
  }
}

/** Deletes every item with this exact name through the API. */
export async function deleteItemsNamed(request: APIRequestContext, name: string): Promise<void> {
  const res = await request.get(`${apiUrl}/api/items`);
  const data = await res.json();
  const items: Array<{ id: number | string; name?: string }> = Array.isArray(data) ? data : (data.items ?? []);
  for (const item of items.filter((i) => i.name === name)) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
}
