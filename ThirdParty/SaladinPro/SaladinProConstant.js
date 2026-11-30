'use strict';

require('dotenv').config();

// LƯU Ý: endpoint Saladin Pro chưa được xác minh trực tiếp (pro.saladin.vn bị chặn từ môi trường phát triển).
// Kiểm tra lại bằng DevTools (tab Network khi đăng nhập pro.saladin.vn) và cấu hình qua biến môi trường nếu khác.
const SALADIN_PRO_API_URL = process.env.SALADIN_PRO_API_URL || 'https://pro.saladin.vn/api';
const SALADIN_PRO_LOGIN_PATH = process.env.SALADIN_PRO_LOGIN_PATH || '/auth/login';
const SALADIN_PRO_LOGIN_USERNAME_FIELD = process.env.SALADIN_PRO_LOGIN_USERNAME_FIELD || 'username';
const SALADIN_PRO_LOGIN_PASSWORD_FIELD = process.env.SALADIN_PRO_LOGIN_PASSWORD_FIELD || 'password';
const SALADIN_PRO_REQUEST_TIMEOUT_MS = 30000;
const SALADIN_PRO_LOG_PREFIX = '[SaladinPro]';
// Các field có thể chứa token trong response đăng nhập, theo thứ tự ưu tiên
const SALADIN_PRO_TOKEN_FIELDS = ['accessToken', 'access_token', 'token', 'jwt', 'idToken'];

const SALADIN_PRO_ERROR = {
  LOGIN_FAILED: 'SALADIN_PRO_LOGIN_FAILED',
  REQUEST_FAILED: 'SALADIN_PRO_REQUEST_FAILED',
};

module.exports = {
  SALADIN_PRO_API_URL,
  SALADIN_PRO_LOGIN_PATH,
  SALADIN_PRO_LOGIN_USERNAME_FIELD,
  SALADIN_PRO_LOGIN_PASSWORD_FIELD,
  SALADIN_PRO_REQUEST_TIMEOUT_MS,
  SALADIN_PRO_LOG_PREFIX,
  SALADIN_PRO_TOKEN_FIELDS,
  SALADIN_PRO_ERROR,
};
