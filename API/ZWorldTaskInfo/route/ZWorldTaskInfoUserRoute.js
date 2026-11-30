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
  WORLD_TASK_REQUIRED_LEVEL,
  WORLD_TASK_USER_STATUS,
  WORLD_TASK_USER_TASK_TYPE,
  WORLD_TASK_CONFIRMATION_STATUS,
} = require('../ZWorldTaskInfoConstants');
const CommonMiddlewares = require('../../../config/middleware');

const taskConfirmationIdentitySchema = {
  taskKey: Joi.string().trim().min(1).max(128).required(),
};

const userHeaderSchema = Joi.object({
  AppUserUUID: Joi.string().guid().optional().description('AppUserUUID; gửi qua header, query hoặc payload'),
}).unknown(true);
const userQuerySchema = Joi.object({
  AppUserUUID: Joi.string().guid().optional().description('AppUserUUID; gửi qua query, header hoặc payload'),
}).unknown(true);

const userGetUserWorldTaskListRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'User: xem danh sách nhiệm vụ ACTIVE',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userHeaderSchema,
    query: userQuerySchema,
    // withAppUserUUIDPayload: cho phép Agent/MCP gửi AppUserUUID trong payload
    payload: CommonMiddlewares.withAppUserUUIDPayload(Joi.object({
      filter: Joi.object({
        worldTaskInfoId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER),
        taskName: Joi.string().trim().min(1).max(255),
        taskType: Joi.string().valid(...Object.values(WORLD_TASK_TYPE)),
        taskStatus: Joi.string().valid(WORLD_TASK_STATUS.ACTIVE),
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
    }).prefs({ convert: false }).required()),
  },
  handler: 'userGetUserWorldTaskList',
};
const userGetUserWorldTaskDetailByIdRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'User: xem chi tiết nhiệm vụ ACTIVE',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userHeaderSchema,
    query: userQuerySchema,
    // withAppUserUUIDPayload: cho phép Agent/MCP gửi AppUserUUID trong payload
    payload: CommonMiddlewares.withAppUserUUIDPayload(Joi.object({
      worldTaskInfoId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).required(),
    }).prefs({ convert: false }).required()),
  },
  handler: 'userGetUserWorldTaskDetailById',
};

const userAcceptUserWorldTaskRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'User: nhận nhiệm vụ, lưu vào UserTasks_<AppUserUUID>_ACCEPTED.json và trả về toàn bộ nhiệm vụ của user',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userHeaderSchema,
    query: userQuerySchema,
    // withAppUserUUIDPayload: cho phép Agent/MCP gửi AppUserUUID trong payload
    payload: CommonMiddlewares.withAppUserUUIDPayload(Joi.object({
      task: Joi.object({
        type: Joi.string().valid(WORLD_TASK_USER_TASK_TYPE).required(),
        key: Joi.string().trim().min(1).max(128).required(),
        progress: Joi.object({
          status: Joi.string().valid(WORLD_TASK_USER_STATUS.ACCEPTED).required(),
          acceptedAt: Joi.string().isoDate().required(),
          evidence: Joi.array().max(100).required(),
        }).required(),
      }).unknown(true).required(),
    }).required()),
  },
  handler: 'userAcceptUserWorldTask',
};

const userUpdateUserWorldTaskStatusRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'User: cập nhật trạng thái nhiệm vụ đã nhận',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userHeaderSchema,
    query: userQuerySchema,
    // withAppUserUUIDPayload: cho phép Agent/MCP gửi AppUserUUID trong payload
    payload: CommonMiddlewares.withAppUserUUIDPayload(Joi.object({
      taskKey: Joi.string().trim().min(1).max(128).required(),
      status: Joi.string().valid(...Object.values(WORLD_TASK_USER_STATUS)).required(),
    }).required()),
  },
  handler: 'userUpdateUserWorldTaskStatus',
};

const userStartWorldTaskRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'Xác nhận bắt đầu nhiệm vụ và tạo/cập nhật tiến độ của user',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userHeaderSchema,
    query: userQuerySchema,
    // withAppUserUUIDPayload: cho phép Agent/MCP gửi AppUserUUID trong payload
    payload: CommonMiddlewares.withAppUserUUIDPayload(Joi.object({
      ...taskConfirmationIdentitySchema,
      taskName: Joi.string().trim().min(1).max(255).required(),
    }).prefs({ convert: false }).required()),
  },
  handler: 'userStartWorldTask',
};

const userUpdateWorldTaskInfoRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'Xác nhận cập nhật trạng thái đang làm/bị chặn và ghi chú nhiệm vụ',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userHeaderSchema,
    query: userQuerySchema,
    // withAppUserUUIDPayload: cho phép Agent/MCP gửi AppUserUUID trong payload
    payload: CommonMiddlewares.withAppUserUUIDPayload(Joi.object({
      ...taskConfirmationIdentitySchema,
      status: Joi.string().valid(WORLD_TASK_CONFIRMATION_STATUS.IN_PROGRESS, WORLD_TASK_CONFIRMATION_STATUS.BLOCKED),
      notes: Joi.string().max(5000).allow(''),
    }).or('status', 'notes').prefs({ convert: false }).required()),
  },
  handler: 'userUpdateWorldTaskInfo',
};

const userCompleteWorldTaskRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'Xác nhận hoàn thành nhiệm vụ; gửi itemData/evidence để nhận thưởng XP, vật phẩm, kỹ năng theo định nghĩa nhiệm vụ',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userHeaderSchema,
    query: userQuerySchema,
    // withAppUserUUIDPayload: cho phép Agent/MCP gửi AppUserUUID trong payload
    payload: CommonMiddlewares.withAppUserUUIDPayload(Joi.object({
      ...taskConfirmationIdentitySchema,
      notes: Joi.string().max(5000).allow(''),
      // Dữ liệu vật phẩm thưởng (vd MINECHO_CRYSTAL: platform, profileType, displayName, profileUrl, bio, verifiedAt).
      // Bắt buộc khi itemRewards của nhiệm vụ có dataSource = aiResult.itemData.
      itemData: Joi.object().unknown(true).description('Dữ liệu vật phẩm thưởng theo requiredFields của item definition'),
      // Bằng chứng hoàn thành theo objectiveKey (vd [{ objectiveKey: 'profile_ready', url, verifiedAt }])
      evidence: Joi.array().items(Joi.object().unknown(true)).max(100).description('Bằng chứng hoàn thành theo objectiveKey'),
    }).prefs({ convert: false }).required()),
  },
  handler: 'userCompleteWorldTask',
};

const userCancelWorldTaskRouteConfig = {
  tags: [WORLD_TASK_MODEL_NAME],
  description: 'Xác nhận hủy nhiệm vụ',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userHeaderSchema,
    query: userQuerySchema,
    // withAppUserUUIDPayload: cho phép Agent/MCP gửi AppUserUUID trong payload
    payload: CommonMiddlewares.withAppUserUUIDPayload(Joi.object({
      ...taskConfirmationIdentitySchema,
      notes: Joi.string().max(5000).allow(''),
    }).prefs({ convert: false }).required()),
  },
  handler: 'userCancelWorldTask',
};

module.exports = {
  userGetUserWorldTaskListRouteConfig,
  userGetUserWorldTaskDetailByIdRouteConfig,
  userAcceptUserWorldTaskRouteConfig,
  userUpdateUserWorldTaskStatusRouteConfig,
  userStartWorldTaskRouteConfig,
  userUpdateWorldTaskInfoRouteConfig,
  userCompleteWorldTaskRouteConfig,
  userCancelWorldTaskRouteConfig,
};