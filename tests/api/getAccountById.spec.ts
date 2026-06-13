import { expect, test } from "../../fixtures/api.fixture";
import fs from "fs";

const loginData = JSON.parse(
  fs.readFileSync("test-data/RegisterData.json", "utf-8")
);
const apiData = JSON.parse(
  fs.readFileSync("test-data/apiTestData.json", "utf-8")
);

test("Get Account By Id", async ({ apiContext }) => {
  //!first login to get the customerId
  let userName = loginData.ValidData.username;
  let password = loginData.ValidData.password;

  let loginResponse = await apiContext.get(
    `/parabank/services/bank/login/${userName}/${password}`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );
  expect(loginResponse.ok()).toBeTruthy();
  let customer = await loginResponse.json();
  let customerId = customer.id;
  console.log("Customer ID:", customerId);

  //!get all accounts first to extract a valid accountId
  const accountsResponse = await apiContext.get(
    `/parabank/services/bank/customers/${customerId}/accounts`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );
  expect(accountsResponse.ok()).toBeTruthy();
  let accounts = await accountsResponse.json();
  let accountId = accounts[0].id;
  console.log("Account ID to fetch:", accountId);

  //!now get a single account by its accountId
  const response = await apiContext.get(
    `/parabank/services/bank/accounts/${accountId}`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );
  console.log(response.url());

  expect(response.status()).toBe(200);
  let account = await response.json();
  console.log("Account Details:", account);

  //!verify returned account has the correct id and expected fields
  expect(account.id).toBe(accountId);
  expect(account.customerId).toBe(customerId);
  expect(account.type).toBeTruthy();
  expect(account.balance).toBeDefined();
});

test("Get Account with Invalid Account ID", async ({ apiContext }) => {
  //!using a random invalid account ID
  let invalidAccountId = apiData.invalidAccountId;

  const response = await apiContext.get(
    `/parabank/services/bank/accounts/${invalidAccountId}`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );
  console.log(response.url());
  console.log("Status:", response.status());

  //! 400 api response will be there
  expect(response.status()).toBe(400);
  let responseBody = await response.text();
  console.log(responseBody);
  expect(responseBody).toContain("Could not find account");
});
