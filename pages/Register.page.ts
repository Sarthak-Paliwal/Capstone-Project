import { Locator, Page, expect } from "@playwright/test";
class RegisterUser {
  registerUserLink: Locator;
  page: Page;
  firstNameIf: Locator;
  lastNameIf: Locator;
  addressIf: Locator;
  cityIf: Locator;
  stateIf: Locator;
  zipCodeIf: Locator;
  phoneIf: Locator;
  ssnIf: Locator;
  usernameIf: Locator;
  passwordIf: Locator;
  cnfPasswordIf: Locator;
  registerBtn: Locator;
  constructor(page: Page) {
    this.page = page;
    this.registerUserLink = this.page.getByRole("link", { name: "Register" });
    this.firstNameIf = this.page.locator("#customer\\.firstName");
    this.lastNameIf = this.page.locator("#customer\\.lastName");
    this.addressIf = this.page.locator("#customer\\.address\\.street");
    this.cityIf = this.page.locator("#customer\\.address\\.city");
    this.stateIf = this.page.locator("#customer\\.address\\.state");
    this.zipCodeIf = this.page.locator("#customer\\.address\\.zipCode");
    this.phoneIf = this.page.locator("#customer\\.phoneNumber");
    this.ssnIf = this.page.locator("#customer\\.ssn");
    this.usernameIf = this.page.locator("#customer\\.username");
    this.passwordIf = this.page.locator("#customer\\.password");
    this.cnfPasswordIf = this.page.locator("#repeatedPassword");
    this.registerBtn = this.page.locator("//input[@value='Register']");
  }
  async navigateToRegisterUser() {
    await this.registerUserLink.click();
    await expect(this.page.locator("//h1[@class='title']")).toHaveText(
      "Signing up is easy!",
    );
  }
  //! Filling the form inputs
  async fillUserDetails(userData: any) {
    await this.firstNameIf.fill(`${userData.firstName}`);
    await this.lastNameIf.fill(`${userData.lastName}`);
    await this.addressIf.fill(`${userData.address}`);
    await this.cityIf.fill(`${userData.city}`);
    await this.stateIf.fill(`${userData.state}`);
    await this.zipCodeIf.fill(`${userData.zipCode}`);
    await this.phoneIf.fill(`${userData.phoneNumber}`);
    await this.ssnIf.fill(`${userData.ssn}`);
    await this.usernameIf.fill(`${userData.username}`);
    await this.passwordIf.fill(`${userData.password}`);
    await this.cnfPasswordIf.fill(`${userData.confirmPassword}`);
    await this.registerBtn.click();
  }
}
export default RegisterUser;
