/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';

const Joi = require('joi');
const { SAMPLE_MODULE_STATUS } = require('../SampleModuleConstants');
const { DEFAULT_PAGING, DEFAULT_ORDER } = require('../../Common/CommonConstant');
const CommonMiddlewares = require('../../../config/middleware');
const moduleName = 'SampleModule';
const headerSchema = Joi.object({}).unknown();

const orderSchema = Joi.object({
  key: Joi.string().required().example(DEFAULT_ORDER.key),
  value: Joi.string().valid('asc', 'desc').required().example(DEFAULT_ORDER.value),
});

const insertSampleSchema = Joi.object({
  sampleName: Joi.string().min(1).max(255).required(),
  sampleDescription: Joi.string().allow('', null),
  sampleStatus: Joi.number().valid(SAMPLE_MODULE_STATUS.ACTIVE, SAMPLE_MODULE_STATUS.INACTIVE),
  createdBy: Joi.number().integer().positive(),
});

const getSampleListSchema = Joi.object({
  filter: Joi.object().default({}).unknown(),
  skip: Joi.number().integer().min(0).default(DEFAULT_PAGING.SKIP),
  limit: Joi.number().integer().min(1).max(100).default(DEFAULT_PAGING.LIMIT),
  order: orderSchema,
});

const sampleModuleIdSchema = Joi.object({
  sampleModuleId: Joi.number().integer().positive().required(),
});

const updateSampleByIdSchema = Joi.object({
  sampleModuleId: Joi.number().integer().positive().required(),
  sampleName: Joi.string().min(1).max(255),
  sampleDescription: Joi.string().allow('', null),
  sampleStatus: Joi.number().valid(SAMPLE_MODULE_STATUS.ACTIVE, SAMPLE_MODULE_STATUS.INACTIVE),
});

const insertSampleRouteConfig = {
  tags: [moduleName],
  description: 'Tạo mới dữ liệu mẫu',
  validate: {
    headers: headerSchema,
    payload: insertSampleSchema,
  },
  handler: 'insertSample',
};

const getSampleListRouteConfig = {
  tags: [moduleName],
  description: 'Lấy danh sách dữ liệu mẫu',
  validate: {
    headers: headerSchema,
    payload: getSampleListSchema,
  },
  handler: 'getSampleList',
};

const getSampleDetailByIdRouteConfig = {
  tags: [moduleName],
  description: 'Lấy chi tiết dữ liệu mẫu',
  pre: [
    CommonMiddlewares.checkSystemApiKey,
  ],
  validate: {
    headers: headerSchema,
    payload: sampleModuleIdSchema,
  },
  handler: 'getSampleDetailById',
};

const updateSampleByIdRouteConfig = {
  tags: [moduleName],
  description: 'Cập nhật dữ liệu mẫu',
  validate: {
    headers: headerSchema,
    payload: updateSampleByIdSchema,
  },
  handler: 'updateSampleById',
};

const deleteSampleByIdRouteConfig = {
  tags: [moduleName],
  description: 'Xóa dữ liệu mẫu',
  validate: {
    headers: headerSchema,
    payload: sampleModuleIdSchema,
  },
  handler: 'deleteSampleById',
};

module.exports = {
  insertSampleRouteConfig,
  getSampleListRouteConfig,
  getSampleDetailByIdRouteConfig,
  updateSampleByIdRouteConfig,
  deleteSampleByIdRouteConfig,
};
