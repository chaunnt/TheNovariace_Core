'use strict';

const { expect } = require('chai');
const express = require('express');
const http = require('http');
const { createPublicRouter } = require('../config/publicRouter');

function getFromTestServer(server, requestPath) {
  return new Promise(function (resolve, reject) {
    http.get({ host: '127.0.0.1', port: server.address().port, path: requestPath }, function (response) {
      let body = '';
      response.on('data', chunk => (body += chunk));
      response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body: body }));
    }).on('error', reject);
  });
}

describe('Thư viện vùng đất chung: /public/library', function () {
  let server;

  before(function (done) {
    const app = express();
    app.use('/public', createPublicRouter());
    server = app.listen(0, '127.0.0.1', done);
  });

  after(function (done) {
    server.close(done);
  });

  it('mọi tài liệu HTML5 trong chỉ mục đều mở được', async function () {
    const index = JSON.parse((await getFromTestServer(server, '/public/library/index.json')).body);
    for (const collection of index.collections) {
      expect(collection.documents, collection.id).to.not.be.empty;
      for (const item of collection.documents) {
        expect(item.sourcePath).to.match(/^public\/world\/library\/.+\.html$/);
        const response = await getFromTestServer(server, '/public/library/documents/' + collection.id + '/' + encodeURIComponent(item.id));
        expect(response.status, item.sourcePath).to.equal(200);
        expect(response.headers['content-type']).to.match(/^text\/html/);
        expect(response.body).to.include('<article>');
        expect(response.body, 'bảng Markdown chưa chuyển: ' + item.sourcePath).to.not.match(/\|\s*:?-{3,}:?\s*\|/);
        expect(item.title, item.sourcePath).to.not.match(/^PHẦN |&(lt|gt|amp|quot|#39);/);
      }
    }
  });

  it('Quest Board và nhà CIVAN có trong thư viện', async function () {
    const index = JSON.parse((await getFromTestServer(server, '/public/library/index.json')).body);
    expect(index.collections.map(collection => collection.id)).to.include.members(['quests', 'civan']);
  });

  it('không đưa tài liệu an ninh hay kinh doanh vào thư viện chung', async function () {
    const index = (await getFromTestServer(server, '/public/library/index.json')).body;
    expect(index).to.not.include('CORE_REPOSITORY_ASSESSMENT');
    expect(index).to.not.include('REVENUE_OPERATING_STRATEGY');
    expect(index).to.not.include('docs/security');
    expect(index).to.not.include('docs/business');
  });

  it('đường dẫn lạ hoặc cố thoát thư mục trả 404', async function () {
    const badPaths = [
      '/public/library/documents/veran/..%2F..%2F..%2F..%2Fpackage',
      '/public/library/documents/veran/%2e%2e%2f%2e%2e%2fREADME',
      '/public/library/documents/__proto__/README',
      '/public/library/documents/security/CORE_REPOSITORY_ASSESSMENT',
      '/public/library/.env',
      '/public/library/',
    ];
    for (const badPath of badPaths) {
      expect((await getFromTestServer(server, badPath)).status, badPath).to.equal(404);
    }
  });
});
