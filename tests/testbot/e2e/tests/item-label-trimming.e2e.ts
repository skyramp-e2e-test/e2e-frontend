import { test, expect } from "@playwright/test";
import { newSkyrampPlaywrightPage } from "@skyramp/skyramp";
import { expectListed, frontendUrl, itemTexts, stubItemList } from "../item-list";

// Each test scripts GET /api/items (and its count) inside its own page, so it reads the labels the page renders
// for exactly that body.

test.describe("item labels are trimmed in the list", () => {
  test("a plain string item is shown without surrounding whitespace", async ({ page }) => {
    await stubItemList(page, ["  Alpha  ", "\tBeta\n"]);
    page = newSkyrampPlaywrightPage(page);
    await page.goto(`${frontendUrl}/`);
    await expectListed(page, 2);
    await expect.poll(() => itemTexts(page)).toEqual(["Alpha", "Beta"]);
    await expect(page.getByTestId("empty-state")).toBeHidden();
  });

  test("an object item is shown by its name without surrounding whitespace", async ({ page }) => {
    await stubItemList(page, [{ id: "t1", name: "  Padded name  " }]);
    page = newSkyrampPlaywrightPage(page);
    await page.goto(`${frontendUrl}/`);
    await expectListed(page, 1);
    const item = page.getByTestId("item-list").locator('[data-item-id="t1"]');
    await expect.poll(() => item.evaluate((el) => el.textContent)).toBe("Padded name");
  });

  test("an object item without a name is shown by its title without surrounding whitespace", async ({ page }) => {
    await stubItemList(page, [{ id: "t2", title: "  Titled  " }]);
    page = newSkyrampPlaywrightPage(page);
    await page.goto(`${frontendUrl}/`);
    await expectListed(page, 1);
    const item = page.getByTestId("item-list").locator('[data-item-id="t2"]');
    await expect.poll(() => item.evaluate((el) => el.textContent)).toBe("Titled");
  });

  test("a label with no surrounding whitespace keeps its inner spaces", async ({ page }) => {
    await stubItemList(page, ["Gamma  Delta", 42]);
    page = newSkyrampPlaywrightPage(page);
    await page.goto(`${frontendUrl}/`);
    await expectListed(page, 2);
    // Order is what this checks: the two labels as the API listed them.
    await expect.poll(() => itemTexts(page)).toEqual(["Gamma  Delta", "42"]);
  });

  test("object items padded with tabs and newlines are shown trimmed by name and by title", async ({ page }) => {
    await stubItemList(page, [
      { id: "t1", name: "  Padded name  " },
      { id: "t2", title: "\tTitled\n" },
    ]);
    page = newSkyrampPlaywrightPage(page);
    await page.goto(`${frontendUrl}/`);
    await expectListed(page, 2);
    const list = page.getByTestId("item-list");
    await expect.soft
      .poll(() => list.locator('[data-item-id="t1"]').evaluate((el) => el.textContent))
      .toBe("Padded name");
    await expect
      .poll(() => list.locator('[data-item-id="t2"]').evaluate((el) => el.textContent))
      .toBe("Titled");
  });
});
