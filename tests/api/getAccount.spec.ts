import { expect, test } from "../../fixtures/api.fixture";
import fs from "fs";

const loginData = JSON.parse(
  fs.readFileSync("test-data/RegisterData.json", "utf-8")
);
const apiData = JSON.parse(
  fs.readFileSync("test-data/apiTestData.json", "utf-8")
);

test("Get All Accounts By Customer Id", async ({ apiContext }) => {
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

  //!now get all accounts using the customerId
  const response = await apiContext.get(
    `/parabank/services/bank/customers/${customerId}/accounts`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );
  console.log(response.url());

  expect(response.status()).toBe(200);
  let accounts = await response.json();
  console.log("Total Accounts:", accounts.length);
  console.log(accounts);

  //!checking the accounts
  expect(accounts.length).toBeGreaterThan(0);

  let firstAccount = accounts[0];
  console.log("First Account ID:", firstAccount.id);
  expect(firstAccount.id).toBeTruthy();
});

test("Get Accounts with Invalid Customer ID", async ({ apiContext }) => {
  //!using a random customer ID
  let invalidCustomerId = apiData.invalidCustomerId;

  const response = await apiContext.get(
    `/parabank/services/bank/customers/${invalidCustomerId}/accounts`,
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
  expect(responseBody).toContain("Could not find customer");
});
