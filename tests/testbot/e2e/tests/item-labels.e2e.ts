import { expect, test } from "@playwright/test";
import { ItemsPage } from "../pages/items-page";

// Each test answers GET /api/items itself, so the labels it reads are exactly the ones it sent.
// textContent is read raw: toHaveText/innerText normalise whitespace and would pass on untrimmed labels.

test("primitive item labels are shown trimmed, interior whitespace kept", async ({ page }) => {
  const items = new ItemsPage(page);
  await items.stubItemList(["  Alpha  ", "\tA  B\n", 42]);
  await items.goto();
  await expect(items.list).toHaveAttribute("data-count", "3");
  await expect.poll(() => items.itemTexts()).toStrictEqual(["Alpha", "A  B", "42"]);
  await expect(items.emptyState).toBeHidden();
});

test("an item object's name is shown trimmed", async ({ page }) => {
  const items = new ItemsPage(page);
  await items.stubItemList([{ id: "b1", name: "  Beta  " }]);
  await items.goto();
  await expect(items.list).toHaveAttribute("data-count", "1");
  await expect.poll(() => items.rawText(items.item("b1"))).toBe("Beta");
});

test("an item object's title is shown trimmed when it has no name", async ({ page }) => {
  const items = new ItemsPage(page);
  await items.stubItemList([{ id: "c1", title: "  Gamma " }]);
  await items.goto();
  await expect(items.list).toHaveAttribute("data-count", "1");
  await expect.poll(() => items.rawText(items.item("c1"))).toBe("Gamma");
});

test("item objects in one list show their name and title trimmed", async ({ page }) => {
  const items = new ItemsPage(page);
  await items.stubItemList([
    { id: "b1", name: "  Beta  " },
    { id: "c1", title: "\tGamma " },
  ]);
  await items.goto();
  await expect(items.list).toHaveAttribute("data-count", "2");
  await expect.soft.poll(() => items.rawText(items.item("b1"))).toBe("Beta");
  await expect.poll(() => items.rawText(items.item("c1"))).toBe("Gamma");
});
