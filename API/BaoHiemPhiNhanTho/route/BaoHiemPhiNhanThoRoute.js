'use strict';

const Joi = require('joi');
const CommonMiddlewares = require('../../../config/middleware');
const {
  BAO_HIEM_PHI_NHAN_THO_MODULE_NAME,
  BAO_HIEM_PHI_NHAN_THO_USERNAME_MAX_LENGTH,
  BAO_HIEM_PHI_NHAN_THO_PASSWORD_MAX_LENGTH,
} = require('../BaoHiemPhiNhanThoConstants');

const userIdentityHeaderSchema = Joi.object({
  AppUserUUID: Joi.string().guid().optional().description('AppUserUUID; gửi qua header, query hoặc payload'),
}).unknown(true);
const userIdentityQuerySchema = Joi.object({
  AppUserUUID: Joi.string().guid().optional().description('AppUserUUID; gửi qua query, header hoặc payload'),
}).unknown(true);

const userLoginByUsernameRouteConfig = {
  tags: [BAO_HIEM_PHI_NHAN_THO_MODULE_NAME],
  description:
    'Đăng nhập Saladin Pro (pro.saladin.vn) bằng username + password; thành công thì lưu vật phẩm Saladin Scroll (chứa username, password, accessToken) vào inventory của user.',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userIdentityHeaderSchema,
    query: userIdentityQuerySchema,
    payload: CommonMiddlewares.withAppUserUUIDPayload(
      Joi.object({
        username: Joi.string().trim().min(1).max(BAO_HIEM_PHI_NHAN_THO_USERNAME_MAX_LENGTH).required().description('Tên đăng nhập (số điện thoại) Saladin Pro'),
        password: Joi.string().min(1).max(BAO_HIEM_PHI_NHAN_THO_PASSWORD_MAX_LENGTH).required().description('Mật khẩu Saladin Pro'),
      }).required(),
    ),
  },
  handler: 'userLoginByUsername',
};

module.exports = {
  userLoginByUsernameRouteConfig,
};
