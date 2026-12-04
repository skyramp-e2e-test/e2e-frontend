// The items page trims each item's label (leading and trailing whitespace) before showing it.
import { test, expect, type Page } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { ItemsPage, stubItemsList } from "./items-page";

test.describe.configure({ timeout: 30_000 });

async function openWithItems(page: Page, body: unknown[]): Promise<ItemsPage> {
  await stubItemsList(page, [body]);
  const items = new ItemsPage(newSkyrampPlaywrightPage(page));
  await items.open();
  return items;
}

test("string items are shown without leading or trailing whitespace", async ({ page }) => {
  const items = await openWithItems(page, ["  Apple  ", "\tPear\n"]);
  await expect(items.list).toHaveAttribute("data-count", "2");
  await expect.poll(() => items.labels()).toEqual(["Apple", "Pear"]);
  await expect(items.emptyState).toBeHidden();
});

test("an object item's name is shown trimmed", async ({ page }) => {
  const items = await openWithItems(page, [{ id: "a1", name: "  Padded name  " }]);
  await expect(items.list).toHaveAttribute("data-count", "1");
  await expect.poll(() => items.itemById("a1").textContent()).toBe("Padded name");
});

test("an object item labelled by its title is shown with the title trimmed", async ({ page }) => {
  const items = await openWithItems(page, [{ id: "t1", title: "  Titled  " }]);
  await expect(items.list).toHaveAttribute("data-count", "1");
  await expect.poll(() => items.itemById("t1").textContent()).toBe("Titled");
});

test("whitespace inside a label is kept", async ({ page }) => {
  const items = await openWithItems(page, ["  Big  Apple  "]);
  await expect(items.list).toHaveAttribute("data-count", "1");
  await expect.poll(() => items.labels()).toEqual(["Big  Apple"]);
});

test("a number item is shown as its text", async ({ page }) => {
  const items = await openWithItems(page, [42]);
  await expect(items.list).toHaveAttribute("data-count", "1");
  await expect.poll(() => items.labels()).toEqual(["42"]);
  await expect(items.status).toHaveAttribute("data-state", "ok");
});

test("object items labelled by name and by title are both shown trimmed", async ({ page }) => {
  const items = await openWithItems(page, [
    { id: "a1", name: "  Padded name  " },
    { id: "t1", title: "\tTitled\n" },
  ]);
  await expect(items.list).toHaveAttribute("data-count", "2");
  await expect.soft.poll(() => items.itemById("a1").textContent()).toBe("Padded name");
  await expect.poll(() => items.itemById("t1").textContent()).toBe("Titled");
});
