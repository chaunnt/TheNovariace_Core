/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';

const Logger = require('../../ApiUtils/Logging');
const { logPartnerAPIRequest } = require('../../PartnerAPI/PartnerAPIFunctions');
const { errorCodes } = require('./response');

function _buildErrorResponse(err) {
  if (err && typeof err === 'object' && err.errorCode !== undefined) {
    return { ...errorCodes[500], error: err.error, errorCode: err.errorCode };
  }
  return { ...errorCodes[500], error: err };
}

function setupNoEncryptWithErrorCode(manager) {
  return function (request, reply, method) {
    manager[method](request)
      .then(async data => {
        const responseData = { ...errorCodes[200] };
        if (data) {
          responseData.data = data;
        }
        reply(responseData).code(200);
      })
      .catch(async err => {
        Logger.error(err);
        reply(_buildErrorResponse(err)).code(500);
      });
  };
}

function setupManagerWithPartnerLog(manager) {
  return new Proxy(manager, {
    get(target, property) {
      const origin = target[property];
      if (typeof origin !== 'function') {
        return origin;
      }

      return async function (request, ...args) {
        let data;
        let err;

        try {
          data = await origin.call(target, request, ...args);
          return data;
        } catch (error) {
          err = error;
          throw error;
        } finally {
          const statusCode = err ? 500 : 200;
          const responseData = err
            ? _buildErrorResponse(err)
            : data
              ? { ...errorCodes[200], data }
              : { ...errorCodes[200] };

          try {
            await logPartnerAPIRequest(request, responseData, statusCode);
          } catch (logError) {
            Logger.error(logError);
          }
        }
      };
    },
  });
}

module.exports = {
  setupNoEncryptPartner: function (manager) {
    const noEncryptResponse = setupNoEncryptWithErrorCode(manager);
    const noEncryptResponseWithPartnerLog = setupNoEncryptWithErrorCode(setupManagerWithPartnerLog(manager));

    return function (request, reply, method, options = {}) {
      if (options.enablePartnerLog) {
        return noEncryptResponseWithPartnerLog(request, reply, method);
      }

      return noEncryptResponse(request, reply, method);
    };
  },
};
