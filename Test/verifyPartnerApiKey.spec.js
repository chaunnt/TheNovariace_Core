'use strict';

const { expect } = require('chai');
const axios = require('axios');
const { verifyPartnerApiKey } = require('../config/middleware');

const TEST_KMS_HOST = 'https://kms.test.local/';
const TEST_VALID_KEY = 'partner-valid-key';
const TEST_INVALID_KEY = 'partner-invalid-key';
const TEST_PARTNER = { apiKeyName: 'Test partner' };

function mockResponse() {
  return {
    status: function (status) { this.statusCode = status; return this; },
    json: function (body) { this.body = body; return this; },
  };
}

async function runMiddleware(apikey) {
  const req = { headers: apikey ? { apikey: apikey } : {}, query: {} };
  const res = mockResponse();
  let nextCalled = false;
  await verifyPartnerApiKey(req, res, function () { nextCalled = true; });
  return { req: req, res: res, nextCalled: nextCalled };
}

describe('verifyPartnerApiKey (TTDK KMS)', function () {
  let originalPost;
  let originalHost;
  let calls;

  beforeEach(function () {
    originalPost = axios.post;
    originalHost = process.env.TTDK_KMS_API_HOST;
    process.env.TTDK_KMS_API_HOST = TEST_KMS_HOST;
    calls = [];
    axios.post = async function (url, body, options) {
      calls.push({ url: url, apikey: options.headers.apikey });
      if (options.headers.apikey === TEST_VALID_KEY) {
        return { status: 200, data: { statusCode: 200, data: TEST_PARTNER } };
      }
      return { status: 401, data: { statusCode: 401, error: 'Unauthorized' } };
    };
  });

  afterEach(function () {
    axios.post = originalPost;
    process.env.TTDK_KMS_API_HOST = originalHost;
  });

  it('accepts a key confirmed by TTDK and caches the result', async function () {
    const first = await runMiddleware(TEST_VALID_KEY);
    const second = await runMiddleware(TEST_VALID_KEY);
    expect(first.nextCalled).to.equal(true);
    expect(first.req.currentPartner).to.deep.equal(TEST_PARTNER);
    expect(second.nextCalled).to.equal(true);
    expect(calls).to.have.length(1);
    expect(calls[0].url).to.equal('https://kms.test.local/SystemApiKey/partner/checkApiKey');
  });

  it('rejects missing and invalid keys', async function () {
    const missing = await runMiddleware();
    const invalid = await runMiddleware(TEST_INVALID_KEY);
    expect(missing.nextCalled).to.equal(false);
    expect(missing.res.body.error).to.equal('INVALID_PARTNER_API_KEY');
    expect(invalid.nextCalled).to.equal(false);
    expect(invalid.res.statusCode).to.equal(403);
  });

  it('fails closed when TTDK is unavailable or not configured', async function () {
    axios.post = async function () { throw new Error('network down'); };
    const down = await runMiddleware('partner-key-when-ttdk-down');
    expect(down.nextCalled).to.equal(false);
    expect(down.res.statusCode).to.equal(503);
    delete process.env.TTDK_KMS_API_HOST;
    const missingHost = await runMiddleware('partner-key-without-host');
    expect(missingHost.res.statusCode).to.equal(503);
  });
});
