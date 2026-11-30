/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

const chai = require('chai');
const expect = chai.expect;
const { readFile } = require('fs');

function checkResponseStatus(res, expected) {
  if (res.config) {
    if (res.status !== expected) {
      console.error({ method: res.config.method, status: res.status, body: res.data });
    }
    expect(res.status).to.equal(expected);
    return;
  }
  if (res.body && res.body.statusCode !== expected) {
    console.log('========Request=======');
    console.log(res.request.url);
    console.log(res.request.method);
    console.log(res.request._header);
    console.log(JSON.stringify(res.request._data));
    console.log('========Response======');
    console.log(res.body);
  }
  expect(res).to.have.status(expected);
  expect(res.body.statusCode === expected);
}

/* sample */
// var rhs = {
//   body: {
//     name: 'updated object',
//     description: 'it\'s an object!',
//     details: {
//       it: 'has',
//       an: 'array',
//       with: ['a', 'few', 'more', 'elements', { than: 'before' }]
//     }
//   }
// };
// checkResponseBody(rhs, './test/sample.json');

async function checkResponseBody(res, templatePath, expectedError) {
  if (res.config) {
    try {
      expect(res.data).to.not.equal(undefined);
      expect(res.data).to.not.equal(null);
      if (res.data && typeof res.data === 'object' && !Buffer.isBuffer(res.data)) {
        if (expectedError !== undefined) {
          expect(res.data.success).to.not.equal(true);
          expect(res.data.error).to.equal(expectedError);
        } else {
          expect(res.data.success).to.not.equal(false);
          expect(res.data.error).to.not.be.ok;
        }
      }
    } catch (error) {
      console.error({ method: res.config.method, status: res.status, body: res.data });
      throw error;
    }
    if (templatePath === undefined) {
      return res.data;
    }
    res = { body: res.data };
  }
  if (res.body === undefined) {
    console.log('========Request=======');
    console.log(res.request.url);
    console.log(res.request.method);
    console.log(res.request._header);
    console.log(res.request._data);
    console.log('========Response======');
    console.log(res.body);
  }

  return new Promise((resolve, reject) => {
    readFile(templatePath, 'utf8', (err, data) => {
      if (err) {
        console.log(err);
        reject(err);
      }
      let templateData = JSON.parse(data);

      const jsonComparer = require('deep-diff');
      let matchResult = jsonComparer(templateData, res.body);
      const TOTALLY_MATCHED = undefined;

      if (matchResult !== TOTALLY_MATCHED) {
        for (let i = 0; i < matchResult.length; i++) {
          const result = matchResult[i];
          if (result.kind === 'N' || result.kind === 'D') {
            console.log(result);
          }
          if (result.kind === 'E') {
            if (result.lhs && result.lhs !== null && result.lhs.it && result.lhs.an) {
              console.log(result);
              expect(result.lhs.an).to.not.equal('array');
            } else if (result.rhs && result.rhs !== null && result.rhs.it && result.rhs.an) {
              console.log(result);
              expect(result.rhs.an).to.not.equal('array');
            }
          }
          expect(result.kind).to.not.equal('N');
          expect(result.kind).to.not.equal('D');
        }
      }
      resolve(matchResult);
    });
  });
}

module.exports = {
  checkResponseStatus,
  checkResponseBody,
};
