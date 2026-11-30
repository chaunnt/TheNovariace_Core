'use strict';

const Joi = require('joi');
const {
  WORLD_TASK_MODEL_NAME,
  WORLD_TASK_STATUS,
  WORLD_TASK_TYPE,
  WORLD_TASK_DIFFICULTY,
  WORLD_TASK_REPEAT_TYPE,
  WORLD_TASK_DEFAULT_PAGING,
  WORLD_TASK_SORT_FIELDS,
  WORLD_TASK_CURRENCY_TYPE,
  WORLD_TASK_EXPERIENCE_TYPE,
  WORLD_TASK_REPUTATION_TYPE,
  WORLD_TASK_TARGET_TYPE,
  WORLD_TASK_REQUIRED_LEVEL,
} = require('../ZWorldTaskInfoConstants');
const CommonMiddlewares = require('../../../config/middleware');

const headerSchema = Joi.object({}).unknown();
const taskIdentitySchema = Joi.object({
  worldTaskInfoId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).required(),
}).required();
const rewardTypeSchema = Joi.string().trim().pattern(/^[A-Za-z][A-Za-z0-9_-]*$/).max(64).required();
const rewardAmountSchema = Joi.number().integer().min(1).max(Number.MAX_SAFE_INTEGER).required();
const taskRequestFields = {
  taskName: Joi.string().trim().min(1).max(255),
  taskDescription: Joi.string().max(10000).allow(''),
  taskType: Joi.string().valid(...Object.values(WORLD_TASK_TYPE)),
  taskStatus: Joi.string().valid(...Object.values(WORLD_TASK_STATUS)),
  difficulty: Joi.string().valid(...Object.values(WORLD_TASK_DIFFICULTY)),
  requiredLevel: Joi.number().integer().min(WORLD_TASK_REQUIRED_LEVEL.MINIMUM).max(WORLD_TASK_REQUIRED_LEVEL.MAXIMUM),
  objectives: Joi.array().items(Joi.object({
    objectiveKey: rewardTypeSchema,
    description: Joi.string().trim().min(1).max(1000).required(),
    targetType: Joi.string().valid(...Object.values(WORLD_TASK_TARGET_TYPE)).required(),
    targetId: Joi.string().trim().min(1).max(128).allow(null),
    targetAmount: rewardAmountSchema,
  })).unique('objectiveKey').max(100),
  currencyRewards: Joi.array().items(Joi.object({
    currencyType: Joi.string().valid(...Object.values(WORLD_TASK_CURRENCY_TYPE)).required(),
    amount: rewardAmountSchema,
  })).unique('currencyType').max(50),
  experienceRewards: Joi.array().items(Joi.object({
    experienceType: Joi.string().valid(...Object.values(WORLD_TASK_EXPERIENCE_TYPE)).required(),
    amount: rewardAmountSchema,
  })).unique('experienceType').max(50),
  reputationRewards: Joi.array().items(Joi.object({
    reputationType: Joi.string().valid(...Object.values(WORLD_TASK_REPUTATION_TYPE)).required(),
    amount: rewardAmountSchema,
  })).unique('reputationType').max(50),
  repeatType: Joi.string().valid(...Object.values(WORLD_TASK_REPEAT_TYPE)),
  cooldownSeconds: Joi.number().integer().min(0).max(Number.MAX_SAFE_INTEGER),
  availableFrom: Joi.string().isoDate().allow(null),
  availableUntil: Joi.string().isoDate().allow(null),
  location: Joi.string().max(255).allow(''),
  giverNpcCode: Joi.string().max(128).allow(''),
  iconUrl: Joi.string().uri({ scheme: ['http', 'https'] }).max(2048).allow(''),
  tags: Joi.array().items(Joi.string().trim().min(1).max(64)).unique().max(30),
};

const adminInsertWorldTaskRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'Tạo định nghĩa nhiệm vụ và các phần thưởng',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: headerSchema,
    payload: Joi.object({
      ...taskRequestFields,
      taskName: Joi.string().trim().min(1).max(255).required(),
    }).required(),
  },
  handler: 'adminInsertWorldTask',
};
const adminGetWorldTaskListRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'Lọc, sắp xếp và phân trang danh sách nhiệm vụ',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: headerSchema,
    payload: Joi.object({
      filter: Joi.object({
        worldTaskInfoId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER),
        taskName: Joi.string().trim().min(1).max(255),
        taskType: Joi.string().valid(...Object.values(WORLD_TASK_TYPE)),
        taskStatus: Joi.string().valid(...Object.values(WORLD_TASK_STATUS)),
        difficulty: Joi.string().valid(...Object.values(WORLD_TASK_DIFFICULTY)),
        repeatType: Joi.string().valid(...Object.values(WORLD_TASK_REPEAT_TYPE)),
        requiredLevel: Joi.number().integer().min(WORLD_TASK_REQUIRED_LEVEL.MINIMUM).max(WORLD_TASK_REQUIRED_LEVEL.MAXIMUM),
        giverNpcCode: Joi.string().max(128),
        location: Joi.string().max(255),
      }),
      skip: Joi.number().integer().min(0).max(Number.MAX_SAFE_INTEGER),
      limit: Joi.number().integer().min(1).max(WORLD_TASK_DEFAULT_PAGING.MAX_LIMIT),
      order: Joi.object({
        key: Joi.string().valid(...WORLD_TASK_SORT_FIELDS).required(),
        value: Joi.string().valid('asc', 'desc').required(),
      }),
    }).required(),
  },
  handler: 'adminGetWorldTaskList',
};
const adminGetWorldTaskDetailByIdRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'Lấy chi tiết nhiệm vụ theo ID',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: { headers: headerSchema, payload: taskIdentitySchema },
  handler: 'adminGetWorldTaskDetailById',
};
const adminUpdateWorldTaskByIdRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'Cập nhật thông tin hoặc phần thưởng nhiệm vụ',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: headerSchema,
    payload: Joi.object({
      ...taskRequestFields,
      worldTaskInfoId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).required(),
    }).required(),
  },
  handler: 'adminUpdateWorldTaskById',
};
const adminDeleteWorldTaskByIdRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'Xóa mềm nhiệm vụ',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: { 
    headers: headerSchema, 
    payload: taskIdentitySchema 
  },
  handler: 'adminDeleteWorldTaskById',
};

module.exports = {
  adminInsertWorldTaskRouteConfig,
  adminGetWorldTaskListRouteConfig,
  adminGetWorldTaskDetailByIdRouteConfig,
  adminUpdateWorldTaskByIdRouteConfig,
  adminDeleteWorldTaskByIdRouteConfig,
};