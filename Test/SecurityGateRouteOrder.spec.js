/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';

// NV-SEC-002 security gate tests. Chạy độc lập: npx mocha Test/SecurityGateRouteOrder.spec.js --exit
// Các test mô tả hành vi AN TOÀN mong muốn, nên sẽ FAIL trên main hiện tại cho tới khi remediation được merge.
// Không dùng DB, không gọi mạng, không dùng secret thật: chỉ key giả và handler không ghi dữ liệu.

const { expect } = require('chai');
const path = require('path');

const SECURITY_GATE_TEST_ENV = {
  NODE_ENV: 'production',
  SYSTEM_API_KEY: 'nv-sec-002-dummy-system-key',
  WHITELIST_IPS: '10.255.255.1',
  MCP_ENABLE: '0',
};
const UNTRUSTED_CLIENT_IP = '203.0.113.9';
const DEFAULT_WHITELIST_LOOKALIKE_IP = '124.158.120.5';
const TELEGRAM_FUNCTIONS_PATH = path.join(__dirname, '../ThirdParty/TelegramBot/TelegramBotFunctions.js');
const UNAUTHENTICATED_TEST_ROUTE = '/GPTContentWriter/robot/testConfig';
const SAMPLE_MODULE_NAME = 'SampleModule';

function stubTelegramReport() {
  require.cache[TELEGRAM_FUNCTIONS_PATH] = {
    id: TELEGRAM_FUNCTIONS_PATH,
    filename: TELEGRAM_FUNCTIONS_PATH,
    loaded: true,
    exports: {
      reportToTelegram: function reportToTelegram() {
        return Promise.resolve();
      },
    },
  };
}

function loadRouter() {
  Object.assign(process.env, SECURITY_GATE_TEST_ENV);
  stubTelegramReport();
  return require('../config/route');
}

function findLayerIndexesByName(router, layerName) {
  const indexes = [];
  router.stack.forEach(function (layer, index) {
    if (layer.name === layerName) {
      indexes.push(index);
    }
  });
  return indexes;
}

function findRouteLayerIndexes(router, routePath) {
  const indexes = [];
  router.stack.forEach(function (layer, index) {
    if (layer.route && layer.route.path === routePath) {
      indexes.push(index);
    }
  });
  return indexes;
}

function listModuleRoutePaths() {
  const moduleRegistry = require('../config/moduleRegistry');
  const { buildModuleRoutePath } = require('../config/routePathBuilder');
  const routePaths = [];
  moduleRegistry.forEach(function (moduleEntry) {
    moduleEntry.routes.forEach(function (route) {
      routePaths.push({ moduleName: moduleEntry.moduleName, routePath: buildModuleRoutePath(moduleEntry.moduleName, route.path) });
    });
  });
  return routePaths;
}

function startTestServer(router) {
  const express = require('express');
  const app = express();
  app.use(express.json());
  app.use(router);
  return new Promise(function (resolve) {
    const server = app.listen(0, '127.0.0.1', function () {
      resolve(server);
    });
  });
}

// Dùng module http có sẵn (không dùng global fetch) để chạy được trên Node 14 như workflow CI.
function postJson(port, routePath, headers, payload) {
  const http = require('http');
  const requestBody = JSON.stringify(payload);
  return new Promise(function (resolve, reject) {
    const request = http.request(
      {
        host: '127.0.0.1',
        port: port,
        path: routePath,
        method: 'POST',
        headers: Object.assign({ 'content-type': 'application/json', 'content-length': Buffer.byteLength(requestBody) }, headers),
      },
      function (response) {
        let responseText = '';
        response.setEncoding('utf8');
        response.on('data', function (chunk) {
          responseText += chunk;
        });
        response.on('end', function () {
          resolve({ status: response.statusCode, text: responseText });
        });
      },
    );
    request.on('error', reject);
    request.end(requestBody);
  });
}

