import { test, expect } from '@playwright/test';
import Overview from '../../pages/overview.page'


//TODO Logging the initial account details
test('Review the Details of the existing Account', async ({ page }) => {
  await page.goto('/parabank/overview.htm');
    let overviewPage=new Overview(page);
    await overviewPage.navigateToOverviewPage();
    await overviewPage.getAccountDetails();

});
