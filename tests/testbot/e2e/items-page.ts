// Page object for the items page (/) and the API calls its tests use to set up and clean up.
import { expect, type APIRequestContext, type Locator, type Page } from "@playwright/test";

export const frontendUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_FRONTEND || "http://localhost:8080").replace(/\/+$/, "");
export const apiUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_API || "http://localhost:3000").replace(/\/+$/, "");

export class ItemsPage {
  readonly heading: Locator;
  readonly levelOneHeadings: Locator;
  readonly itemCount: Locator;
  readonly itemList: Locator;
  readonly items: Locator;
  readonly emptyState: Locator;
  readonly nameInput: Locator;
  readonly addButton: Locator;
  readonly status: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByTestId("page-title");
    this.levelOneHeadings = page.getByRole("heading", { level: 1 });
    this.itemCount = page.getByTestId("item-count");
    this.itemList = page.getByTestId("item-list");
    this.items = page.getByTestId("item");
    this.emptyState = page.getByTestId("empty-state");
    this.nameInput = page.getByPlaceholder("Item name");
    this.addButton = page.getByRole("button", { name: "Add" });
    this.status = page.getByRole("status");
  }

  /** The list row whose text is the given name. */
  itemNamed(name: string): Locator {
    return this.items.filter({ hasText: name });
  }

  /** Opens the page and waits until its script has rendered the list and the count. */
  async open(): Promise<void> {
    await this.page.goto(`${frontendUrl}/`);
    await expect(this.itemList).toHaveAttribute("data-count", /^\d+$/);
    await expect(this.itemCount).toHaveAttribute("data-state", "ok");
  }

  /** Types a name, clicks Add and returns the POST /api/items request body and the created item's id. */
  async addItem(name: string): Promise<{ requestBody: unknown; id: string | number }> {
    await this.nameInput.fill(name);
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().endsWith("/api/items") && res.request().method() === "POST",
    );
    await this.addButton.click();
    const response = await responsePromise;
    const created = await response.json();
    return { requestBody: response.request().postDataJSON(), id: created.id };
  }
}

/** The number of items the API holds (GET /api/items/count). */
export async function apiItemCount(request: APIRequestContext): Promise<number> {
  const res = await request.get(`${apiUrl}/api/items/count`);
  expect(res.status()).toBe(200);
  const body = await res.json();
  return typeof body === "number" ? body : body.count;
}

/** Deletes an item the test created, through the API. */
export async function deleteItem(request: APIRequestContext, id: string | number): Promise<void> {
  await request.delete(`${apiUrl}/api/items/${id}`);
}
