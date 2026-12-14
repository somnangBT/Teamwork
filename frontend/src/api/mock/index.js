import MockAdapter from 'axios-mock-adapter';
import setupAuthMock from './authMock';
import setupRoomMock from './roomMock';
import setupReportMock from './reportMock';
import setupSurveyMock from './surveyMock';
import setupUserMock from './userMock';
import setupStatisticsMock from './statisticsMock';
import setupPaymentMock from './paymentMock';

export function setupMockApi(apiInstance) {
  const mock = new MockAdapter(apiInstance, { delayResponse: 300 });

  // Pass all real Express backend routes through to the live server first
  mock.onPost(/\/auth\/(login|register|telegram-login|logout)$/).passThrough();
  mock.onPost(/\/auth\/telegram\/session$/).passThrough();
  mock.onGet(/\/auth\/telegram\/session\/[^/]+$/).passThrough();
  mock.onDelete(/\/auth\/logout$/).passThrough();
  mock.onGet(/\/auth\/me$/).passThrough();
  mock.onAny(/\/users(\/.*)?$/).passThrough();
  mock.onAny(/\/services(\/.*)?$/).passThrough();
  mock.onAny(/\/categories(\/.*)?$/).passThrough();
  mock.onAny(/\/appointments(\/.*)?$/).passThrough();
  mock.onPost(/\/payments\/aba\/(create|check|callback)$/).passThrough();
  mock.onPost(/\/uploads\/image$/).passThrough();
  mock.onGet(/\/health$/).passThrough();

  // Keep mocks only for legacy/demo routes not backed by Express
  setupAuthMock(mock);
  setupRoomMock(mock);
  setupReportMock(mock);
  setupSurveyMock(mock);
  setupUserMock(mock);
  setupStatisticsMock(mock);
  setupPaymentMock(mock);

  // Generic fallback for any unhandled GET request
  mock.onGet().reply(config => {
      console.warn(`[Mock API] Unhandled GET request to ${config.url}`);
      return [200, { data: { data: [], meta: { totalItems: 0, totalPages: 1, page: 1 } }, message: 'Success' }];
  });

  // Generic fallback for any unhandled POST/PUT/DELETE/PATCH request
  mock.onAny().reply(config => {
      console.warn(`[Mock API] Unhandled ${config.method.toUpperCase()} request to ${config.url}`);
      return [200, { success: true, message: 'Success (Mocked)', data: {} }];
  });

  console.log('[Mock API] Live backend pass-through enabled; legacy mocks ready.');
}
