/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

/**
 * Created by A on 7/18/17.
 */
'use strict';
require('dotenv').config();

const Logger = require('../../ApiUtils/Logging');
const BusinessAPITrackingFunction = require('../../BusinessAPITracking/BusinessAPITrackingFunctions');
const { tryStringify } = require('../../ApiUtils/utilFunctions');
const {
  sendErrorToTelegram,
} = require('../../../ThirdParty/TelegramBot/TelegramBotFunctions');

const AESEncryptionFunctions = require('../../../ThirdParty/AESEncryption/AESEncryptionFunctions');

const errorCodes = {
  200: { statusCode: 200, error: null, message: 'Success', data: {} },
  401: { statusCode: 401, error: 'Unauthorized', message: 'An internal server unauthorized' },
  405: { statusCode: 405, error: 'Method Not Allowed', message: 'An invalid operation occurred' },
  500: { statusCode: 500, error: 'Internal Server Error', message: 'An internal server error occurred' },
  505: { statusCode: 505, error: 'Unauthorized', message: 'An internal server unauthorized' },
  429: {
    statusCode: 429,
    error: 'QUOTA_EXCEEDED',
    message: 'Your usage quota has been exhausted. Please upgrade or wait for the next renewal period.',
  },
};

function _notifyErrorToTelegram(request, err) {
  try {
    const partner = request.currentPartner?.apiKeyName
      || request.currentPartner?.partnerName
      || 'Không xác định';

    const fullUrl = `${request.server?.info?.protocol || 'http'}://${request.info?.host}${request.path}${Object.keys(request.query || {}).length
      ? '?' + new URLSearchParams(request.query).toString()
      : ''
      }`;

    const message = [
      `\nLỖI API DÀNH CHO PARTNER !!!`,
      `- Mã lỗi: ${err?.message || String(err)}`,
      `- Phương thức: ${request.method?.toUpperCase()}`,
      `- URL: ${fullUrl}`,
      `- Đối tác: ${partner}`,
      `- Payload: ${tryStringify(request.payload || request.body)}`,
      `- Project name: ${process.env.PROJECT_NAME || 'Không xác định'}`,
    ].join('\n');

    sendErrorToTelegram(message);

  } catch (teleErr) {
    Logger.warn('Gửi Telegram thất bại:', teleErr.message);
  }
}

function _summarizeResponse(responseData, statusCode) {
  try {
    if (!responseData || typeof responseData === 'string')
      return { statusCode };

    // ResponseData là array
    if (Array.isArray(responseData))
      return { statusCode, dataCount: responseData.length };

    if (statusCode !== 200) return {
      statusCode: responseData.statusCode || statusCode,
      error: responseData.error?.message || tryStringify(responseData.error),
      message: responseData.message,
    };

    const data = responseData.data;
    const summary = { statusCode: responseData.statusCode || statusCode };

    if (data === null || data === undefined) return summary;

    if (Array.isArray(data)) {
      summary.dataCount = data.length;
      return summary;
    }

    if (typeof data !== 'object') {
      summary.data = data;
      return summary;
    }

    const keys = Object.keys(data);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      const value = data[key];
      if (value === null || value === undefined) continue;
      if (Array.isArray(value)) { summary[key] = value.length; continue; }
      if (typeof value !== 'object') { summary[key] = value; }
    }

    return summary;
  } catch (_) {
    return { statusCode };
  }
}

function _saveTracking(trackingRequestId, status, responseData) {
  if (!trackingRequestId) return;
  try {
    BusinessAPITrackingFunction.updateTrackingResponse(trackingRequestId, {
      responseStatus: status,
      responseBody: tryStringify(_summarizeResponse(responseData, status)),
    }).catch(err => Logger.warn('Tracking update failed:', err.message));
  } catch (err) {
    Logger.warn('Tracking update failed:', err.message);
  }
}

module.exports = {
  errorCodes,
  setup: function (manager) {
    return function (request, reply, method) {
      manager[method](request)
        .then(async data => {
          // clone để tránh mutate object gốc
          let responseData = { ...errorCodes[200] };

          if (data) {
            responseData.data = data;
          }

          // 🟢 Nếu có trackingRequestId → update response
          _saveTracking(request.trackingRequestId, 200, responseData);

          if (
            process.env.NODE_ENV === 'production' &&
            data &&
            request.method !== 'get' &&
            request.isEncrypt
          ) {
            let encryptData = AESEncryptionFunctions.encryptAes256CBC(JSON.stringify(responseData));
            responseData = encryptData;
          }

          reply(responseData).code(200);
        })
        .catch(async data => {
          Logger.error(data);

          // clone để tránh mutate object gốc
          let error = { ...errorCodes[500], error: data };

          // 🟢 Nếu có trackingRequestId → update response lỗi
          _saveTracking(request.trackingRequestId, 500, error);

          // Mã hóa data các api khác phương thức "GET" ở môi trường product
          if (
            process.env.NODE_ENV === 'production' &&
            request.method !== 'get' &&
            request.isEncrypt
          ) {
            let encryptData = AESEncryptionFunctions.encryptAes256CBC(error);
            error = encryptData;
          }

          reply(error).code(500);
        });
    };
  },

  setupNoEncrypt: function (manager) {
    return function (request, reply, method) {
      manager[method](request)
        .then(async data => {
          // clone để tránh mutate object gốc
          let responseData = { ...errorCodes[200] };

          if (data) {
            responseData.data = data;
          }

          // 🟢 Nếu có trackingRequestId → update response
          _saveTracking(request.trackingRequestId, 200, responseData);

          reply(responseData).code(200);
        })
        .catch(async err => {
          Logger.error(err);

          _notifyErrorToTelegram(request, err)

          // clone để tránh mutate object gốc
          let error = { ...errorCodes[500], error: err };

          // 🟢 Nếu có trackingRequestId → update response lỗi
          _saveTracking(request.trackingRequestId, 500, error);

          reply(error).code(500);
        });
    };
  },
};
