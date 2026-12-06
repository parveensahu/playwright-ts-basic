// Steps to create playwright using Typescript project from scratch





1. Create a project from scratch:

mkdir my-first-playwright
cd my-first-playwright
npm init playwright@latest

The installer asks a few questions. Answer:
•	TypeScript or JavaScript? TypeScript
•	Where to put your tests? tests
•	Add a GitHub Actions workflow? Yes
•	Install Playwright browsers? Yes



2\. Do add git origin and make connection with github account

git init

git add .

git commit -m “Initial commit: Playwright TypeScript setup“

git remote add origin https://github.com/parveensahu/playwright-ts-basic.git


3\. **package.json** is what to buy (shopping list - dependencies), **package-lock.json** is exactly what was bought (so you avoid "it works on my machine" problems), **playwright.config.ts (ruleBook)** is how the robot behaves, **tests/** (mission) is what the robot does, **tsconfig.json( the language directory)** helps your editor understand the code, and **playwright.yml** (the night-shift guard) has GitHub repeat all of it on every push.


# The story of your Playwright framework

Imagine you're hiring a **robot tester**. Its job is to open a website, click around like a real user, and report whether everything works. Each file in your project plays one part in getting that robot hired, trained and working on its own.

## Chapter 1: What has happened so far




1. **You created the project** by running Playwright's setup command (`npm init playwright`). It produced most of the files below and one sample test.
2. **We pushed it to GitHub.** `git init` turned the folder into a git repository, `git commit` saved a snapshot, and `git push` uploaded it to github.com/parveensahu/playwright-ts-basic. Along the way you saw two common errors: running git commands before `git init`, and `git remote add` without the name `origin`.
3. **We fixed the red errors in the editor.** VS Code didn't recognise `process`, so you added `tsconfig.json`, which tells the editor to load the Node.js and Playwright type definitions.

Now let's meet the cast.

## Chapter 2: The cast

### 📋 `package.json`: the shopping list

Before the robot can work, you need to buy its parts. `package.json` is the shopping list:

```javascript
"devDependencies": {
  "@playwright/test": "^1.65.2",
  "@types/node": "^26.6.11"
}
```

* `@playwright/test` is the robot itself: the test runner plus browser automation.
* `@types/node` is a dictionary that teaches TypeScript Node.js words like `process`.
* The `^` means "this version or any newer compatible one" (1.65.2, 1.66, 1.70 are fine; 2.0 is not).
* "dev" dependencies are tools for *building and testing*, not code you ship to users.

When you run `npm install`, npm reads this list and goes shopping.

### 🧾 `package-lock.json`: the exact receipt

The shopping list says "around version 1.65". The receipt records exactly what was bought: `@playwright/test` **1.65.2**, `playwright-core` **1.65.2**, `undici-types` at a specific version, and so on, including the parts *those* packages needed.

**Why it matters:** your teammate, or GitHub, gets the exact same versions you have, so you avoid "it works on my machine" problems. **You never edit this file by hand.** npm maintains it.

### 🏪 `node_modules/`: the warehouse

This folder holds the purchased packages themselves. It's large and can always be rebuilt from the receipt, so it never goes to GitHub.

### 🚫 `.gitignore`: the "do not pack" list

When you push to GitHub, git checks this list and leaves these out:

* `node_modules/` (rebuildable, too large)
* `test-results/`, `playwright-report/` (outputs from each run, different every time)
* `playwright/.auth/` (saved login sessions, which can contain secrets)

### 📖 `playwright.config.ts`: the robot's rulebook

The robot is bought. Now it needs rules, and this file holds all of them:

| Setting | Plain English |
|----|----|
| `testDir: './tests'` | "Your missions are in the `tests` folder." |
| `fullyParallel: true` | "Run several tests at the same time to finish faster." |
| `forbidOnly: !!process.env.CI` | "On GitHub, fail if someone left a `test.only` behind." (`test.only` would quietly skip every other test.) |
| `retries: process.env.CI ? 2 : 0` | "On GitHub, retry a failing test up to 2 times. Locally, fail immediately so I see it." |
| `workers: process.env.CI ? 1 : undefined` | "On GitHub, one test at a time. Locally, use as many as my CPU allows." |
| `reporter: 'html'` | "Write a nice HTML report when you're done." |
| `trace: 'on-first-retry'` | "If a test fails and gets retried, record everything: screenshots, network calls, DOM. Like a black-box flight recorder." |
| `projects: chromium, firefox, webkit` | "Run every test in **Chrome**, **Firefox** and **Safari**'s engine." |

`process.env.CI` is how the rulebook knows where it's running. GitHub sets a variable called `CI=true`; your Mac doesn't. That one check gives you a strict mode for GitHub and a relaxed mode for your own machine.

Your project has **2 tests × 3 browsers = 6 test runs** each time.

### 🎯 `tests/example.spec.ts`: the missions

This is what the robot actually does:

```javascript
test('get started link', async ({ page }) => {
  await page.goto('https://playwright.dev/');                       // open the site
  await page.getByRole('link', { name: 'Get started' }).click();   // click like a user
  await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible(); // check
});
```

Every test follows the same pattern: **go somewhere → do something → check the result.** The `{ page }` is a fresh browser tab that Playwright gives each test. `await` means "wait for this step to finish before doing the next."

### 🗣️ `tsconfig.json`: the language dictionary

Your tests are written in **TypeScript**, which is JavaScript plus *types* (labels that say "this is a string, this is a page"). Types let VS Code catch mistakes before you run anything.

TypeScript only knows the words you teach it. Before this file existed, it saw `process` and said "never heard of it." Now:

```javascript
"types": ["node", "@playwright/test"]
```

means "know all of Node.js's words and all of Playwright's words." `strict: true` asks TypeScript to be a careful checker, and `include: ["**/*.ts"]` means "check every `.ts` file in the project."

**Key point:** this file mostly helps the *editor*. Playwright can run your tests even without it. It's what makes VS Code smart instead of covered in red lines.

### 🤖 `.github/workflows/playwright.yml`: the night-shift guard

This is the cleverest part. It's a set of instructions for **GitHub's computers**, not yours.

```javascript
on:
  push:          branches: [ main, master ]
  pull_request:  branches: [ main, master ]
```

This says "whenever someone pushes code or opens a pull request, wake up." Then, on a fresh Ubuntu machine, the guard follows these steps:




