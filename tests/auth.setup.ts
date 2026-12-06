import {test as setup, expect} from '@playwright/test';

export const STORAGE_STATE = '.auth/user.json';

setup('login and save storage state', async ({page}) => {
    await page.goto('/');

    await page.getByPlaceholder('Username').fill(process.env.SAUCE_USERNAME ?? 'standard_user');
    await page.getByPlaceholder('Password').fill(process.env.SAUCE_PASSWORD ?? 'secret_sauce');
    await page.getByTestId('login-button').click();
    
    await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');

    await page.context().storageState({path: STORAGE_STATE});

});