function createMockResponse() {
  const mockResponse = { statusCode: 200, body: undefined };
  mockResponse.status = function status(code) {
    mockResponse.statusCode = code;
    return mockResponse;
  };
  mockResponse.json = function json(body) {
    mockResponse.body = body;
    return mockResponse;
  };
  return mockResponse;
}

function runIpWhitelist(whitelistIps, headers, remoteAddress) {
  Object.assign(process.env, SECURITY_GATE_TEST_ENV);
  process.env.WHITELIST_IPS = whitelistIps;
  stubTelegramReport();
  const { ipWhitelistMiddleware } = require('../config/middleware');
  const mockResponse = createMockResponse();
  let isNextCalled = false;
  ipWhitelistMiddleware(
    { headers: headers, connection: { remoteAddress: remoteAddress }, method: 'POST', originalUrl: UNAUTHENTICATED_TEST_ROUTE },
    mockResponse,
    function next() {
      isNextCalled = true;
    },
  );
  process.env.WHITELIST_IPS = SECURITY_GATE_TEST_ENV.WHITELIST_IPS;
  return { isNextCalled: isNextCalled, statusCode: mockResponse.statusCode };
}

describe('NV-SEC-002 security gate: route registration and middleware order', function () {
  let router;

  before(function () {
    router = loadRouter();
  });

  it('F1a: each module route is registered exactly once', function () {
    const duplicatedRoutes = listModuleRoutePaths().filter(function (item) {
      return findRouteLayerIndexes(router, item.routePath).length !== 1;
    });
    expect(duplicatedRoutes.map(function (item) { return item.routePath; })).to.deep.equal([]);
  });

  it('F1b: ipWhitelistMiddleware runs before the first registration of every module route', function () {
    const whitelistIndex = findLayerIndexesByName(router, 'ipWhitelistMiddleware')[0];
    const bypassedRoutes = listModuleRoutePaths().filter(function (item) {
      return findRouteLayerIndexes(router, item.routePath)[0] < whitelistIndex;
    });
    expect(bypassedRoutes.map(function (item) { return item.routePath; })).to.deep.equal([]);
  });

  it('F1c: a non-whitelisted client is rejected on a module route in production', async function () {
    const server = await startTestServer(router);
    try {
      const response = await postJson(
        server.address().port,
        UNAUTHENTICATED_TEST_ROUTE,
        { 'x-forwarded-for': UNTRUSTED_CLIENT_IP },
        { inputData: {} },
      );
      expect(response.status, response.text).to.equal(403);
    } finally {
      server.close();
    }
  });

  it('F2: every SampleModule route requires checkSystemApiKey', function () {
    const unprotectedRoutes = listModuleRoutePaths()
      .filter(function (item) {
        return item.moduleName === SAMPLE_MODULE_NAME;
      })
      .filter(function (item) {
        const firstIndex = findRouteLayerIndexes(router, item.routePath)[0];
        const routeLayerNames = router.stack[firstIndex].route.stack.map(function (layer) { return layer.name; });
        return routeLayerNames.indexOf('checkSystemApiKey') < 0;
      });
    expect(unprotectedRoutes.map(function (item) { return item.routePath; })).to.deep.equal([]);
  });
});

describe('NV-SEC-002 security gate: IP allowlist matching', function () {
  it('F5a: wildcard pattern 124.158.12.* does not match 124.158.120.5', function () {
    const result = runIpWhitelist('124.158.12.*', {}, DEFAULT_WHITELIST_LOOKALIKE_IP);
    expect(result.isNextCalled).to.equal(false);
  });

  it('F5b: X-Forwarded-For from an untrusted direct client cannot claim a whitelisted IP', function () {
    const result = runIpWhitelist('10.0.0.5', { 'x-forwarded-for': '10.0.0.5' }, UNTRUSTED_CLIENT_IP);
    expect(result.isNextCalled).to.equal(false);
  });

  it('control: whitelisted direct client is allowed', function () {
    const result = runIpWhitelist('10.0.0.5', {}, '10.0.0.5');
    expect(result.isNextCalled).to.equal(true);
  });
});
