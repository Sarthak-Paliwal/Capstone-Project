import { test, expect, request } from "@playwright/test";
import fs from "fs";
import TransferFunds from "../../pages/fundTransfer.page";
import NewAccount from "../../pages/newAccount.page";

const loginData = JSON.parse(fs.readFileSync("test-data/RegisterData.json", "utf-8"));
let uiData = JSON.parse(fs.readFileSync("./test-data/uiTestData.json", "utf-8"));

//TODO login and get cust id, account id and balance via APi
//TODO creating account via ui -> Transfer
//TODO check if transfer is present in list

test("Transferring Funds via UI and Verifying it using API", async ({ page }) => {
 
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
  console.log("Customer ID:", customerId);

  //! checking the initial account balance for the cust
  let accountsResponse = await apiContext.get(
    `/parabank/services/bank/customers/${customerId}/accounts`,
    { headers: { Accept: "application/json" } }
  );
  let accounts = await accountsResponse.json();
  let fromAccountId = accounts[0].id;

  let balanceBefore = accounts[0].balance;
  console.log("Balance BEFORE transfer:", balanceBefore);


  await page.goto("/parabank/index.htm");
  let newAccountPage = new NewAccount(page);
  await newAccountPage.NaviagteToAccountPage();
  await newAccountPage.createSavingsAccount();

  let transferFundsPage = new TransferFunds(page);
  await transferFundsPage.navigateToTransferPage();
  await transferFundsPage.transfer(uiData.transfer.valid);
  await expect(page.locator('#showResult h1')).toContainText("Transfer Complete");
  console.log("UI shows: Transfer Complete");

  //! check if tansaction is present in list
  let transactionsResponse = await apiContext.get(
    `/parabank/services/bank/accounts/${fromAccountId}/transactions`,
    { headers: { Accept: "application/json" } }
  );

  let transactions = await transactionsResponse.json();
  let transferTxn = null;
  for (let i = 0; i < transactions.length; i++) {
    if (transactions[i].description === "Funds Transfer Sent") {
      transferTxn = transactions[i];
      break;
    }
  }
  console.log("Transfer Transaction found:", transferTxn);
  expect(transferTxn).toBeTruthy();

  await apiContext.dispose();
});
//TODO same code but just matching the amount at end
test("Verify that the transfer Amount matches the amount in json", async ({ page }) => {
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
  let fromAccountId = accounts[0].id;

  await page.goto("/parabank/index.htm");
  let newAccountPage = new NewAccount(page);
  await newAccountPage.NaviagteToAccountPage();
  await newAccountPage.createSavingsAccount();

  let transferFundsPage = new TransferFunds(page);
  await transferFundsPage.navigateToTransferPage();
  await transferFundsPage.transfer(uiData.transfer.valid);
  await expect(page.locator('#showResult h1')).toContainText("Transfer Complete");

  let transactionsResponse = await apiContext.get(
    `/parabank/services/bank/accounts/${fromAccountId}/transactions`,
    { headers: { Accept: "application/json" } }
  );
  expect(transactionsResponse.ok()).toBeTruthy();
  let transactions = await transactionsResponse.json();
  console.log("Transactions:", transactions);

  let transferTxn = null;
  for (let i = transactions.length - 1; i >= 0; i--) {
    if (transactions[i].description === "Funds Transfer Sent") {
      transferTxn = transactions[i];
      break;
    }
  }
  console.log("Transfer Transaction:", transferTxn);
  expect(transferTxn).toBeTruthy();
  //!matching the amount transferred
  expect(transferTxn.amount).toBe(Number(uiData.transfer.valid.amount));

  await apiContext.dispose();
});
