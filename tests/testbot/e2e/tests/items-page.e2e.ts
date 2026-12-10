// Items page: its heading, and adding an item under it.
// Drafted with the Skyramp walk helper, then extended by hand.
import { test, expect, newSkyrampPlaywrightPage } from '@skyramp/skyramp';
import type { APIRequestContext, Page } from '@playwright/test';

function requiredUrl(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`${name} is not set: set it to the address of the app under test`);
    }
    return value.replace(/\/+$/, '');
}

const pageTimeout = 15000;

function itemsPage(page: Page) {
    return {
        heading: page.getByRole('heading', { level: 1 }),
        title: page.getByTestId('page-title'),
        count: page.getByTestId('item-count'),
        countValue: page.getByTestId('item-count-value'),
        nameInput: page.getByTestId('item-name-input'),
        addButton: page.getByRole('button', { name: 'Add' }),
        status: page.getByTestId('status'),
        list: page.getByTestId('item-list'),
        rows: page.getByTestId('item-list').getByTestId('item'),
        emptyState: page.getByTestId('empty-state'),
    };
}

async function deleteItemsNamed(request: APIRequestContext, apiUrl: string, name: string) {
    const res = await request.get(`${apiUrl}/api/items`);
    const items: Array<{ id: string; name: string }> = await res.json();
    for (const item of items.filter((i) => i.name === name)) {
        await request.delete(`${apiUrl}/api/items/${item.id}`);
    }
}

test.use({
    viewport: { width: 1280, height: 900 },
});

test('the items page heading reads exactly "Your items"', async ({ page }) => {
    const uiUrl = requiredUrl('SKYRAMP_TEST_SERVICE_URL_UI');
    page.setDefaultTimeout(pageTimeout);
    page = newSkyrampPlaywrightPage(page);
    const items = itemsPage(page);

    await page.goto(`${uiUrl}/`);

    await expect(items.heading).toHaveCount(1);
    await expect(items.title).toHaveCount(1);
    await expect(items.heading).toHaveAttribute('data-testid', 'page-title');
    await expect(items.heading).toHaveText('Your items', { useInnerText: true });
    await expect(items.title).toHaveText(/^Your items$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Items', exact: true })).toHaveCount(0);
});

test('a user adds an item on the "Your items" page and it is still there after a reload', async ({ page, request }) => {
    test.setTimeout(60000);
    const uiUrl = requiredUrl('SKYRAMP_TEST_SERVICE_URL_UI');
    const apiUrl = requiredUrl('SKYRAMP_TEST_SERVICE_URL_API');
    const name = `journey-item-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
    page.setDefaultTimeout(pageTimeout);
    page = newSkyrampPlaywrightPage(page);
    const items = itemsPage(page);
    let before = NaN;

    try {
        await test.step('1. open the items page', async () => {
            await page.goto(`${uiUrl}/`);
            await expect.soft(items.title).toHaveText(/^Your items$/);
            await expect.soft(page.getByRole('heading', { level: 1, name: 'Your items', exact: true })).toHaveCount(1);
            await expect(items.count).toHaveAttribute('data-state', 'ok');
            await expect.soft(items.count).toHaveText(/^Total items: \d+$/);
            await expect.soft(items.list).toContainText('skyramp-health-seed');
            before = Number(await items.countValue.textContent());
        });

        await test.step('2. add a uniquely named item', async () => {
            await items.nameInput.fill(name);
            const posted = page.waitForRequest((r) => r.method() === 'POST' && r.url().endsWith('/api/items'));
            await items.addButton.click();
            expect.soft((await posted).postDataJSON()).toEqual({ name });
            await expect.soft(items.status).toHaveAttribute('data-state', 'ok');
            await expect.soft(items.status).toHaveText(`Added "${name}"`);
            await expect.soft(items.rows.filter({ hasText: name })).toHaveCount(1);
            await expect.soft(items.countValue).toHaveText(String(before + 1));
        });

        await test.step('3. reload the page', async () => {
            await page.goto(`${uiUrl}/`);
            await expect.soft(items.title).toHaveText(/^Your items$/);
            await expect.soft(page.getByRole('heading', { level: 1, name: 'Your items', exact: true })).toHaveCount(1);
            await expect.soft(items.count).toHaveText(`Total items: ${before + 1}`);
            await expect.soft(items.rows.filter({ hasText: 'skyramp-health-seed' })).toHaveCount(1);
            await expect.soft(items.rows.filter({ hasText: name })).toHaveCount(1);
            await expect.soft(items.list).toHaveAttribute('data-count', String(await items.rows.count()));
            await expect.soft(items.emptyState).toBeHidden();
        });
    } finally {
        await deleteItemsNamed(request, apiUrl, name);
    }
});
