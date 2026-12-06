import {test as base, expect} from '@playwright/test';
import {LoginPage} from '../pages/LoginPage';

type Credentials = { username: string; password:string};

//Describe the fixture you are adding
type myFixtures = {
    loginPage: LoginPage;
    credentials: Credentials;
};

//Extend the base test with your fixtures
export const test = base.extend<myFixtures>({
    credentials: async ({}, use) => {
        await use({ 
            username: process.env.SAUCE_USERNAME ?? 'standard_user', 
            password: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
    });
},

loginPage: async ({page},use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
},
});

export {expect};