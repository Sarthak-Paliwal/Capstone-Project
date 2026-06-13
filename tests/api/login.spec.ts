
import { test, expect } from '../../fixtures/api.fixture';
import fs from 'fs';

const loginData = JSON.parse(fs.readFileSync('test-data/RegisterData.json', 'utf-8'));
const apiData = JSON.parse(fs.readFileSync('test-data/apiTestData.json', 'utf-8'));

test('Get customer ID via login API', async ({ apiContext }) => {
  let userName = loginData.ValidData.username;
  let password = loginData.ValidData.password;

  console.log(userName);
  console.log(password);
  
  
  const response = await apiContext.get(`/parabank/services/bank/login/${userName}/${password}`, {
    headers: {
      'Accept': 'application/json',
    },
  });
  console.log(response.url());
  
  expect(response.ok()).toBeTruthy();
  console.log('Status:', response.status());

  let customer = await response.json();
  console.log(customer);
  
  let customerId = customer.id;
  console.log('Customer ID:', customerId);
  
  expect(customerId).toBeTruthy();
});

test('Login with Invalid Credentials', async ({ apiContext }) => {
  let userName = loginData.InvalidData.username;
  let password = loginData.InvalidData.password;

  console.log(userName);
  console.log(password);

  const response = await apiContext.get(`/parabank/services/bank/login/${userName}/${password}`, {
    headers: {
      'Accept': 'application/json',
    },
  });
  console.log(response.url());
  console.log('Status:', response.status());

  //should return 400 for invalid credentials
  expect(response.status()).toBe(400);
  let responseBody = await response.text();
  console.log(responseBody);
  expect(responseBody).toContain('Invalid username and/or password');
});

test('Login with Empty Username', async ({ apiContext }) => {
  let userName = apiData.emptyCredentials.emptyUsername;
  let password = apiData.emptyCredentials.wrongPassword;

  const response = await apiContext.get(`/parabank/services/bank/login/${userName}/${password}`, {
    headers: {
      'Accept': 'application/json',
    },
  });
  console.log(response.url());
  console.log('Status:', response.status());

  //empty username should not return 200
  expect(response.ok()).toBeFalsy();
});

test('Login with Empty Password', async ({ apiContext }) => {
  let userName = loginData.ValidData.username;
  let password = apiData.emptyCredentials.emptyPassword;

  const response = await apiContext.get(`/parabank/services/bank/login/${userName}/${password}`, {
    headers: {
      'Accept': 'application/json',
    },
  });
  console.log(response.url());
  console.log('Status:', response.status());

  //empty password should not return 200
  expect(response.ok()).toBeFalsy();
});
