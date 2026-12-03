import type { Locator, Page } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";

export const frontendUrl = (
  process.env.SKYRAMP_TEST_SERVICE_URL_E2E_FRONTEND ||
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ||
  "http://localhost:8080"
).replace(/\/+$/, "");

export const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_E2E_API || "http://localhost:3000").replace(/\/+$/, "");

/** The items page (/): the add form, the status line, the total count and the item list. */
export class ItemsPage {
  readonly page: Page;
  readonly list: Locator;
  readonly items: Locator;
  readonly emptyState: Locator;
  readonly status: Locator;
  readonly nameInput: Locator;
  readonly addButton: Locator;
  readonly count: Locator;
  readonly countValue: Locator;

  constructor(page: Page) {
    this.page = newSkyrampPlaywrightPage(page);
    this.list = this.page.getByTestId("item-list");
    this.items = this.list.getByTestId("item");
    this.emptyState = this.page.getByTestId("empty-state");
    this.status = this.page.getByTestId("status");
    this.nameInput = this.page.getByTestId("item-name-input");
    this.addButton = this.page.getByTestId("add-item-submit");
    this.count = this.page.getByTestId("item-count");
    this.countValue = this.page.getByTestId("item-count-value");
  }

  async goto(): Promise<void> {
    await this.page.goto(`${frontendUrl}/`);
  }

  /** Answers GET /api/items (that exact path, so /api/items/count still reaches the API) with the given body. */
  async stubItemList(body: unknown): Promise<void> {
    await this.page.route(
      (url) => url.pathname === "/api/items",
      (route) =>
        route.request().method() === "GET"
          ? route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) })
          : route.continue(),
    );
  }

  item(id: string): Locator {
    return this.list.locator(`[data-testid="item"][data-item-id="${id}"]`);
  }

  /** The raw textContent of each listed item, in order, with no whitespace normalisation. */
  async itemTexts(): Promise<(string | null)[]> {
    return this.items.evaluateAll((els) => els.map((e) => e.textContent));
  }

  async rawText(locator: Locator): Promise<string | null> {
    return locator.evaluate((e) => e.textContent);
  }
}
