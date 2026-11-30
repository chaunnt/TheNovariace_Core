'use strict';

const SaladinProAPI = require('./SaladinProAPI');
const { SALADIN_PRO_TOKEN_FIELDS, SALADIN_PRO_ERROR, SALADIN_PRO_LOG_PREFIX } = require('./SaladinProConstant');

const HTTP_STATUS_OK_MIN = 200;
const HTTP_STATUS_OK_MAX = 299;

function _isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Tìm token ở cấp gốc hoặc trong data/result (các kiểu response phổ biến)
function _extractAccessToken(responseData) {
  const candidates = [responseData, responseData && responseData.data, responseData && responseData.result].filter(_isObject);
  for (const candidate of candidates) {
    for (const field of SALADIN_PRO_TOKEN_FIELDS) {
      if (typeof candidate[field] === 'string' && candidate[field]) {
        return { accessToken: candidate[field], container: candidate };
      }
    }
  }
  return undefined;
}

/**
 * Đăng nhập Saladin Pro; chỉ coi là thành công khi HTTP 2xx và response có access token.
 * @returns {Promise<{accessToken: string, profile: object|null}>}
 */
async function loginByUsername(username, password) {
  let response;
  try {
    response = await SaladinProAPI.loginByUsername(username, password);
  } catch (error) {
    console.error(SALADIN_PRO_LOG_PREFIX, 'login request failed:', error.message);
    throw SALADIN_PRO_ERROR.REQUEST_FAILED;
  }
  const tokenInfo = response.status >= HTTP_STATUS_OK_MIN && response.status <= HTTP_STATUS_OK_MAX ? _extractAccessToken(response.data) : undefined;
  if (!tokenInfo) {
    console.error(SALADIN_PRO_LOG_PREFIX, 'login failed with status', response.status);
    throw SALADIN_PRO_ERROR.LOGIN_FAILED;
  }
  const profileSource = tokenInfo.container.user || tokenInfo.container.profile || tokenInfo.container.userInfo;
  return {
    accessToken: tokenInfo.accessToken,
    profile: _isObject(profileSource) ? profileSource : null,
  };
}

module.exports = {
  loginByUsername,
};
