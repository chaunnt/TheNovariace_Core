// GPTContentWriter/route/GPTContentWriterRoute.js
const Joi = require('joi');
const moment = require('moment');
const { STATION_NEW_CATEGORIES } = require('../GPTContentWriterConstants');
const { DATE_DB_SORT_FORMAT } = require('../../Common/CommonConstant');
const CommonMiddlewares = require('../../../config/middleware');
const moduleName = 'GPTContentWriter';

// ---- Schema dùng chung (có thể tái sử dụng) ----
const headerSchema = Joi.object({
  // authorization: Joi.string().required().description('JWT token for authentication'),
}).unknown();

const insertSchema = Joi.object({
  inputData: Joi.object().required().unknown(), // Dữ liệu đầu vào cho GPT, có thể là object bất kỳ
});


// ---- Cấu hình cho các API mới ----
const createPostContentForBaoDuongRouteConfig = {
  tags: [moduleName],
  description: 'Tạo bài viết cho danh mục Bảo dưỡng',
  pre: [
    CommonMiddlewares.checkSystemApiKey,
  ],
  // auth: { strategy: 'jwt' },
  validate: {
    headers: headerSchema,
    payload: insertSchema
  },
  handler: 'robotCreatePostContentForBaoDuong', // tên handler trong **manager.js
};

const createPostContentForSaladinXtraRouteConfig = {
  tags: [moduleName],
  description: 'Tạo bài viết cho danh mục SaladinXtra',
  pre: [
    CommonMiddlewares.checkSystemApiKey,
  ],
  // auth: { strategy: 'jwt' },
  validate: {
    headers: headerSchema,
    payload: insertSchema
  },
  handler: 'robotCreatePostContentForSaladinXtra',
};

const createPostContentForUpsaleBaoHiemTndsOtoRouteConfig = {
  tags: [moduleName],
  description: 'Tạo bài viết cho danh mục Upsale Bảo hiểm TNDS Ô tô',
  pre: [
    CommonMiddlewares.checkSystemApiKey,
  ],
  // auth: { strategy: 'jwt' },
  validate: {
    headers: headerSchema,
      payload: insertSchema
  },
  handler: 'robotCreatePostContentForUpsaleBaoHiemTndsOto',
};

const createPostContentForDailyBaoHiemRouteConfig = {
  tags: [moduleName],
  description: 'Tạo bài viết cho danh mục Daily Bảo hiểm',
  pre: [
    CommonMiddlewares.checkSystemApiKey,
  ],
  // auth: { strategy: 'jwt' },
  validate: {
    headers: headerSchema,
    payload: insertSchema
  },
  handler: 'robotCreatePostContentForDailyBaoHiem',
};

const createPostContentForDangKiemRouteConfig = {
  tags: [moduleName],
  description: 'Tạo bài viết cho danh mục Đăng kiểm',
  pre: [
    CommonMiddlewares.checkSystemApiKey,
  ],
  // auth: { strategy: 'jwt' },
  validate: {
    headers: headerSchema,
    payload: insertSchema
  },
  handler: 'robotCreatePostContentForDangKiem',
};

const testConfigRouteConfig = {
  tags: [moduleName],
  description: 'Test cấu hình route',
  // pre: [
  //   CommonMiddlewares.checkSystemApiKey,
  // ],
  // auth: { strategy: 'jwt' },
  validate: {
    headers: headerSchema,
    payload: insertSchema
  },
  handler: 'robotTestConfig',
};


module.exports = {
  createPostContentForBaoDuongRouteConfig,
  createPostContentForSaladinXtraRouteConfig,
  createPostContentForUpsaleBaoHiemTndsOtoRouteConfig,
  createPostContentForDailyBaoHiemRouteConfig,
  createPostContentForDangKiemRouteConfig,
  testConfigRouteConfig,
};