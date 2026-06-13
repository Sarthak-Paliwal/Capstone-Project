import { test, expect } from '@playwright/test';
import NewAccount from '../../pages/newAccount.page';
//TODO two types of account creation checking and saving no Negatives

test('Create a new Savings Account', async ({ page }) => {
  await page.goto('/parabank/index.htm');
  let newAccountPage = new NewAccount(page);
  await newAccountPage.NaviagteToAccountPage();
  await newAccountPage.createSavingsAccount();


});


test('Create a new Checking Account', async ({ page }) => {
  await page.goto('/parabank/index.htm');
  let newAccountPage = new NewAccount(page);
  await newAccountPage.NaviagteToAccountPage();
  await newAccountPage.createCheckingAccount();


});
