/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';

// NV-SEC-002 R5a (F5a): so khớp wildcard IP theo ranh giới octet.
// Chạy độc lập: npx mocha Test/IpWhitelistWildcardOctet.spec.js --exit
// Không dùng DB, không gọi mạng, không dùng secret thật; reportToTelegram được stub.

const { expect } = require('chai');
const path = require('path');

const TELEGRAM_FUNCTIONS_PATH = path.join(__dirname, '../ThirdParty/TelegramBot/TelegramBotFunctions.js');
const MIDDLEWARE_PATH = path.join(__dirname, '../config/middleware.js');
const WILDCARD_TEST_ENV = {
  NODE_ENV: 'production',
  WHITELIST_IPS: '124.158.12.*;10.*;192.168.1.20',
};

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

function runIpWhitelistForClient(ipWhitelistMiddleware, clientIp) {
  const result = { isNextCalled: false, statusCode: null };
  const req = {
    headers: {},
    connection: { remoteAddress: clientIp },
    method: 'POST',
    originalUrl: '/test',
  };
  const res = {
    status: function status(code) {
      result.statusCode = code;
      return res;
    },
    json: function json() {
      return res;
    },
  };
  ipWhitelistMiddleware(req, res, function next() {
    result.isNextCalled = true;
  });
  return result;
}

describe('NV-SEC-002 R5a: IP whitelist wildcard matches whole octets', function () {
  const previousEnv = {};
  let ipWhitelistMiddleware;

  before(function () {
    Object.keys(WILDCARD_TEST_ENV).forEach(function (key) {
      previousEnv[key] = process.env[key];
      process.env[key] = WILDCARD_TEST_ENV[key];
    });
    stubTelegramReport();
    delete require.cache[MIDDLEWARE_PATH];
    ipWhitelistMiddleware = require('../config/middleware').ipWhitelistMiddleware;
  });

  after(function () {
    Object.keys(WILDCARD_TEST_ENV).forEach(function (key) {
      if (previousEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previousEnv[key];
      }
    });
    delete require.cache[MIDDLEWARE_PATH];
    delete require.cache[TELEGRAM_FUNCTIONS_PATH];
  });

  it('allows an IP inside 124.158.12.*', function () {
    const result = runIpWhitelistForClient(ipWhitelistMiddleware, '124.158.12.5');
    // IP thuộc dải 124.158.12.x phải được đi tiếp
    expect(result.isNextCalled).to.equal(true);
  });

  it('rejects 124.158.120.5 for pattern 124.158.12.* with 403', function () {
    const result = runIpWhitelistForClient(ipWhitelistMiddleware, '124.158.120.5');
    // Octet thứ 3 là 120, không phải 12: phải bị chặn
    expect(result.isNextCalled).to.equal(false);
    expect(result.statusCode).to.equal(403);
  });

  it('rejects 124.158.1.5 for pattern 124.158.12.*', function () {
    const result = runIpWhitelistForClient(ipWhitelistMiddleware, '124.158.1.5');
    // Tiền tố ngắn hơn pattern không được khớp
    expect(result.isNextCalled).to.equal(false);
  });

  it('allows 10.1.2.3 and rejects 100.1.2.3 for pattern 10.*', function () {
    // 10.* chỉ khớp octet đầu bằng đúng 10
    expect(runIpWhitelistForClient(ipWhitelistMiddleware, '10.1.2.3').isNextCalled).to.equal(true);
    expect(runIpWhitelistForClient(ipWhitelistMiddleware, '100.1.2.3').isNextCalled).to.equal(false);
  });

  it('keeps exact-match behaviour for a non-wildcard entry', function () {
    // Mục không có wildcard vẫn so khớp chính xác
    expect(runIpWhitelistForClient(ipWhitelistMiddleware, '192.168.1.20').isNextCalled).to.equal(true);
    expect(runIpWhitelistForClient(ipWhitelistMiddleware, '192.168.1.201').isNextCalled).to.equal(false);
  });
});
