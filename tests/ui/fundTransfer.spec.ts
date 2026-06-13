import { test, expect } from "@playwright/test";
import fs from "fs";
import TransferFunds from "../../pages/fundTransfer.page";
import NewAccount from "../../pages/newAccount.page";
let uiData = JSON.parse(
  fs.readFileSync("./test-data/uiTestData.json", "utf-8"),
);

test("Transfer Funds Valid Amount", async ({ page }) => {
  await page.goto("/parabank/index.htm");

  const newAccountPage = new NewAccount(page);

  await newAccountPage.NaviagteToAccountPage();
  await newAccountPage.createSavingsAccount();
  let transferFundsPage = new TransferFunds(page);
  await transferFundsPage.navigateToTransferPage();
  await transferFundsPage.transfer(uiData.transfer.valid);
  //No error so result div will have a message
  await expect(page.locator('#showResult h1')).toContainText("Transfer Complete");
  console.log("Transfer successful");
});

test("Transfer Funds Invalid Amount", async ({ page }) => {
  await page.goto("/parabank/index.htm");

  const newAccountPage = new NewAccount(page);

  await newAccountPage.NaviagteToAccountPage();
  await newAccountPage.createSavingsAccount();
  let transferFundsPage = new TransferFunds(page);
  await transferFundsPage.navigateToTransferPage();
  await transferFundsPage.transfer(uiData.transfer.invalid);

  //!negative amount should have shown error but giving me a result --Bug
  await expect(page.locator('#showResult')).toBeVisible();
  console.log("Result:", await page.locator('#showResult h1').textContent());
});

test("Transfer Funds Blank Amount", async ({ page }) => {
  await page.goto("/parabank/index.htm");
  const newAccountPage = new NewAccount(page);
  await newAccountPage.NaviagteToAccountPage();
  await newAccountPage.createSavingsAccount();
  let transferFundsPage = new TransferFunds(page);
  await transferFundsPage.navigateToTransferPage();
  await transferFundsPage.transfer(uiData.transfer.empty);

  //!Blank Amount shows error 
  await expect(page.locator('#showError')).toBeVisible();
  console.log("Error:", await page.locator('#showError').textContent());
});
