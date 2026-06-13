import { test, expect, request } from "@playwright/test";
import RegisterUser from "../../pages/Register.page";
import fs from "fs";
const userData = JSON.parse(
  fs.readFileSync("./test-data/RegisterData.json", "utf-8"),
);
test("Register with Valid Data", async ({ page }) => {
  const apiContext = await request.newContext();
  //cleaning the database for fresh registration
  const cleanDBResponse = await apiContext.post(
    "https://parabank.parasoft.com/parabank/services/bank/cleanDB",
  );
  expect(cleanDBResponse.ok()).toBeTruthy();
  //Initializing
  const initializeDBResponse = await apiContext.post(
    "https://parabank.parasoft.com/parabank/services/bank/initializeDB",
  );
  expect(initializeDBResponse.ok()).toBeTruthy();
  await page.goto("parabank/index.htm");

  const registerPage = new RegisterUser(page);
  await registerPage.navigateToRegisterUser();
  await registerPage.fillUserDetails(userData.ValidData);
  await page.context().storageState({
    path: ".auth/user.json",
  });
});
