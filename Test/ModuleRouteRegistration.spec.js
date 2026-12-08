/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';

// NV-SEC-002 R1 (F1): mọi route module chỉ được đăng ký 1 lần, SAU ipWhitelistMiddleware + responseMiddleware.
// Chạy độc lập: npx mocha Test/ModuleRouteRegistration.spec.js --exit
// Không dùng DB, không gọi mạng ra ngoài, không dùng secret thật: chỉ key giả và 1 module test-only gắn tạm vào registry.

const { expect } = require('chai');
const http = require('http');
const path = require('path');

const ROUTE_ORDER_TEST_ENV = {
  NODE_ENV: 'production',
  SYSTEM_API_KEY: 'nv-sec-002-r1-dummy-system-key',
  MCP_ENABLE: '0',
};
const LOOPBACK_HOST = '127.0.0.1';
const LOOPBACK_WHITELIST_IPS = '127.0.0.1;::ffff:127.0.0.1;::1';
const NON_MATCHING_WHITELIST_IPS = '10.255.255.1';
const TELEGRAM_FUNCTIONS_PATH = path.join(__dirname, '../ThirdParty/TelegramBot/TelegramBotFunctions.js');
const ROUTE_MODULE_PATH = path.join(__dirname, '../config/route.js');
const UNAUTHENTICATED_REAL_ROUTE = '/GPTContentWriter/robot/testConfig';
const TEST_MODULE_NAME = 'NovaTestRouteOrder';
const TEST_PLAIN_ROUTE = '/NovaTestRouteOrder/plain';
const TEST_PRE_ROUTE = '/NovaTestRouteOrder/withPre';
const STEP_PRE = 'pre';
const STEP_HANDLER = 'handler';
const HANDLER_RESULT = { reached: true };

const callTrace = [];
const savedEnv = {};
let router;
let server;
let serverPort;
let testModuleEntry;

function recordTestPre(req, res, next) {
  callTrace.push(STEP_PRE);
  next();
}

function testPlainHandler(req, res) {
  callTrace.push(STEP_HANDLER);
  return res.json(HANDLER_RESULT);
}

function testPreHandler(req, res) {
  callTrace.push(STEP_HANDLER);
  return res.json(HANDLER_RESULT);
}

function buildTestModuleEntry() {
  return {
    moduleName: TEST_MODULE_NAME,
    routes: [
      { method: 'POST', path: TEST_PLAIN_ROUTE, config: { handler: 'testPlainHandler' } },
      { method: 'POST', path: TEST_PRE_ROUTE, config: { handler: 'testPreHandler', pre: [recordTestPre] } },
    ],
    handlers: { testPlainHandler: testPlainHandler, testPreHandler: testPreHandler },
  };
}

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

function applyTestEnv() {
  Object.keys(ROUTE_ORDER_TEST_ENV)
    .concat(['WHITELIST_IPS'])
    .forEach(function (envKey) {
      savedEnv[envKey] = process.env[envKey];
    });
  Object.assign(process.env, ROUTE_ORDER_TEST_ENV);
}

function restoreEnv() {
  Object.keys(savedEnv).forEach(function (envKey) {
    if (savedEnv[envKey] === undefined) {
      delete process.env[envKey];
    } else {
      process.env[envKey] = savedEnv[envKey];
    }
  });
}

function listRegisteredModuleRoutePaths() {
  const moduleRegistry = require('../config/moduleRegistry');
  const { buildModuleRoutePath } = require('../config/routePathBuilder');
  const routePaths = [];
  moduleRegistry.forEach(function (moduleEntry) {
    moduleEntry.routes.forEach(function (route) {
      routePaths.push(buildModuleRoutePath(moduleEntry.moduleName, route.path));
    });
  });
  return routePaths;
}

function findRouteLayerIndexes(routePath) {
  const indexes = [];
  router.stack.forEach(function (layer, index) {
    if (layer.route && layer.route.path === routePath) {
      indexes.push(index);
    }
  });
  return indexes;
}

function findLayerIndexByName(layerName) {
  return router.stack.findIndex(function (layer) {
    return layer.name === layerName;
  });
}

