import { expect, type Locator, type Page } from "@playwright/test";

export const uiBaseUrl = (
  process.env.SKYRAMP_TEST_SERVICE_URL_UI ||
  process.env.SKYRAMP_TEST_SERVICE_URL_FRONTEND ||
  "http://localhost:8080"
).replace(/\/+$/, "");

export const apiBaseUrl = (process.env.SKYRAMP_TEST_SERVICE_URL_API || "http://localhost:3000").replace(/\/+$/, "");

/** The items page served by the frontend at "/". */
export class ItemsPage {
  readonly heading: Locator;
  readonly levelOneHeadings: Locator;
  readonly countValue: Locator;
  readonly nameInput: Locator;
  readonly addButton: Locator;
  readonly status: Locator;
  readonly items: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByTestId("page-title");
    this.levelOneHeadings = page.getByRole("heading", { level: 1 });
    this.countValue = page.getByTestId("item-count-value");
    this.nameInput = page.getByPlaceholder("Item name");
    this.addButton = page.getByRole("button", { name: "Add" });
    this.status = page.getByRole("status");
    this.items = page.getByTestId("item");
  }

  async open(): Promise<void> {
    await this.page.goto(`${uiBaseUrl}/`);
    // The page has settled once the count has loaded and the "Loading…" status is cleared.
    await expect(this.countValue).toHaveText(/^\d+$/);
    await expect(this.status).toHaveText("");
  }

  itemNamed(name: string): Locator {
    return this.items.filter({ hasText: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`) });
  }

  /** Adds an item through the form; returns the JSON body of the POST /api/items request the page sent. */
  async addItem(name: string): Promise<unknown> {
    await this.nameInput.fill(name);
    const [request] = await Promise.all([
      this.page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/items"),
      this.addButton.click(),
    ]);
    return request.postDataJSON();
  }
}

/** Deletes, through the API, every item with this exact name. Safe to call when there are none. */
export async function deleteItemsNamed(name: string): Promise<void> {
  const res = await fetch(`${apiBaseUrl}/api/items`);
  const data = await res.json();
  const items: Array<{ id: unknown; name?: string }> = Array.isArray(data) ? data : (data.items ?? []);
  for (const item of items.filter((i) => i.name === name)) {
    await fetch(`${apiBaseUrl}/api/items/${item.id}`, { method: "DELETE" });
  }
}
