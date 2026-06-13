import { test, expect } from '../../fixtures/api.fixture';
import fs from 'fs';

const loginData = JSON.parse(
    fs.readFileSync('test-data/RegisterData.json', 'utf-8')
);
const apiData = JSON.parse(
    fs.readFileSync('test-data/apiTestData.json', 'utf-8')
);

test('Get Transaction List', async ({ apiContext }) => {
    //!first login to get the customerId
    let userName = loginData.ValidData.username;
    let password = loginData.ValidData.password;

    let loginResponse = await apiContext.get(
        `/parabank/services/bank/login/${userName}/${password}`,
        {
            headers: {
                Accept: 'application/json'
            }
        }
    );
    expect(loginResponse.ok()).toBeTruthy();
    let customerId = (await loginResponse.json()).id;
    console.log('Customer ID:', customerId);

    //!get accounts to find the accountId
    let accountsResponse = await apiContext.get(
        `/parabank/services/bank/customers/${customerId}/accounts`,
        {
            headers: {
                Accept: 'application/json'
            }
        }
    );
    expect(accountsResponse.ok()).toBeTruthy();
    let accounts = await accountsResponse.json();
    let accountId = accounts[0].id;
    console.log('Account ID:', accountId);

  
    const response = await apiContext.get(
        `/parabank/services/bank/accounts/${accountId}/transactions`,
        {
            headers: {
                Accept: 'application/json'
            }
        }
    );
    console.log(response.url());
    expect(response.ok()).toBeTruthy();
    console.log('Status:', response.status());

    let transactions = await response.json();
    console.log(transactions);
});

test('Get Transactions for Invalid Account ID', async ({ apiContext }) => {
    //!using a random account ID
    let invalidAccountId = apiData.invalidAccountId;

    const response = await apiContext.get(
        `/parabank/services/bank/accounts/${invalidAccountId}/transactions`,
        {
            headers: {
                Accept: 'application/json'
            }
        }
    );
    console.log(response.url());
    console.log('Status:', response.status());

    
    expect(response.status()).toBe(400);
    let responseBody = await response.text();
    console.log(responseBody);
    expect(responseBody).toContain("Could not find transactions for account");
});