function postJson(routePath) {
  const requestBody = JSON.stringify({});
  return new Promise(function (resolve, reject) {
    const request = http.request(
      {
        host: LOOPBACK_HOST,
        port: serverPort,
        path: routePath,
        method: 'POST',
        headers: { 'content-type': 'application/json', 'content-length': Buffer.byteLength(requestBody) },
      },
      function (response) {
        let responseText = '';
        response.setEncoding('utf8');
        response.on('data', function (chunk) {
          responseText += chunk;
        });
        response.on('end', function () {
          resolve({ status: response.statusCode, body: JSON.parse(responseText) });
        });
      },
    );
    request.on('error', reject);
    request.end(requestBody);
  });
}

describe('NV-SEC-002 R1: module routes are registered once, behind IP whitelist and response wrapper', function () {
  before(function (done) {
    applyTestEnv();
    stubTelegramReport();
    const moduleRegistry = require('../config/moduleRegistry');
    testModuleEntry = buildTestModuleEntry();
    moduleRegistry.push(testModuleEntry);
    delete require.cache[ROUTE_MODULE_PATH];
    router = require('../config/route');

    const express = require('express');
    const app = express();
    app.use(express.json());
    app.use(router);
    server = app.listen(0, LOOPBACK_HOST, function () {
      serverPort = server.address().port;
      done();
    });
  });

  after(function (done) {
    const moduleRegistry = require('../config/moduleRegistry');
    moduleRegistry.splice(moduleRegistry.indexOf(testModuleEntry), 1);
    delete require.cache[ROUTE_MODULE_PATH];
    delete require.cache[TELEGRAM_FUNCTIONS_PATH];
    restoreEnv();
    server.close(done);
  });

  beforeEach(function () {
    callTrace.length = 0;
  });

  it('registers every module route exactly once', function () {
    const duplicatedOrMissing = listRegisteredModuleRoutePaths().filter(function (routePath) {
      return findRouteLayerIndexes(routePath).length !== 1;
    });
    expect(duplicatedOrMissing).to.deep.equal([]);
  });

  it('places ipWhitelistMiddleware and responseMiddleware before every module route', function () {
    const whitelistIndex = findLayerIndexByName('ipWhitelistMiddleware');
    const responseIndex = findLayerIndexByName('responseMiddleware');
    expect(whitelistIndex).to.be.greaterThan(-1);
    expect(responseIndex).to.be.greaterThan(whitelistIndex);
    const routesBeforeMiddleware = listRegisteredModuleRoutePaths().filter(function (routePath) {
      return findRouteLayerIndexes(routePath)[0] < responseIndex;
    });
    expect(routesBeforeMiddleware).to.deep.equal([]);
  });

  it('rejects a non-whitelisted client with 403 on a real unauthenticated module route', async function () {
    process.env.WHITELIST_IPS = NON_MATCHING_WHITELIST_IPS;
    const response = await postJson(UNAUTHENTICATED_REAL_ROUTE);
    expect(response.status).to.equal(403);
  });

  it('rejects a non-whitelisted client with 403 before config.pre and handler run', async function () {
    process.env.WHITELIST_IPS = NON_MATCHING_WHITELIST_IPS;
    const plainResponse = await postJson(TEST_PLAIN_ROUTE);
    const preResponse = await postJson(TEST_PRE_ROUTE);
    expect(plainResponse.status).to.equal(403);
    expect(preResponse.status).to.equal(403);
    expect(callTrace).to.deep.equal([]);
  });

  it('lets a whitelisted client reach the handler exactly once with the response wrapper applied', async function () {
    process.env.WHITELIST_IPS = LOOPBACK_WHITELIST_IPS;
    const response = await postJson(TEST_PLAIN_ROUTE);
    expect(response.status).to.equal(200);
    expect(response.body).to.deep.equal({ success: true, data: HANDLER_RESULT });
    expect(callTrace).to.deep.equal([STEP_HANDLER]);
  });

  it('runs config.pre after the whitelist and before the handler, each exactly once', async function () {
    process.env.WHITELIST_IPS = LOOPBACK_WHITELIST_IPS;
    const response = await postJson(TEST_PRE_ROUTE);
    expect(response.status).to.equal(200);
    expect(response.body).to.deep.equal({ success: true, data: HANDLER_RESULT });
    expect(callTrace).to.deep.equal([STEP_PRE, STEP_HANDLER]);
  });
});