1. `actions/checkout` downloads your code from GitHub.
2. `actions/setup-node` installs Node.js (`lts/*` means the latest long-term support version).
3. `npm ci` installs packages **exactly from the receipt** (`package-lock.json`). It's stricter than `npm install`: if the list and the receipt disagree, it fails instead of guessing.
4. `npx playwright install --with-deps` downloads the three browsers and the Linux libraries they need.
5. `npx playwright test` runs the robot. `CI=true` is set here, so the strict rules apply.
6. `actions/upload-artifact` saves the HTML report for 30 days so you can download it. `if: !cancelled()` means it saves the report **even if tests failed**, which is exactly when you need it.



4\. **Folder structure:**

playwright-ts-basic/
├─ playwright.config.ts
├─ tsconfig.json
├─ .env.example
├─ pages/
│  ├─ LoginPage.ts
│  ├─ InventoryPage.ts
│  ├─ CartPage.ts
│  └─ CheckoutPage.ts
├─ fixtures/
│  ├─ test-fixtures.ts
│  └─ api-fixtures.ts
├─ utils/schema-validator.ts
├─ schemas/booking.schema.json
├─ test-data/
│  ├─ login-data.json
│  └─ sample-upload.txt
└─ tests/
├─ auth.setup.ts
├─ ui/   (one spec file per concept)
└─ api/booking.api.spec.ts



5\. **Goal:** write a test with no framework at all, so you see the basic shape. You will improve it in later steps.

First, delete the sample: `tests/example.spec.ts` (and the `tests-examples` folder if you have one).

Create `tests/sauce-login.spec.ts`:

import { test, expect } from '@playwright/test';

// test(name, async function). { page } is a FIXTURE: a fresh browser tab for this test.
test('standard_user can log in', async ({ page }) => {
// Every browser action is async -> always await it
await page.goto('<https://www.saucedemo.com/>');

// Locate by placeholder text, then type
await page.getByPlaceholder('Username').fill('standard_user');
await page.getByPlaceholder('Password').fill('secret_sauce');

// Locate by ROLE + accessible name (the recommended way)
await page.getByRole('button', { name: 'Login' }).click();

// Web-first assertions: they RETRY until true (default 5s)
await expect(page).toHaveURL(/inventory/);
await expect(page.getByText('Products')).toBeVisible();
});

test('locked_out_user sees an error', async ({ page }) => {
await page.goto('<https://www.saucedemo.com/>');
await page.getByPlaceholder('Username').fill('locked_out_user');
await page.getByPlaceholder('Password').fill('secret_sauce');
await page.getByRole('button', { name: 'Login' }).click();

// The real text is "Epic sadface: Sorry, this user has been locked out."
// toContainText = partial match, toHaveText = full match
await expect(page.locator('\[data-test="error"\]')).toContainText('Sorry, this user has been locked out.');
await expect(page).not.toHaveURL(/inventory/);   // .not flips any assertion
});

npx playwright test sauce-login --project=chromium --headed



6\. Configure the project

**Goal:** stop repeating the full URL, run only Chrome while learning, use SauceDemo's `data-test` attributes, and turn on traces.

Replace the whole content of `playwright.config.ts` with:


import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
testDir: './tests',

