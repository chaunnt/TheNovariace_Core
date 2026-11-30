'use strict';

const Joi = require('joi');
const express = require('express');
const { rateLimit } = require('express-rate-limit');
const CommonMiddlewares = require('../../../config/middleware');
const { SAMPLE_MCP_MODULE_NAME, SAMPLE_MCP_RECORD_STATUS, SAMPLE_MCP_DEFAULT_PAGING } = require('../SampleModuleWithMCPConstants');

const SAMPLE_MCP_RATE_WINDOW_MS = 15 * 60 * 1000;
const SAMPLE_MCP_RATE_LIMIT_MESSAGE = { error: 'SAMPLE_MCP_TOO_MANY_REQUESTS' };
const ratelimit = express.Router();

ratelimit.use(
  ['/mcp/SampleModuleWithMCP', '/SampleModuleWithMCP'],
  rateLimit({
    windowMs: SAMPLE_MCP_RATE_WINDOW_MS,
    limit: 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: SAMPLE_MCP_RATE_LIMIT_MESSAGE,
  }),
);

const headerSchema = Joi.object({
  apikey: Joi.string().max(2048).required().description('SYSTEM_API_KEY; gửi qua header HTTP, không truyền trong arguments MCP'),
}).unknown(true);

const adminCreateSampleRecordRouteConfig = {
  tags: [SAMPLE_MCP_MODULE_NAME],
  description: 'Tạo bản ghi mẫu trong JSON cục bộ. Chỉ gọi khi người dùng đã xác nhận thao tác tạo dữ liệu.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: headerSchema,
    payload: Joi.object({
      sampleName: Joi.string().min(1).max(255).required().description('Tên bản ghi mẫu'),
      sampleDescription: Joi.string().allow('').max(2000).default('').description('Mô tả bản ghi mẫu'),
      sampleStatus: Joi.string()
        .valid(...Object.values(SAMPLE_MCP_RECORD_STATUS))
        .default(SAMPLE_MCP_RECORD_STATUS.ACTIVE)
        .description('Trạng thái ACTIVE hoặc INACTIVE'),
    }).required(),
  },
  handler: 'adminCreateSampleRecord',
};

const adminGetSampleRecordListRouteConfig = {
  tags: [SAMPLE_MCP_MODULE_NAME],
  description: 'Đọc danh sách bản ghi mẫu; lọc chính xác theo trạng thái, phân trang với skip/limit, thứ tự ID tăng dần.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: headerSchema,
    payload: Joi.object({
      filter: Joi.object({
        sampleStatus: Joi.string().valid(...Object.values(SAMPLE_MCP_RECORD_STATUS)),
      }).default({}),
      skip: Joi.number().integer().min(0).max(Number.MAX_SAFE_INTEGER).strict().default(SAMPLE_MCP_DEFAULT_PAGING.SKIP),
      limit: Joi.number().integer().min(1).max(SAMPLE_MCP_DEFAULT_PAGING.MAX_LIMIT).strict().default(SAMPLE_MCP_DEFAULT_PAGING.LIMIT),
    }).required(),
  },
  handler: 'adminGetSampleRecordList',
};

const adminGetSampleRecordDetailByIdRouteConfig = {
  tags: [SAMPLE_MCP_MODULE_NAME],
  description: 'Đọc chi tiết bản ghi mẫu theo sampleRecordId trả về từ API tạo hoặc danh sách; không tự đoán ID.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: headerSchema,
    payload: Joi.object({
      sampleRecordId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).strict().required().description('ID bản ghi mẫu'),
    }).required(),
  },
  handler: 'adminGetSampleRecordDetailById',
};

module.exports = { ratelimit, adminCreateSampleRecordRouteConfig, adminGetSampleRecordListRouteConfig, adminGetSampleRecordDetailByIdRouteConfig };