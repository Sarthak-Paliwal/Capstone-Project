import { test, expect, request } from "@playwright/test";
import fs from "fs";

const loginData = JSON.parse(
  fs.readFileSync("test-data/RegisterData.json", "utf-8"),
);
//TODO APi login-> get cust id->get accounts with custId
//TODO CREATE a account -> again list the cust account
//TODO check the new account exist
test("Create Savings Account and Verify via API", async ({ page }) => {
  //! login via API to get customerId
  let apiContext = await request.newContext({
    baseURL: "https://parabank.parasoft.com",
  });
  let userName = loginData.ValidData.username;
  let password = loginData.ValidData.password;

  let loginResponse = await apiContext.get(
    `/parabank/services/bank/login/${userName}/${password}`,
    { headers: { Accept: "application/json" } },
  );
  expect(loginResponse.ok()).toBeTruthy();
  let customerId = (await loginResponse.json()).id;
  console.log("Customer ID:", customerId);

  //!get cusstomer account using customer ID
  let accoutsBefore = await apiContext.get(
    `/parabank/services/bank/customers/${customerId}/accounts`,
    { headers: { Accept: "application/json" } },
  );
  let accountsBefore = await accoutsBefore.json();
  let countBefore = accountsBefore.length;
  console.log("Accounts BEFORE:", countBefore);

  //! creating  a new account
  let createResponse = await apiContext.post(
    `/parabank/services/bank/createAccount?customerId=${customerId}&newAccountType=1&fromAccountId=${accountsBefore[0].id}`,
    { headers: { Accept: "application/json" } },
  );
  expect(createResponse.ok()).toBeTruthy();
  let newAccount = await createResponse.json();
  console.log("New Account:", newAccount);
  let afterResponse = await apiContext.get(
    `/parabank/services/bank/customers/${customerId}/accounts`,
    { headers: { Accept: "application/json" } },
  );
  let accountsAfter = await afterResponse.json();
  console.log("Accounts AFTER:", accountsAfter.length);


  let foundAccount = accountsAfter.find((acc: any) => acc.id === newAccount.id);
  console.log("Found Account:", foundAccount);
  expect(foundAccount).toBeTruthy();
  expect(foundAccount.type).toBe("SAVINGS");
  console.log("Account Type:", foundAccount.type);



  //! check if account is shown in ui as well
  await page.goto("/parabank/overview.htm");
  let accountLink = page.locator(`//a[text()="${newAccount.id}"]`);
  await expect(accountLink).toBeVisible();
  console.log("Account visible in UI");

  await apiContext.dispose();
});

test("Create Checking Account and Verify via API", async ({ page }) => {
  let apiContext = await request.newContext({
    baseURL: "https://parabank.parasoft.com",
  });
  let userName = loginData.ValidData.username;
  let password = loginData.ValidData.password;

  let loginResponse = await apiContext.get(
    `/parabank/services/bank/login/${userName}/${password}`,
    { headers: { Accept: "application/json" } },
  );
  expect(loginResponse.ok()).toBeTruthy();
  let customerId = (await loginResponse.json()).id;




  let accountsResponse = await apiContext.get(
    `/parabank/services/bank/customers/${customerId}/accounts`,
    { headers: { Accept: "application/json" } },
  );
  let accounts = await accountsResponse.json();



  let createResponse = await apiContext.post(
    `/parabank/services/bank/createAccount?customerId=${customerId}&newAccountType=0&fromAccountId=${accounts[0].id}`,
    { headers: { Accept: "application/json" } },
  );
  expect(createResponse.ok()).toBeTruthy();
  let newAccount = await createResponse.json();
  console.log("New Checking account number:", newAccount);
  expect(newAccount.type).toBe("CHECKING");
  console.log("Account Type:", newAccount.type);


  await page.goto("/parabank/overview.htm");
  let accountLink = page.locator(`//a[text()="${newAccount.id}"]`);
  await expect(accountLink).toBeVisible();
  console.log("Account is visible in UI");

  await apiContext.dispose();
});
