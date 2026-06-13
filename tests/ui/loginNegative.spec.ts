import { test, expect } from '@playwright/test';

//! I am using storage state so i need to clear the cookies to logout the user
test.use({ storageState: { cookies: [], origins: [] } });

test('Login with Invalid Credentials', async ({ page }) => {
  await page.goto('/parabank/index.htm');
  await page.locator('//input[@name="username"]').fill('invalidUser123');
  await page.locator('//input[@name="password"]').fill('wrongPass999');
  await page.locator('//input[@value="Log In"]').click();

  //! Wrong username should show an error
  let errorText = page.locator('//p[@class="error"]');
  await expect(errorText).toBeVisible();
  console.log("Error:", await errorText.textContent());
});

test('Login with Empty Credentials', async ({ page }) => {
  await page.goto('/parabank/index.htm');
  //! Empty fields should not allow me to login
  await page.locator('//input[@value="Log In"]').click();

  //! checking if i am actually getting the error message
  let errorText = page.locator('//p[@class="error"]');
  await expect(errorText).toBeVisible();
  console.log("Error:", await errorText.textContent());
});
