import {test, expect} from '../../fixtures/test-fixtures';
test.use({storageState: { cookies: [], origins: [] }});
// thisfile starts logged out

test.describe('Login', () => {
    test('standard user can login', async ({loginPage, credentials, page}) => {
        await loginPage.login(credentials.username, credentials.password);        
        await expect(page).toHaveURL('https://www.saucedemo.com/inventory.html');

    });

    test('locked_out user sees an error', async ({loginPage, page}) => {
       
        await loginPage.login('locked_out_user', 'secret_sauce');
        await loginPage.expectErrorMessage('Epic sadface: Sorry, this user has been locked out.');
        await expect(page).not.toHaveURL('/inventory.html');
    });
}); 