fullyParallel: true,                     // tests inside one file also run in parallel
forbidOnly: !![process.env.CI](http://process.env.CI),            // fail on CI if someone left test.only
retries: [process.env.CI](http://process.env.CI) ? 2 : 1,         // public site can be slow -> 1 retry locally
workers: [process.env.CI](http://process.env.CI) ? 2 : undefined, // undefined = half your CPU cores

timeout: 45_000,                         // max time for ONE test
expect: { timeout: 7_000 },              // max time for ONE assertion to become true

reporter: \[\['html', { open: 'never' }\], \['list'\]\],

use: {
baseURL: '<https://www.saucedemo.com>',  // now page.goto('/') is enough
testIdAttribute: 'data-test',          // getByTestId('username') -> \[data-test="username"\]
trace: 'on-first-retry',               // record a trace when a test is retried
screenshot: 'only-on-failure',
video: 'retain-on-failure',
},

projects: \[
{ name: 'chromium', use: { ...devices\['Desktop Chrome'\] } },
\],
});




7\. Now update `tests/sauce-login.spec.ts` to use the new config. Change these lines in both tests:

await page.goto('/');                                         // was the full URL
await page.getByTestId('username').fill('standard_user');     // was getByPlaceholder
await page.getByTestId('password').fill('secret_sauce');
// ...
await expect(page.getByTestId('title')).toHaveText('Products');   // more precise than getByText
await expect(page.getByTestId('error')).toContainText('Sorry, this user has been locked out.');


Also create `tsconfig.json` in the project root (so VS Code understands JSON imports later):

{
"compilerOptions": {
"target": "ES2022",
"module": "preserve",
"moduleResolution": "bundler",
"strict": true,
"esModuleInterop": true,
"resolveJsonModule": true,
"skipLibCheck": true,
"noEmit": true,
"types": \["node"\]
},
"include": \["\*\*/\*.ts"\]
}


npx playwright test
npx playwright show-report

**Expected:** `2 passed`, now only in chromium.


## 8. Page Object Model (POM)

**Goal:** move locators and actions out of the test into classes. If the UI changes, you fix one file instead of every test.

Create `pages/LoginPage.ts`:


import { type Page, type Locator, expect } from '@playwright/test';

export class LoginPage {
readonly page: Page;
readonly usernameInput: Locator;
readonly passwordInput: Locator;
readonly loginButton: Locator;
readonly errorMessage: Locator;

constructor(page: Page) {
this.page = page;
// Locators are created once here. They are LAZY: nothing is searched until used.
this.usernameInput = page.getByTestId('username');
this.passwordInput = page.getByTestId('password');
this.loginButton = page.getByRole('button', { name: 'Login' });
this.errorMessage = page.getByTestId('error');
}

async goto() {
await this.page.goto('/');
}

async login(username: string, password: string) {
await this.usernameInput.fill(username);
await this.passwordInput.fill(password);
await this.loginButton.click();
}

async expectError(text: string | RegExp) {
await expect(this.errorMessage).toContainText(text);
}
}

Create `pages/InventoryPage.ts` (a small version for now; you will grow it in Step 7):

```typescript
import { type Page, type Locator } from '@playwright/test';

export class InventoryPage {
  readonly page: Page;
  readonly title: Locator;
  readonly items: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByTestId('title');            // "Products"
    this.items = page.getByTestId('inventory-item');   // the 6 product cards
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
  }

  async goto() {
    await this.page.goto('/inventory.html');
  }

  async logout() {
    await this.menuButton.click();
    await this.logoutLink.click();
  }
```



Now make a folder `tests/ui/`, delete `tests/sauce-login.spec.ts`, and create `tests/ui/01-login.spec.ts`:

```javascript
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { InventoryPage } from '../../pages/InventoryPage';

test.describe('Login', () => {
  test('standard_user lands on Products', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('locked_out_user sees an error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('locked_out_user', 'secret_sauce');
    await loginPage.expectError('Sorry, this user has been locked out.');
  });

  test('logout returns to the login page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
```

**Run:** `npx playwright test` → **Expected:** `3 passed`.

**Interview line:** *"A page object holds a page's locators as readonly fields and its actions as methods. I keep most assertions in tests so the page objects stay reusable."*

## Step 5 — Custom fixtures

**Goal:** stop writing `new LoginPage(page)` in every test. A fixture builds the object and hands it to the test by name.

Create `fixtures/test-fixtures.ts`:

```javascript
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

type Credentials = { username: string; password: string };

// 1. Describe the fixtures you're adding
type MyFixtures = {
  credentials: Credentials;
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
};

// 2. Extend the base test
export const test = base.extend<MyFixtures>({
  credentials: async ({}, use) => {
    await use({
      username: process.env.SAUCE_USERNAME ?? 'standard_user',
      password: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
    });
  },

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();   // SETUP: runs before the test
    await use(loginPage);     // the TEST runs here
    // TEARDOWN: anything here runs after the test
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
});

export { expect };
```

Rewrite `tests/ui/01-login.spec.ts`. Notice the import now comes from YOUR fixtures file:

```javascript
import { test, expect } from '../../fixtures/test-fixtures';

test.describe('Login', () => {
  test('standard_user lands on Products', async ({ loginPage, inventoryPage, credentials, page }) => {
    // loginPage fixture already opened the login page
    await loginPage.login(credentials.username, credentials.password);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('locked_out_user sees an error', async ({ loginPage }) => {
    await loginPage.login('locked_out_user', 'secret_sauce');
    await loginPage.expectError('Sorry, this user has been locked out.');
  });

  test('logout returns to the login page', async ({ loginPage, inventoryPage, credentials }) => {
    await loginPage.login(credentials.username, credentials.password);
    await inventoryPage.logout();
    await expect(loginPage.loginButton).toBeVisible();
  });
});
```

**Run:** `npx playwright test` → **Expected:** `3 passed`.

**Interview line:** *"Fixtures give tests ready-made objects by name. They're lazy, reusable across files, keep setup and teardown together around* `use()`, and can be test-scoped or worker-scoped. They're better than repeating beforeEach in every file."

## Step 6 — Log in once: setup project + storageState

**Goal:** log in ONE time, save the session to a file, and start every other test already logged in.

Create `tests/auth.setup.ts`:

```javascript
import { test as setup, expect } from '@playwright/test';

export const STORAGE_STATE = '.auth/standard_user.json';

setup('log in as standard_user', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  // Be sure login finished BEFORE saving
  await expect(page.getByTestId('title')).toHaveText('Products');

  // Saves cookies + localStorage to a JSON file
  await page.context().storageState({ path: STORAGE_STATE });
});
```

In `playwright.config.ts`, replace the `projects` array with:

```javascript
  projects: [
    // 1) runs auth.setup.ts first
    { name: 'setup', testMatch: /.*\.setup\.ts/ },

    // 2) UI tests, already logged in
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/standard_user.json' },
      dependencies: ['setup'],   // setup always runs before this project
    },
  ],
```

Add `.auth/` to `.gitignore`, because it holds a real session.

The login tests must start LOGGED OUT, so add this line in `tests/ui/01-login.spec.ts`, right after the import:

```javascript
test.use({ storageState: { cookies: [], origins: [] } });   // this file starts logged out
```

Add one more test to the same file:

```javascript
  test('opening /inventory.html while logged out shows an error', async ({ page }) => {
    await page.goto('/inventory.html');
    await expect(page.getByTestId('error')).toContainText("You can only access '/inventory.html' when you are logged in.");
  });
```

**Run:** `npx playwright test` → **Expected:** `5 passed` (1 setup + 4 login). Open `.auth/standard_user.json` and find the `session-username` cookie: that cookie is the whole login.

**Interview line:** *"A setup project logs in once and saves storageState. The UI project depends on it and loads that file, so tests skip the login UI. Tests that need a logged-out start override it with an empty state."*

## Step 7 — Read all products, find a price, sort

**Goal:** the "web table" task. SauceDemo shows cards instead of a `<table>`, but the technique is the same: locate all rows, loop over them, read the cells.

Replace `pages/InventoryPage.ts` with the full version:

```javascript
import { type Page, type Locator } from '@playwright/test';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly page: Page;
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly sortDropdown: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
  }

  async goto() {
    await this.page.goto('/inventory.html');
  }

  /** One product card, found by its exact name (filter with a child locator) */
  itemCard(productName: string) {
    return this.items.filter({ has: this.page.getByText(productName, { exact: true }) });
  }

  async priceOf(productName: string): Promise<number> {
    const text = await this.itemCard(productName).getByTestId('inventory-item-price').innerText();
    return Number(text.replace('$', ''));   // "$29.99" -> 29.99
  }

  async addToCart(productName: string) {
    await this.itemCard(productName).getByRole('button', { name: 'Add to cart' }).click();
  }

  async sortBy(option: SortOption) {
    await this.sortDropdown.selectOption(option);   // <select> -> selectOption
  }

  async allNames(): Promise<string[]> {
    return this.itemNames.allInnerTexts();
  }

  async allPrices(): Promise<number[]> {
    return (await this.itemPrices.allInnerTexts()).map((t) => Number(t.replace('$', '')));
  }

  /** Read every card into an object, like reading every row of a table */
  async readAll() {
    const products: { name: string; price: number }[] = [];
    for (const card of await this.items.all()) {
      products.push({
        name: await card.getByTestId('inventory-item-name').innerText(),
        price: Number((await card.getByTestId('inventory-item-price').innerText()).replace('$', '')),
      });
    }
    return products;
  }

  async logout() {
    await this.menuButton.click();
    await this.logoutLink.click();
  }
}
```

Create `tests/ui/02-products.spec.ts` (no login code needed: storageState does it):

```javascript
import { test, expect } from '../../fixtures/test-fixtures';

test.describe('Products list', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await expect(inventoryPage.items).toHaveCount(6);   // wait until the list is there
  });

  test('read every product and find the price of one', async ({ inventoryPage }) => {
    // Way 1: read all into an array, then search it
    const products = await inventoryPage.readAll();
    console.table(products);
    const jacket = products.find((p) => p.name === 'Sauce Labs Fleece Jacket');
    expect(jacket?.price).toBe(49.99);

    // Way 2: go straight to one card
    await expect(inventoryPage.itemCard('Sauce Labs Backpack').getByTestId('inventory-item-price')).toHaveText('$29.99');
    expect(await inventoryPage.priceOf('Sauce Labs Onesie')).toBe(7.99);
  });

  test('sort by price low to high', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    await expect(inventoryPage.sortDropdown).toHaveValue('lohi');

    const prices = await inventoryPage.allPrices();
    // Compare with a sorted COPY ([...prices]) so the original isn't changed
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sort by price high to low', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    await expect(inventoryPage.itemNames.first()).toHaveText('Sauce Labs Fleece Jacket');
    const prices = await inventoryPage.allPrices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('sort by name Z to A, then A to Z', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('za');
    const za = await inventoryPage.allNames();
    expect(za).toEqual([...za].sort((a, b) => b.localeCompare(a)));

    await inventoryPage.sortBy('az');
    const az = await inventoryPage.allNames();
    expect(az).toEqual([...az].sort((a, b) => a.localeCompare(b)));
  });
});
```

**Run:** `npx playwright test 02-products --headed` → **Expected:** `5 passed` (setup + 4).

**Interview line:** *"I get all rows with one locator, loop with* `.all()` or read a column with `allInnerTexts()`, convert to numbers, and compare against a sorted copy. To find one row I use `filter({ has: ... })`."

## Step 8 — Cart and checkout (end-to-end flow)

**Goal:** a real business flow across several pages, using more page objects.

Create `pages/CartPage.ts`:

```javascript
import { type Page, type Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly title: Locator;
  readonly items: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByTestId('title');              // "Your Cart"
    this.items = page.getByTestId('inventory-item');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async itemNames(): Promise<string[]> {
    return this.items.getByTestId('inventory-item-name').allInnerTexts();
  }

  async checkout() {
    await this.checkoutButton.click();
  }
}
```

Create `pages/CheckoutPage.ts`:

```javascript
import { type Page, type Locator } from '@playwright/test';

export class CheckoutPage {
  readonly page: Page;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;
  readonly itemTotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;
  readonly generatePdfButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.errorMessage = page.getByTestId('error');
    this.itemTotal = page.getByTestId('subtotal-label');   // "Item total: $39.98"
    this.tax = page.getByTestId('tax-label');               // "Tax: $3.20"
    this.total = page.getByTestId('total-label');           // "Total: $43.18"
    this.finishButton = page.getByTestId('finish');
    this.completeHeader = page.getByTestId('complete-header');
    this.generatePdfButton = page.getByTestId('generate-pdf-order');
  }

  async fillInformation(first: string, last: string, zip: string) {
    await this.firstName.fill(first);
    await this.lastName.fill(last);
    await this.postalCode.fill(zip);
    await this.continueButton.click();
  }

  /** "Total: $43.18" -> 43.18 */
  static money(text: string): number {
    return Number(text.replace(/[^0-9.]/g, ''));
  }
}
```

Add both to `fixtures/test-fixtures.ts`: import them, add `cartPage: CartPage; checkoutPage: CheckoutPage;` to `MyFixtures`, and add these two fixtures inside `base.extend({ ... })`:

```javascript
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
```

Create `tests/ui/03-checkout.spec.ts`:

```javascript
import { test, expect } from '../../fixtures/test-fixtures';
import { CheckoutPage } from '../../pages/CheckoutPage';

test('buy two items and verify the totals', async ({ inventoryPage, cartPage, checkoutPage, page }) => {
  await inventoryPage.goto();
  await inventoryPage.addToCart('Sauce Labs Backpack');     // $29.99
  await inventoryPage.addToCart('Sauce Labs Bike Light');   // $9.99
  await expect(inventoryPage.cartBadge).toHaveText('2');

  await inventoryPage.cartLink.click();
  await expect(cartPage.title).toHaveText('Your Cart');
  expect(await cartPage.itemNames()).toEqual(['Sauce Labs Backpack', 'Sauce Labs Bike Light']);

  await cartPage.checkout();
  await checkoutPage.fillInformation('Asha', 'Verma', '122001');
  await expect(page).toHaveURL(/checkout-step-two/);

  const itemTotal = CheckoutPage.money(await checkoutPage.itemTotal.innerText());
  const tax = CheckoutPage.money(await checkoutPage.tax.innerText());
  const total = CheckoutPage.money(await checkoutPage.total.innerText());
  expect(itemTotal).toBeCloseTo(29.99 + 9.99, 2);   // toBeCloseTo: safe for decimals
  expect(total).toBeCloseTo(itemTotal + tax, 2);

  await checkoutPage.finishButton.click();
  await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
});

test('checkout without postal code shows an error', async ({ inventoryPage, cartPage, checkoutPage }) => {
  await inventoryPage.goto();
  await inventoryPage.addToCart('Sauce Labs Onesie');
  await inventoryPage.cartLink.click();
  await cartPage.checkout();
  await checkoutPage.fillInformation('Asha', 'Verma', '');
  await expect(checkoutPage.errorMessage).toContainText('Postal Code is required');
});
```

**Run:** `npx playwright test 03-checkout --headed` → **Expected:** `3 passed`.

**Interview line:** *"Why* `toBeCloseTo`? Decimal math in JavaScript isn't exact (0.1 + 0.2 isn't 0.3), so I compare money with a precision."

## Step 9 — New tab

**Goal:** the footer LinkedIn and X links open new tabs. Learn the "start listening before clicking" rule.

Create `tests/ui/04-new-tab.spec.ts`:

```javascript
import { test, expect } from '../../fixtures/test-fixtures';

test('LinkedIn opens in a new tab; close it and return', async ({ inventoryPage, page, context }) => {
  await inventoryPage.goto();
  const linkedIn = page.getByRole('link', { name: 'LinkedIn' });
  await expect(linkedIn).toHaveAttribute('target', '_blank');

  // 1. start waiting for the new page   2. click   3. get the page
  const newPagePromise = context.waitForEvent('page');
  await linkedIn.click();
  const newTab = await newPagePromise;
  await newTab.waitForLoadState('domcontentloaded');

  // Third-party site: assert URL (stable), not title (changes, login walls)
  await expect(newTab).toHaveURL(/linkedin\.com/);
  expect(context.pages()).toHaveLength(2);

  await newTab.close();

  // No "switchTo" in Playwright: the original page object still works
  await page.bringToFront();
  await expect(inventoryPage.title).toHaveText('Products');
  expect(context.pages()).toHaveLength(1);
});

test('X link with Promise.all + popup event', async ({ inventoryPage, page }) => {
  await inventoryPage.goto();
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByTestId('social-x').click(),
  ]);
  await expect(popup).toHaveURL(/x\.com|twitter\.com/);
  await popup.close();
});
```

**Run:** `npx playwright test 04-new-tab --headed` → **Expected:** `3 passed`.

**Interview line:** *"I store the* `waitForEvent('page')` promise before clicking to avoid a race. Each tab is its own Page object, so switching back just means using the original page variable."

## Step 10 — Data-driven tests

**Goal:** one test body, many data rows from a JSON file, giving one separate test per row.

Create `test-data/login-data.json`:

```javascript
[
  { "case": "standard user", "username": "standard_user", "password": "secret_sauce", "expected": "success" },
  { "case": "problem user", "username": "problem_user", "password": "secret_sauce", "expected": "success" },
  { "case": "performance glitch user (slow)", "username": "performance_glitch_user", "password": "secret_sauce", "expected": "success" },
  { "case": "error user", "username": "error_user", "password": "secret_sauce", "expected": "success" },
  { "case": "visual user", "username": "visual_user", "password": "secret_sauce", "expected": "success" },
  { "case": "locked out user", "username": "locked_out_user", "password": "secret_sauce", "expected": "Sorry, this user has been locked out." },
  { "case": "wrong password", "username": "standard_user", "password": "wrong", "expected": "Username and password do not match any user in this service" },
  { "case": "empty username", "username": "", "password": "secret_sauce", "expected": "Username is required" },
  { "case": "empty password", "username": "standard_user", "password": "", "expected": "Password is required" }
]
```

Create `tests/ui/05-data-driven.spec.ts`:

```javascript
import { test, expect } from '../../fixtures/test-fixtures';
import loginData from '../../test-data/login-data.json';

test.use({ storageState: { cookies: [], origins: [] } });   // start logged out

// The loop runs when Playwright LOADS the file -> creates 9 independent tests.
// Titles must be unique, so the case name goes in the title.
for (const data of loginData) {
  const isPositive = data.expected === 'success';

  test(`login: ${data.case}`, { tag: isPositive ? '@smoke' : '@negative' }, async ({ loginPage, page }) => {
    await loginPage.login(data.username, data.password);

    if (isPositive) {
      // performance_glitch_user is slow on purpose -> longer timeout for this assertion
      await expect(page).toHaveURL(/inventory\.html/, { timeout: 15_000 });
      await expect(page.getByTestId('title')).toHaveText('Products');
    } else {
      await loginPage.expectError(data.expected);
    }
  });
}
```

**Run:**

```javascript
npx playwright test 05-data-driven          # 10 passed (setup + 9)
npx playwright test --grep @smoke           # only the positive ones
npx playwright test --grep @negative
```

**Interview line:** *"I loop over a JSON array at file level so each row becomes its own test, with its own name, running in parallel and shown separately in the report. Tags let me run subsets like @smoke."*

## Step 11 — Upload and download

**Goal:** handle files. SauceDemo has a real download (the order PDF) but no upload, so the upload part uses the classic practice page **the-internet.herokuapp.com/upload**.

Create `test-data/sample-upload.txt` with any one line of text in it.

Create `tests/ui/06-upload-download.spec.ts`:

```javascript
import { test, expect } from '../../fixtures/test-fixtures';
import fs from 'fs';
import path from 'path';

test('download the order PDF receipt', async ({ inventoryPage, cartPage, checkoutPage, page }, testInfo) => {
  // place a quick order
  await inventoryPage.goto();
  await inventoryPage.addToCart('Sauce Labs Bolt T-Shirt');
  await inventoryPage.cartLink.click();
  await cartPage.checkout();
  await checkoutPage.fillInformation('Asha', 'Verma', '122001');
  await checkoutPage.finishButton.click();
  await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');

  // 1) start waiting for the download BEFORE clicking
  const downloadPromise = page.waitForEvent('download', { timeout: 20_000 });
  await checkoutPage.generatePdfButton.click();
  const download = await downloadPromise;

  // 2) check the file name, e.g. swag-labs-order-2026-12-04_10-30-00.pdf
  expect(download.suggestedFilename()).toMatch(/^swag-labs-order-.*\.pdf$/);

  // 3) save into this test's own output folder (safe in parallel) and verify
  const savePath = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(savePath);
  expect(fs.existsSync(savePath)).toBeTruthy();
  expect(fs.readFileSync(savePath).subarray(0, 4).toString()).toBe('%PDF');   // real PDF header
});

test('upload a file from disk', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/upload');   // full URL overrides baseURL

  const filePath = path.join(__dirname, '../../test-data/sample-upload.txt');
  await page.locator('#file-upload').setInputFiles(filePath);
  await page.locator('#file-submit').click();

  await expect(page.getByRole('heading', { name: 'File Uploaded!' })).toBeVisible();
  await expect(page.locator('#uploaded-files')).toHaveText('sample-upload.txt');
});

test('upload a file created in memory', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/upload');
  await page.locator('#file-upload').setInputFiles({
    name: 'resume.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Playwright interview prep'),
  });
  await page.locator('#file-submit').click();
  await expect(page.locator('#uploaded-files')).toHaveText('resume.txt');
});
```

**Run:** `npx playwright test 06-upload --headed` → **Expected:** `4 passed`.

**Interview line:** *"Upload is* `setInputFiles` on the file input, from a path or from a buffer. Download: start `waitForEvent('download')` before the click, then check `suggestedFilename()` and `saveAs()` into `testInfo.outputPath()`."

## Step 12 — Network interception and mocking

**Goal:** control network traffic. SauceDemo has no product API (its products are inside its JavaScript), so:

* **Part A** intercepts SauceDemo's real traffic: its images.
* **Part B** mocks a real product-list API on Playwright's own demo page **demo.playwright.dev/api-mocking**, which calls `.../api/v1/fruits`.

Create `tests/ui/07-network-mocking.spec.ts`:

```javascript
import { test, expect } from '../../fixtures/test-fixtures';

// Part A: SauceDemo traffic
test('block all product images, page still works', async ({ page, inventoryPage }) => {
  const blocked: string[] = [];
  // Register the route BEFORE the page loads
  await page.route('**/*.{jpg,jpeg,png}', (route) => {
    blocked.push(route.request().url());
    return route.abort();                       // abort = block the request
  });

  await inventoryPage.goto();

  await expect(inventoryPage.items).toHaveCount(6);
  await expect.poll(() => blocked.length).toBeGreaterThanOrEqual(6);
});

test('wait for a specific response', async ({ page, inventoryPage }) => {
  const responsePromise = page.waitForResponse((r) => r.url().includes('sauce-backpack') && r.ok());
  await inventoryPage.goto();
  const response = await responsePromise;
  expect(response.headers()['content-type']).toContain('image');
});

// Part B: mock a product list API
const DEMO = 'https://demo.playwright.dev/api-mocking';

test('EMPTY list from the API shows no items', async ({ page }) => {
  await page.route('*/**/api/v1/fruits', (route) => route.fulfill({ status: 200, json: [] }));
  await page.goto(DEMO);

  await expect(page.getByRole('heading', { name: 'Render a List of Fruits' })).toBeVisible();
  // This demo has no "No products" text. On an app that has one you'd write:
  // await expect(page.getByText('No products found')).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(0);
});

test('mocked data replaces the real data', async ({ page }) => {
  await page.route('*/**/api/v1/fruits', (route) =>
    route.fulfill({ json: [{ name: 'Mocked Mango', id: 1 }, { name: 'Fake Kiwi', id: 2 }] }),
  );
  await page.goto(DEMO);
  await expect(page.getByRole('listitem')).toHaveCount(2);
  await expect(page.getByText('Mocked Mango')).toBeVisible();
});

test('modify the real response with route.fetch()', async ({ page }) => {
  await page.route('*/**/api/v1/fruits', async (route) => {
    const response = await route.fetch();               // real call
    const json = await response.json();
    json.push({ name: 'Playwright Fruit', id: 999 });   // add one item
    await route.fulfill({ response, json });
  });
  await page.goto(DEMO);
  await expect(page.getByText('Playwright Fruit', { exact: true })).toBeVisible();
  await expect(page.getByText('Strawberry')).toBeVisible();   // real data still there
});

test('server error (500) shows no items', async ({ page }) => {
  await page.route('*/**/api/v1/fruits', (route) => route.fulfill({ status: 500, body: 'Server error' }));
  await page.goto(DEMO);
  await expect(page.getByRole('listitem')).toHaveCount(0);
});
```

**Run:** `npx playwright test 07-network --headed` → **Expected:** `7 passed`.

**Interview line:** *"*`page.route` intercepts requests. `fulfill` fakes a response, `continue` lets it through (optionally changed), `abort` blocks it, and `fetch` calls the real server so I can modify the reply. I register routes before navigation. I mock to test empty and error states that the real backend can't easily produce."

## Step 13 — Broken links and images

**Goal:** collect every link on a page, call each one with the `request` fixture (an HTTP client, no browser), and report the broken ones.

Create `tests/ui/08-broken-links.spec.ts`:

```javascript
import { test, expect } from '../../fixtures/test-fixtures';

test('check every link on the Products page', async ({ page, request, inventoryPage }) => {
  await inventoryPage.goto();

  // evaluateAll runs inside the browser on ALL matched elements
  const hrefs = await page.locator('a[href]').evaluateAll((links) =>
    links
      .map((a) => (a as HTMLAnchorElement).href)
      .filter((h) => h.startsWith('http') && !h.endsWith('#')),   // skip "#" menu links
  );
  const unique = [...new Set(hrefs)];

  // Call all links in parallel
  const results = await Promise.all(
    unique.map(async (url) => {
      try {
        const res = await request.get(url, { timeout: 15_000 });
        return { url, status: res.status() };
      } catch {
        return { url, status: -1 };   // network error / timeout
      }
    }),
  );
  console.table(results);

  // Social sites (LinkedIn answers 999, X may answer 4xx) block bots,
  // so we STRICTLY check only Sauce links and just report the rest.
  const ourLinks = results.filter((r) => /saucedemo\.com|saucelabs\.com/.test(r.url));
  expect(ourLinks.length).toBeGreaterThan(0);
  for (const r of ourLinks) {
    expect(r.status, `Broken link: ${r.url}`).toBeLessThan(400);
  }
});

test('every product image loads', async ({ page, request, inventoryPage }) => {
  await inventoryPage.goto();
  const srcs = await page.locator('img.inventory_item_img').evaluateAll((imgs) =>
    imgs.map((i) => (i as HTMLImageElement).src),
  );
  expect(srcs).toHaveLength(6);
  for (const src of srcs) {
    const res = await request.get(src);
    expect.soft(res.status(), `Broken image: ${src}`).toBe(200);   // soft: check ALL, report together
  }
});

test.describe('problem_user', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('shows the same wrong image for every product (a known bug)', async ({ loginPage, page }) => {
    await loginPage.login('problem_user', 'secret_sauce');
    await expect(page.getByTestId('inventory-item')).toHaveCount(6);

    const srcs = await page.locator('img.inventory_item_img').evaluateAll((imgs) =>
      imgs.map((i) => i.getAttribute('src') ?? ''),
    );
    expect(new Set(srcs).size).toBe(1);   // all 6 the same
    expect(srcs[0]).toContain('sl-404');
  });
});
```

**Run:** `npx playwright test 08-broken` → **Expected:** `4 passed`. Look at the `console.table` output to see each link's status.

**Interview line:** *"I collect hrefs with* `evaluateAll`, call each with `request.get` in `Promise.all`, and flag status ≥ 400. I use `expect.soft` so one run reports every broken link, and I handle third-party sites that block bots separately."

## Step 14 — API testing: create, read, update, delete

**Goal:** test a REST API without a browser. SauceDemo has no API, so use **Restful Booker** (https://restful-booker.herokuapp.com), the standard practice API.

**14.1** Install the JSON schema validator:

```javascript
npm install -D ajv
```

**14.2** Create `utils/schema-validator.ts`:

```javascript
import Ajv from 'ajv';
import { expect } from '@playwright/test';

const ajv = new Ajv({ allErrors: true });

export function expectToMatchSchema(data: unknown, schema: object) {
  const validate = ajv.compile(schema);
  const valid = validate(data);
  expect(valid, `Schema errors: ${JSON.stringify(validate.errors, null, 2)}`).toBe(true);
}
```

**14.3** Create `schemas/booking.schema.json`:

```javascript
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["firstname", "lastname", "totalprice", "depositpaid", "bookingdates"],
  "properties": {
    "firstname": { "type": "string", "minLength": 1 },
    "lastname": { "type": "string", "minLength": 1 },
    "totalprice": { "type": "number" },
    "depositpaid": { "type": "boolean" },
    "bookingdates": {
      "type": "object",
      "required": ["checkin", "checkout"],
      "properties": {
        "checkin": { "type": "string", "pattern": "^\\d{4}-\\d{2}-\\d{2}$" },
        "checkout": { "type": "string", "pattern": "^\\d{4}-\\d{2}-\\d{2}$" }
      }
    },
    "additionalneeds": { "type": "string" }
  }
}
```

**14.4** Create `fixtures/api-fixtures.ts`, which uses a **worker-scoped** fixture (the token is created once per worker, not once per test):

```javascript
import { test as base, expect } from '@playwright/test';

type WorkerFixtures = { authToken: string };

// base.extend<TestFixtures, WorkerFixtures>
export const test = base.extend<{}, WorkerFixtures>({
  authToken: [
    async ({ playwright }, use) => {
      const api = await playwright.request.newContext({ baseURL: 'https://restful-booker.herokuapp.com' });
      const res = await api.post('/auth', { data: { username: 'admin', password: 'password123' } });
      expect(res.ok()).toBeTruthy();
      const { token } = await res.json();
      await use(token);       // every test in this worker reuses it
      await api.dispose();
    },
    { scope: 'worker' },
  ],
});

export { expect };
```

**14.5** Add an **api** project to the `projects` array in `playwright.config.ts`:

```javascript
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: 'https://restful-booker.herokuapp.com',
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
```

**14.6** Create `tests/api/booking.api.spec.ts`:

```javascript
import { test, expect } from '../../fixtures/api-fixtures';
import bookingSchema from '../../schemas/booking.schema.json';
import { expectToMatchSchema } from '../../utils/schema-validator';

// Unique data so parallel tests never clash
const newBooking = () => ({
  firstname: 'Asha',
  lastname: `Verma-${Date.now()}`,
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2026-12-10', checkout: '2026-12-12' },
  additionalneeds: 'Breakfast',
});

test('create, read, validate and delete a booking', async ({ request, authToken }) => {
  const payload = newBooking();

  // CREATE
  const createRes = await request.post('/booking', { data: payload });
  expect(createRes.status()).toBe(200);   // quirk: a proper API would return 201
  const created = await createRes.json();
  await test.info().attach('create-response', { body: JSON.stringify(created, null, 2), contentType: 'application/json' });
  expect(created.bookingid).toEqual(expect.any(Number));
  expect(created.booking).toEqual(payload);
  expectToMatchSchema(created.booking, bookingSchema);
  const id = created.bookingid;

  // READ
  const getRes = await request.get(`/booking/${id}`);
  expect(getRes).toBeOK();
  expectToMatchSchema(await getRes.json(), bookingSchema);

  // DELETE (needs the token as a cookie)
  const deleteRes = await request.delete(`/booking/${id}`, { headers: { Cookie: `token=${authToken}` } });
  expect(deleteRes.status()).toBe(201);   // quirk: should be 204

  // VERIFY gone
  expect((await request.get(`/booking/${id}`)).status()).toBe(404);
});

test('PATCH updates only some fields', async ({ request, authToken }) => {
  const { bookingid } = await (await request.post('/booking', { data: newBooking() })).json();
  const res = await request.patch(`/booking/${bookingid}`, {
    headers: { Cookie: `token=${authToken}` },
    data: { totalprice: 999 },
  });
  expect(res.status()).toBe(200);
  expect(await res.json()).toMatchObject({ totalprice: 999, firstname: 'Asha' });
  await request.delete(`/booking/${bookingid}`, { headers: { Cookie: `token=${authToken}` } });   // clean up
});

test('DELETE without a token is forbidden', async ({ request }) => {
  const { bookingid } = await (await request.post('/booking', { data: newBooking() })).json();
  expect((await request.delete(`/booking/${bookingid}`)).status()).toBe(403);
});
```

**Run:** `npx playwright test --project=api` → **Expected:** `3 passed`, very fast (no browser).

**Interview line:** *"I use the* `request` fixture for API tests. I check status, headers and body, validate the JSON schema with Ajv, attach responses to the report, and use unique data so tests are parallel-safe. The auth token comes from a worker-scoped fixture, so it's fetched once per worker."

## Step 15 — Browser, BrowserContext and Page

**Goal:** see isolation with your own eyes.

* **Browser:** one browser process. Expensive, so it's shared by a worker.
* **BrowserContext:** an isolated incognito profile with its own cookies, localStorage and settings. Cheap.
* **Page:** a tab inside a context.

Create `tests/ui/09-browser-context-page.spec.ts`:

```javascript
import { test, expect } from '@playwright/test';

const LOGGED_IN = '.auth/standard_user.json';
const LOGGED_OUT = { cookies: [], origins: [] };

test('two contexts are isolated: one logged in, one guest', async ({ browser }) => {
  const userCtx = await browser.newContext({ storageState: LOGGED_IN });
  const guestCtx = await browser.newContext({ storageState: LOGGED_OUT });
  const userPage = await userCtx.newPage();
  const guestPage = await guestCtx.newPage();

  await userPage.goto('/inventory.html');
  await guestPage.goto('/inventory.html');

  await expect(userPage.getByTestId('title')).toHaveText('Products');
  await expect(guestPage.getByTestId('error')).toContainText('when you are logged in');

  await userCtx.close();    // contexts YOU create, YOU close
  await guestCtx.close();
});

test('two tabs in the SAME context share the cart', async ({ context }) => {
  const tab1 = await context.newPage();
  const tab2 = await context.newPage();

  await tab1.goto('/inventory.html');
  await tab1.getByTestId('add-to-cart-sauce-labs-backpack').click();
  await expect(tab1.getByTestId('shopping-cart-badge')).toHaveText('1');

  await tab2.goto('/inventory.html');   // same context = same localStorage
  await expect(tab2.getByTestId('shopping-cart-badge')).toHaveText('1');
});

test('two different users at the same time', async ({ browser }) => {
  const ctxA = await browser.newContext({ storageState: LOGGED_OUT });
  const ctxB = await browser.newContext({ storageState: LOGGED_OUT });
  const a = await ctxA.newPage();
  const b = await ctxB.newPage();

  for (const [page, user] of [[a, 'standard_user'], [b, 'problem_user']] as const) {
    await page.goto('/');
    await page.getByTestId('username').fill(user);
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();
  }

  await a.getByTestId('add-to-cart-sauce-labs-backpack').click();
  await expect(a.getByTestId('shopping-cart-badge')).toHaveText('1');
  await expect(b.getByTestId('shopping-cart-badge')).toHaveCount(0);   // B's cart untouched

  await ctxA.close();
  await ctxB.close();
});

test('context options: mobile, locale, timezone', async ({ browser }) => {
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    storageState: LOGGED_IN,
  });
  const page = await mobile.newPage();
  await page.goto('/inventory.html');
  await expect(page.getByTestId('title')).toHaveText('Products');
  expect(await page.evaluate(() => new Date().getTimezoneOffset())).toBe(-330);   // UTC+05:30
  await mobile.close();
});
```

**Run:** `npx playwright test 09-browser --headed` → **Expected:** `5 passed`.

**Interview line:** *"Browser is the process, context is an isolated session, page is a tab. Each test gets a fresh context automatically, which is why tests don't share cookies. I create extra contexts for multi-user scenarios."*

## Step 16 — Locators and assertions workout

**Goal:** practise every locator type and assertion type in one place.

Create `tests/ui/10-locators-assertions.spec.ts`:

```javascript
import { test, expect } from '@playwright/test';

test('locators: getBy*, filter, chain, nth, strict mode', async ({ page }) => {
  await page.goto('/inventory.html');

  // getBy* family (user-facing first)
  await expect(page.getByRole('button', { name: 'Open Menu' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Sort products' })).toBeVisible();
  await expect(page.getByAltText('Sauce Labs Backpack')).toBeVisible();
  await expect(page.getByText('Sauce Labs Onesie')).toBeVisible();
  await expect(page.getByTestId('shopping-cart-link')).toBeVisible();

  const cards = page.getByTestId('inventory-item');
  await expect(cards).toHaveCount(6);

  // filter by child + chain into the card
  const backpack = cards.filter({ has: page.getByText('Sauce Labs Backpack', { exact: true }) });
  await backpack.getByRole('button', { name: 'Add to cart' }).click();
  await expect(backpack.getByRole('button', { name: 'Remove' })).toBeVisible();

  // hasText / hasNotText search the WHOLE card and ignore case
  await expect(cards.filter({ hasText: 'T-Shirt' })).toHaveCount(2);
  await expect(cards.filter({ hasNotText: 'Add to cart' })).toHaveCount(1);

  await expect(cards.first()).toContainText('Backpack');
  await expect(cards.last()).toContainText('Test.allTheThings()');
  await expect(cards.nth(1)).toContainText('Bike Light');

  // strict mode: 5 "Add to cart" buttons left -> .click() on all would throw
  const addButtons = page.getByRole('button', { name: 'Add to cart' });
  await expect(addButtons).toHaveCount(5);

  // CSS / XPath: last resort
  await expect(page.locator('#add-to-cart-sauce-labs-onesie')).toBeEnabled();
  await expect(page.locator('//div[@data-test="inventory-item-name"][text()="Sauce Labs Onesie"]')).toBeVisible();
});

test('assertions: web-first, generic, soft, poll, toPass', async ({ page }) => {
  await page.goto('/inventory.html');

  // web-first (retry until true)
  await expect(page).toHaveTitle('Swag Labs');
  await expect(page).toHaveURL(/inventory/);
  await expect(page.getByTestId('title')).toHaveText('Products');
  await expect(page.getByTestId('title')).toContainText('Prod');
  await expect(page.getByTestId('product-sort-container')).toHaveValue('az');
  await expect(page.getByTestId('social-linkedin')).toHaveAttribute('href', /linkedin/);
  await expect(page.getByTestId('shopping-cart-badge')).not.toBeVisible();

  // generic (check once, on plain values)
  const prices = (await page.getByTestId('inventory-item-price').allInnerTexts()).map((p) => Number(p.slice(1)));
  expect(prices).toHaveLength(6);
  expect(prices).toContain(29.99);
  expect(Math.min(...prices)).toBe(7.99);

  // soft: keep going after a failure, fail at the end
  await expect.soft(page.getByTestId('social-x')).toBeVisible();

  // poll: retry any function (here: the cart saved in localStorage)
  await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('cart-contents'))).toBe('[4]');

  // toPass: retry a whole block
  await expect(async () => {
    expect(await page.getByTestId('shopping-cart-badge').innerText()).toBe('1');
  }).toPass({ timeout: 5_000 });
});

test('wait for a spinner to disappear', async ({ page }) => {
  await page.goto('/dynamic-catalog-spinner.html');
  await expect(page.getByTestId('dynamic-catalog-spinner')).toBeHidden({ timeout: 15_000 });
  await expect(page.getByTestId('spinner-item-0-name')).toBeVisible();
});
```

**Run:** `npx playwright test 10-locators` → **Expected:** `4 passed`.

**Interview line:** *"*`await expect(locator).toBeVisible()` retries; `expect(await locator.isVisible()).toBe(true)` checks once and is flaky. I prefer role and test-id locators, and use CSS or XPath only as a last resort."

## Step 17 — Parallel execution, sharding, CI and debugging

**Goal:** run the full suite fast and in CI, and know how to debug a failure.

**17.1 Run everything:**

```javascript
npx playwright test                  # all projects: setup, chromium, api
npx playwright show-report
```

**17.2 Parallel (one machine):**

```javascript
npx playwright test --workers=1      # one at a time: watch how slow it is
npx playwright test --workers=4      # 4 worker processes, each with its own browser
```

To force one file to run in order, add this at its top: `test.describe.configure({ mode: 'serial' });`. Use it rarely, because independent tests are better.

**17.3 Sharding (many machines):**

```javascript
npx playwright test --shard=1/2
npx playwright test --shard=2/2
```

Each shard runs half of the tests. On CI each machine runs one shard.

**17.4 CI with 4 shards.** Replace `.github/workflows/playwright.yml` with:

```javascript
name: Playwright Tests
on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        shardIndex: [1, 2, 3, 4]
        shardTotal: [4]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --shard=${{ matrix.shardIndex }}/${{ matrix.shardTotal }}
      - uses: actions/upload-artifact@v4
        if: ${{ !cancelled() }}
        with:
          name: blob-report-${{ matrix.shardIndex }}
          path: blob-report
          retention-days: 1

  merge-reports:
    if: ${{ !cancelled() }}
    needs: [test]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - uses: actions/download-artifact@v4
        with:
          path: all-blob-reports
          pattern: blob-report-*
          merge-multiple: true
      - run: npx playwright merge-reports --reporter html ./all-blob-reports
      - uses: actions/upload-artifact@v4
        with:
          name: html-report
          path: playwright-report
```

In `playwright.config.ts`, change the reporter line so CI writes "blob" reports that can be merged:

```javascript
  reporter: process.env.CI ? [['blob'], ['list']] : [['html', { open: 'never' }], ['list']],
```

Push the project to GitHub and open the **Actions** tab to watch the 4 shards run.

**17.5 Debugging toolbox:**

```javascript
npx playwright test --ui                         # UI mode: time-travel, watch mode
npx playwright test 02-products --debug          # Inspector, step by step
npx playwright test --trace on                   # always record traces
npx playwright show-trace test-results/<folder>/trace.zip
npx playwright codegen https://www.saucedemo.com # record clicks into code
```


