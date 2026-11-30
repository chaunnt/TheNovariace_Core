'use strict';

const axios = require('axios');
const {
  SALADIN_PRO_API_URL,
  SALADIN_PRO_LOGIN_PATH,
  SALADIN_PRO_LOGIN_USERNAME_FIELD,
  SALADIN_PRO_LOGIN_PASSWORD_FIELD,
  SALADIN_PRO_REQUEST_TIMEOUT_MS,
} = require('./SaladinProConstant');

const saladinProClient = axios.create({
  baseURL: SALADIN_PRO_API_URL,
  timeout: SALADIN_PRO_REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  // Tự xử lý mã lỗi HTTP ở tầng Functions để đọc được message của Saladin
  validateStatus: () => true,
});

/**
 * API gốc: đăng nhập Saladin Pro bằng username (số điện thoại) + mật khẩu.
 * @returns {Promise<{status: number, data: any}>}
 */
async function loginByUsername(username, password) {
  const response = await saladinProClient.post(SALADIN_PRO_LOGIN_PATH, {
    [SALADIN_PRO_LOGIN_USERNAME_FIELD]: username,
    [SALADIN_PRO_LOGIN_PASSWORD_FIELD]: password,
  });
  return { status: response.status, data: response.data };
}

module.exports = {
  loginByUsername,
};
