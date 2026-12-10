// Items page: the heading reads "Your items", on load, after adding an item and after a reload.
// Drafted with the Skyramp walk helper, then fitted to this package.
import {
  test,
  expect,
  checkRequestPayload,
  newSkyrampPlaywrightPage,
} from '@skyramp/skyramp';
import type { APIRequestContext, Page } from '@playwright/test';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set: it must give the address of the app under test`);
  return value.replace(/\/+$/, '');
}

const uiUrl = requireEnv('SKYRAMP_TEST_SERVICE_URL_UI');
const apiUrl = requireEnv('SKYRAMP_TEST_SERVICE_URL_API');

// The heading and journey tests add items and the journey checks the total, so they run one at a time.
test.describe.configure({ mode: 'serial' });

test.use({ viewport: { width: 1280, height: 900 } });

const createdNames: string[] = [];

function uniqueName(prefix: string): string {
  const name = `${prefix} ${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  createdNames.push(name);
  return name;
}

async function deleteCreatedItems(request: APIRequestContext) {
  const res = await request.get(`${apiUrl}/api/items`);
  const items: Array<{ id: string | number; name: string }> = await res.json();
  for (const item of items.filter((i) => createdNames.includes(i.name))) {
    await request.delete(`${apiUrl}/api/items/${item.id}`);
  }
  createdNames.length = 0;
}

test.afterEach(async ({ request }) => {
  await deleteCreatedItems(request);
});

async function apiItemCount(request: APIRequestContext): Promise<number> {
  const res = await request.get(`${apiUrl}/api/items/count`);
  expect(res.status()).toBe(200);
  return (await res.json()).count;
}

function itemsPage(page: Page) {
  return {
    title: page.getByTestId('page-title'),
    heading: page.getByRole('heading', { level: 1 }),
    countValue: page.getByTestId('item-count-value'),
    rows: page.getByTestId('item-list').getByTestId('item'),
    nameInput: page.getByPlaceholder('Item name'),
    addButton: page.getByRole('button', { name: 'Add' }),
    status: page.getByTestId('status'),
    emptyState: page.getByTestId('empty-state'),
  };
}

// Adds an item through the form and checks the POST carried the typed name.
async function addItem(page: Page, name: string) {
  const items = itemsPage(page);
  await items.nameInput.fill(name);
  await expect(items.nameInput).toHaveValue(name);
  const responsePromise = page.waitForResponse(
    (r) => r.url().endsWith('/api/items') && r.request().method() === 'POST',
  );
  await items.addButton.click();
  const response = await responsePromise;
  checkRequestPayload(response.request().postDataJSON(), { name });
  expect(response.status()).toBe(201);
}

test('heading reads exactly "Your items" when the page opens', async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const items = itemsPage(page);
  await page.goto(`${uiUrl}/`);
  await expect(items.title).toHaveText('Your items');
  // It is the page's only level-1 heading, and the old "Items" heading is gone.
  await expect(items.heading).toHaveCount(1);
  await expect(items.heading).toHaveText('Your items');
  await expect(page.getByRole('heading', { level: 1, name: 'Items', exact: true })).toHaveCount(0);
});

test('heading still reads "Your items" after the list loads, an item is added and the page reloads', async ({ page }) => {
  page = newSkyrampPlaywrightPage(page);
  const items = itemsPage(page);
  const name = uniqueName('Heading item');

  await page.goto(`${uiUrl}/`);
  // The page script has loaded the list once the status line clears.
  await expect(items.status).toHaveText('');
  await expect(items.countValue).toHaveText(/^\d+$/);
  await expect(items.title).toHaveText('Your items');

  await addItem(page, name);
  await expect(items.status).toHaveText(`Added "${name}"`);
  await expect(items.rows.filter({ hasText: name })).toHaveCount(1);
  await expect(items.title).toHaveText('Your items');

  await page.goto(`${uiUrl}/`);
  await expect(items.rows.filter({ hasText: name })).toHaveCount(1);
  await expect(items.title).toHaveText('Your items');
});

test('user opens the items page, adds an item and still sees it after a reload', async ({ page, request }) => {
  page = newSkyrampPlaywrightPage(page);
  const items = itemsPage(page);
  const name = uniqueName('Journey item');
  let n = 0;
  let before: string[] = [];

  await test.step('1. open the app at /', async () => {
    n = await apiItemCount(request);
    await page.goto(`${uiUrl}/`);
    await expect.soft(items.title).toHaveText('Your items');
    await expect.soft(items.countValue).toHaveText(String(n));
    await expect.soft(items.rows).toHaveCount(n);
    before = await items.rows.allTextContents();
  });

  await test.step('2. type a unique item name', async () => {
    await items.nameInput.fill(name);
    await expect.soft(items.nameInput).toHaveValue(name);
  });

  await test.step('3. click Add', async () => {
    const responsePromise = page.waitForResponse(
      (r) => r.url().endsWith('/api/items') && r.request().method() === 'POST',
    );
    await items.addButton.click();
    const response = await responsePromise;
    checkRequestPayload(response.request().postDataJSON(), { name });
    await expect.soft(items.status).toHaveText(`Added "${name}"`);
    await expect.soft(items.rows).toHaveCount(n + 1);
    // The new item is appended last, below the earlier items.
    await expect.soft(items.rows).toHaveText([...before, name]);
    await expect.soft(items.countValue).toHaveText(String(n + 1));
    await expect.soft(items.nameInput).toHaveValue('');
    await expect.soft(items.title).toHaveText('Your items');
  });

  await test.step('4. reload the page', async () => {
    await page.goto(`${uiUrl}/`);
    await expect.soft(items.title).toHaveText('Your items');
    await expect.soft(page.getByRole('heading', { level: 1, name: 'Items', exact: true })).toHaveCount(0);
    await expect.soft(items.countValue).toHaveText(String(n + 1));
    await expect.soft(items.rows).toHaveCount(n + 1);
    await expect.soft(items.rows.filter({ hasText: name })).toHaveCount(1);
    // Every earlier item is unchanged, in its place above the new one.
    await expect.soft(items.rows).toHaveText([...before, name]);
    await expect.soft(items.emptyState).toBeHidden();
    await expect.soft(items.status).toHaveText('');
  });
});
