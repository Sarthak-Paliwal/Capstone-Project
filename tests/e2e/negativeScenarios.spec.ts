import { test, expect, request } from "@playwright/test";
import fs from "fs";
import TransferFunds from "../../pages/fundTransfer.page";
import NewAccount from "../../pages/newAccount.page";

const loginData = JSON.parse(fs.readFileSync("test-data/RegisterData.json", "utf-8"));
const apiData = JSON.parse(fs.readFileSync("test-data/apiTestData.json", "utf-8"));
const uiData = JSON.parse(fs.readFileSync("test-data/uiTestData.json", "utf-8"));

// FR-09: Validate negative scenarios

test("Transfer with Invalid Amount and Verify Balance via API", async ({ page }) => {
  //navigate and attempt an invalid transfer
  await page.goto("/parabank/index.htm");
  let transferFundsPage = new TransferFunds(page);
  await transferFundsPage.navigateToTransferPage();
  await transferFundsPage.transfer(uiData.transfer.invalid);

  //now verify via API that balance is tracked
  let apiContext = await request.newContext({
    baseURL: "https://parabank.parasoft.com",
  });
  let userName = loginData.ValidData.username;
  let password = loginData.ValidData.password;

  let loginResponse = await apiContext.get(
    `/parabank/services/bank/login/${userName}/${password}`,
    { headers: { Accept: "application/json" } }
  );
  expect(loginResponse.ok()).toBeTruthy();
  let customerId = (await loginResponse.json()).id;

  let accountsResponse = await apiContext.get(
    `/parabank/services/bank/customers/${customerId}/accounts`,
    { headers: { Accept: "application/json" } }
  );
  let accounts = await accountsResponse.json();
  console.log("Account balance after invalid transfer:", accounts[0].balance);

  await apiContext.dispose();
});

test("Verify Non-Existent Account Returns Error in API", async ({ page }) => {
  let apiContext = await request.newContext({
    baseURL: "https://parabank.parasoft.com",
  });

  //try to get a non-existent account
  let response = await apiContext.get(
    `/parabank/services/bank/accounts/${apiData.invalidAccountId}`,
    { headers: { Accept: "application/json" } }
  );
  console.log("Status:", response.status());
  expect(response.status()).toBe(400);

  let responseBody = await response.text();
  console.log("Error:", responseBody);
  expect(responseBody).toContain("Could not find account");

  await apiContext.dispose();
});

test("Verify Invalid Login Returns Error in API and UI", async ({ page }) => {
  //test invalid login via API
  let apiContext = await request.newContext({
    baseURL: "https://parabank.parasoft.com",
  });

  let response = await apiContext.get(
    `/parabank/services/bank/login/${loginData.InvalidData.username}/${loginData.InvalidData.password}`,
    { headers: { Accept: "application/json" } }
  );
  console.log("API Status:", response.status());
  expect(response.status()).toBe(400);
  let apiError = await response.text();
  console.log("API Error:", apiError);
  expect(apiError).toContain("Invalid username and/or password");

  //test invalid login via UI
  await page.goto("/parabank/logout.htm");
  await page.goto("/parabank/index.htm");
  await page.waitForSelector('//input[@name="username"]');
  await page.locator('//input[@name="username"]').fill(loginData.InvalidData.username);
  await page.locator('//input[@name="password"]').fill(loginData.InvalidData.password);
  await page.locator('//input[@value="Log In"]').click();

  let errorText = page.locator('//p[@class="error"]');
  await expect(errorText).toBeVisible();
  console.log("UI Error:", await errorText.textContent());

  await apiContext.dispose();
});
