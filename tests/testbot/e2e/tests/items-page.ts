// Page object for the items page (public/index.html) and a stub for its list request.
import type { Locator, Page } from "@playwright/test";

// The items list request only: GET /api/items, not /api/items/count or /api/items/:id.
const ITEMS_LIST = /\/api\/items(\?[^/]*)?$/;

export class ItemsPage {
  readonly list: Locator;
  readonly items: Locator;
  readonly emptyState: Locator;
  readonly status: Locator;
  readonly nameInput: Locator;
  readonly submit: Locator;

  constructor(readonly page: Page) {
    this.list = page.getByTestId("item-list");
    this.items = this.list.getByTestId("item");
    this.emptyState = page.getByTestId("empty-state");
    this.status = page.getByTestId("status");
    this.nameInput = page.getByTestId("item-name-input");
    this.submit = page.getByTestId("add-item-submit");
  }

  itemById(id: string): Locator {
    return this.list.locator(`[data-item-id="${id}"]`);
  }

  // textContent keeps edge whitespace, which innerText and toHaveText would hide.
  labels(): Promise<string[]> {
    return this.items.allTextContents();
  }

  async open(): Promise<void> {
    await this.page.goto("/");
  }
}

/**
 * Answers each GET /api/items with the next body in turn (the last one repeats); other requests,
 * such as POST /api/items and GET /api/items/count, go on to the running frontend.
 */
export async function stubItemsList(page: Page, bodies: unknown[]): Promise<void> {
  let next = 0;
  await page.route(ITEMS_LIST, async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    const body = bodies[Math.min(next++, bodies.length - 1)];
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  });
}
