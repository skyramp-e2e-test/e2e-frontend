import type { Locator, Page } from "@playwright/test";

/** The frontend's single page at "/": the items list, its count and the add form. */
export class ItemsPage {
  readonly heading: Locator;
  readonly headings: Locator;
  readonly countValue: Locator;
  readonly nameInput: Locator;
  readonly addButton: Locator;
  readonly status: Locator;
  readonly list: Locator;
  readonly items: Locator;
  readonly emptyState: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByTestId("page-title");
    this.headings = page.getByRole("heading", { level: 1 });
    this.countValue = page.getByTestId("item-count-value");
    this.nameInput = page.getByPlaceholder("Item name");
    this.addButton = page.getByRole("button", { name: "Add" });
    this.status = page.getByRole("status");
    this.list = page.getByTestId("item-list");
    this.items = page.getByTestId("item");
    this.emptyState = page.getByTestId("empty-state");
  }

  async open(): Promise<void> {
    await this.page.goto("/");
  }
}

export const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_API || "http://localhost:3000").replace(/\/+$/, "");
