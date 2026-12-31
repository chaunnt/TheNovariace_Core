'use strict';

const { expect } = require('chai');
const express = require('express');
const http = require('http');
const { createPublicRouter } = require('../config/publicRouter');

function getFromTestServer(server, requestPath) {
  return new Promise(function (resolve, reject) {
    http
      .get({ host: '127.0.0.1', port: server.address().port, path: requestPath }, function (response) {
        let body = '';
        response.on('data', chunk => (body += chunk));
        response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body: body }));
      })
      .on('error', reject);
  });
}

describe('Code của làng không bị kẹt cache', function () {
  let server;

  before(function (done) {
    const app = express();
    app.use('/public', createPublicRouter());
    server = app.listen(0, '127.0.0.1', done);
  });

  after(function (done) {
    server.close(done);
  });

  it('trang làng luôn được hỏi lại và trỏ tới code có mã phiên bản', async function () {
    const page = await getFromTestServer(server, '/public/thenovariace.html');
    expect(page.headers['cache-control']).to.equal('no-cache');
    const assetUrls = page.body.match(/\/public\/world\/[^"]+/g);
    expect(assetUrls).to.have.length(2);
    for (const assetUrl of assetUrls) {
      expect(assetUrl).to.match(/^\/public\/world\/v-[0-9a-f]{12}\//);
      const asset = await getFromTestServer(server, assetUrl);
      expect(asset.status, assetUrl).to.equal(200);
      expect(asset.headers['cache-control']).to.include('immutable');
    }
  });

  it('phiên bản khác vẫn được phục vụ nhưng không được lưu', async function () {
    const asset = await getFromTestServer(server, '/public/world/v-000000000000/modules/world.js');
    expect(asset.status).to.equal(200);
    expect(asset.headers['cache-control']).to.equal('no-store');
  });

  it('đường dẫn có phiên bản không thoát được thư mục', async function () {
    const response = await getFromTestServer(server, '/public/world/v-000000000000/..%2F..%2Fpackage.json');
    expect(response.status).to.not.equal(200);
  });
});
