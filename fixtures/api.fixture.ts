import {
  test as base,
  request,
  APIRequestContext,
} from "@playwright/test";

type ApiFixtures = {
  apiContext: APIRequestContext;
};

export const test = base.extend<ApiFixtures>({
  apiContext: async ({}, use) => {
    const apiContext = await request.newContext({
      baseURL: "https://parabank.parasoft.com",
    });

    await use(apiContext);

    await apiContext.dispose();
  },
});

export { expect } from "@playwright/test";