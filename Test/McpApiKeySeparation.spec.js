/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';

// NV-SEC-002 R3a (F3): MCP_API_KEY bắt buộc riêng, không fallback sang SYSTEM_API_KEY.
// Chạy độc lập: npx mocha Test/McpApiKeySeparation.spec.js --exit
// Không dùng DB, không gọi mạng ra ngoài, không dùng secret thật: chỉ key giả, server chạy trên loopback.

const { expect } = require('chai');
const express = require('express');
const http = require('http');
const path = require('path');

const DUMMY_SYSTEM_API_KEY = 'nv-sec-002-r3a-dummy-system-key';
const DUMMY_MCP_API_KEY = 'nv-sec-002-r3a-dummy-mcp-key';
const EMPTY_ENV_VALUE = '';
const LOOPBACK_HOST = '127.0.0.1';
const MCP_TEST_PATH = '/mcp';
const MCP_KEY_HEADER_NAME = 'x-mcp-api-key';
const MCP_PING_MESSAGE = { jsonrpc: '2.0', id: 1, method: 'ping' };
const MCP_CONFIG_PATH = path.join(__dirname, '../config/mcp.js');
const MCP_ROUTER_PATH = path.join(__dirname, '../config/mcpRouter.js');
const MANAGED_ENV_KEYS = ['SYSTEM_API_KEY', 'MCP_API_KEY', 'MCP_ENABLE', 'MCP_PATH', 'MCP_ALLOWED_IPS'];

const savedEnv = {};
let server;

function startMcpServer(mcpApiKey) {
  process.env.SYSTEM_API_KEY = DUMMY_SYSTEM_API_KEY;
  process.env.MCP_API_KEY = mcpApiKey;
  process.env.MCP_ENABLE = '1';
  process.env.MCP_PATH = MCP_TEST_PATH;
  process.env.MCP_ALLOWED_IPS = EMPTY_ENV_VALUE;
  delete require.cache[MCP_CONFIG_PATH];
  delete require.cache[MCP_ROUTER_PATH];
  const { createMcpRouter } = require(MCP_ROUTER_PATH);

  const app = express();
  app.use(express.json());
  app.use(createMcpRouter());
  return new Promise(function (resolve) {
    server = app.listen(0, LOOPBACK_HOST, function () {
      resolve(server.address().port);
    });
  });
}

function stopMcpServer() {
  if (!server) {
    return Promise.resolve();
  }
  return new Promise(function (resolve) {
    server.close(function () {
      server = undefined;
      resolve();
    });
  });
}

function postMcp(port, keyValue) {
  const payload = JSON.stringify(MCP_PING_MESSAGE);
  const headers = { 'content-type': 'application/json', 'content-length': Buffer.byteLength(payload) };
  if (keyValue) {
    headers[MCP_KEY_HEADER_NAME] = keyValue;
  }
  return new Promise(function (resolve, reject) {
    const request = http.request({ host: LOOPBACK_HOST, port: port, path: MCP_TEST_PATH, method: 'POST', headers: headers }, function (response) {
      let raw = '';
      response.on('data', function (chunk) {
        raw += chunk;
      });
      response.on('end', function () {
        resolve({ status: response.statusCode, body: raw ? JSON.parse(raw) : null });
      });
    });
    request.on('error', reject);
    request.end(payload);
  });
}

describe('NV-SEC-002 R3a – MCP_API_KEY tách khỏi SYSTEM_API_KEY', function () {
  before(function () {
    MANAGED_ENV_KEYS.forEach(function (key) {
      savedEnv[key] = process.env[key];
    });
  });

  afterEach(async function () {
    await stopMcpServer();
  });

  after(function () {
    MANAGED_ENV_KEYS.forEach(function (key) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    });
    delete require.cache[MCP_CONFIG_PATH];
    delete require.cache[MCP_ROUTER_PATH];
  });

  it('R3a-1: không đặt MCP_API_KEY thì SYSTEM_API_KEY KHÔNG mở được MCP (không fallback)', async function () {
    const port = await startMcpServer(EMPTY_ENV_VALUE);
    const result = await postMcp(port, DUMMY_SYSTEM_API_KEY);
    expect(result.status).to.equal(403);
    expect(result.body.error.message).to.contain('MCP_API_KEY');
  });

  it('R3a-2: MCP_API_KEY trùng SYSTEM_API_KEY thì từ chối mọi request', async function () {
    const port = await startMcpServer(DUMMY_SYSTEM_API_KEY);
    const result = await postMcp(port, DUMMY_SYSTEM_API_KEY);
    expect(result.status).to.equal(403);
    expect(result.body.error.message).to.contain('SYSTEM_API_KEY');
  });

  it('R3a-3: MCP_API_KEY riêng + đúng key thì gọi được (ping trả 200)', async function () {
    const port = await startMcpServer(DUMMY_MCP_API_KEY);
    const result = await postMcp(port, DUMMY_MCP_API_KEY);
    expect(result.status).to.equal(200);
    expect(result.body.id).to.equal(MCP_PING_MESSAGE.id);
  });

  it('R3a-4: MCP_API_KEY riêng thì SYSTEM_API_KEY không còn dùng làm key MCP', async function () {
    const port = await startMcpServer(DUMMY_MCP_API_KEY);
    const result = await postMcp(port, DUMMY_SYSTEM_API_KEY);
    expect(result.status).to.equal(403);
  });
});
