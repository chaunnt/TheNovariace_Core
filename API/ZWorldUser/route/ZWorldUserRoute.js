'use strict';

const Joi = require('joi');
const CommonMiddlewares = require('../../../config/middleware');
const ZWorldUserManager = require('../manager/ZWorldUserManager');
const { version: APP_VERSION } = require('../../../package.json');
const {
  ZWORLD_USER_MODEL_NAME,
  ZWORLD_USER_USERNAME_MAX_LENGTH,
  ZWORLD_USER_USERNAME_FILE_PATTERN,
  ZWORLD_USER_DEFAULT_PAGING,
} = require('../ZWorldUserConstants');

async function userRegisterByUserName(req, res) {
  try {
    return res.json(await ZWorldUserManager.registerByUserName(req.body.username));
  } catch (error) {
    return res.status(500).json({ error: error });
  }
}

async function userGetFairyStatus(req, res) {
  try {
    return res.json(await ZWorldUserManager.getFairyStatus(req.AppUserUUID));
  } catch (error) {
    return res.status(500).json({ error: error });
  }
}

async function userUpdateCharacterStats(req, res) {
  try {
    return res.json(await ZWorldUserManager.updateCharacterStats(req.AppUserUUID, req.body.CharacterStats));
  } catch (error) {
    return res.status(500).json({ error: error });
  }
}

async function userHealthCheck(req, res) {
  return res.json({ status: 'OK', version: APP_VERSION });
}

async function userGetUserDetail(req, res) {
  try {
    return res.json(await ZWorldUserManager.getUserDetail(req.AppUserUUID));
  } catch (error) {
    return res.status(500).json({ error: error });
  }
}

async function userGetInventoryItems(req, res) {
  try {
    return res.json(await ZWorldUserManager.getInventoryItems(req.AppUserUUID, req.body));
  } catch (error) {
    return res.status(500).json({ error: error });
  }
}

async function userGetCharacterSkills(req, res) {
  try {
    return res.json(await ZWorldUserManager.getCharacterSkills(req.AppUserUUID));
  } catch (error) {
    return res.status(500).json({ error: error });
  }
}

async function userGetInsuranceAgentContractRegistration(req, res) {
  try {
    return res.json(await ZWorldUserManager.getInsuranceAgentContractRegistration());
  } catch (error) {
    return res.status(500).json({ error: error });
  }
}

async function userCheckInsuranceAgentContractStatus(req, res) {
  try {
    return res.json(await ZWorldUserManager.checkInsuranceAgentContractStatus(req.AppUserUUID));
  } catch (error) {
    return res.status(500).json({ error: error });
  }
}

const userIdentityHeaderSchema = Joi.object({
  AppUserUUID: Joi.string().guid().optional().description('AppUserUUID; gửi qua header, query hoặc payload'),
}).unknown(true);
const userIdentityQuerySchema = Joi.object({
  AppUserUUID: Joi.string().guid().optional().description('AppUserUUID; gửi qua query, header hoặc payload'),
}).unknown(true);

const userRegisterByUserNameRouteConfig = {
  tags: [ZWORLD_USER_MODEL_NAME],
  description: 'Tạo hoặc lấy hồ sơ ZWorld theo username; AppUserUUID là API key của hồ sơ.',
  pre: [CommonMiddlewares.checkSystemApiKey],
  validate: {
    headers: Joi.object({
      apikey: Joi.string()
        .max(2048)
        .required()
        .description('SYSTEM_API_KEY; gửi qua header HTTP, không truyền trong arguments MCP'),
    }).unknown(true),
    payload: Joi.object({
      username: Joi.string()
        .trim()
        .min(1)
        .max(ZWORLD_USER_USERNAME_MAX_LENGTH)
        .pattern(ZWORLD_USER_USERNAME_FILE_PATTERN)
        .required(),
    }).required(),
  },
  handler: 'userRegisterByUserName',
};

const userGetFairyStatusRouteConfig = {
  tags: [ZWORLD_USER_MODEL_NAME],
  description: 'Lấy trạng thái Fairy của người chơi theo AppUserUUID',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userIdentityHeaderSchema,
    query: userIdentityQuerySchema,
    // Route không có payload riêng: vẫn khai báo để Agent/MCP gửi AppUserUUID trong payload
    payload: CommonMiddlewares.withAppUserUUIDPayload(),
  },
  handler: 'userGetFairyStatus',
};

const userUpdateCharacterStatsRouteConfig = {
  tags: [ZWORLD_USER_MODEL_NAME],
  description: 'Lưu các field CharacterStats được gửi lên theo AppUserUUID, giữ nguyên các field khác',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userIdentityHeaderSchema,
    query: userIdentityQuerySchema,
    // withAppUserUUIDPayload: cho phép Agent/MCP gửi AppUserUUID trong payload
    payload: CommonMiddlewares.withAppUserUUIDPayload(Joi.object({
      CharacterStats: Joi.object().unknown(true).required(),
    }).required()),
  },
  handler: 'userUpdateCharacterStats',
};

const userGetUserDetailRouteConfig = {
  tags: [ZWORLD_USER_MODEL_NAME],
  description: 'Xem chi tiết user: hồ sơ, tổng kinh nghiệm (experience), số vật phẩm/kỹ năng và các task đã nhận thưởng',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userIdentityHeaderSchema,
    query: userIdentityQuerySchema,
    payload: CommonMiddlewares.withAppUserUUIDPayload(),
  },
  handler: 'userGetUserDetail',
};

const userGetInventoryItemsRouteConfig = {
  tags: [ZWORLD_USER_MODEL_NAME],
  description: 'Xem danh sách vật phẩm trong kho (inventory) của user, mới nhất trước',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userIdentityHeaderSchema,
    query: userIdentityQuerySchema,
    payload: CommonMiddlewares.withAppUserUUIDPayload(
      Joi.object({
        filter: Joi.object({
          itemCode: Joi.string().max(128),
          inventoryKey: Joi.string().max(128),
          sourceTaskKey: Joi.string().max(128),
        }),
        skip: Joi.number().integer().min(0).max(Number.MAX_SAFE_INTEGER),
        limit: Joi.number().integer().min(1).max(ZWORLD_USER_DEFAULT_PAGING.MAX_LIMIT),
      }),
    ),
  },
  handler: 'userGetInventoryItems',
};

const userGetCharacterSkillsRouteConfig = {
  tags: [ZWORLD_USER_MODEL_NAME],
  description: 'Xem danh sách kỹ năng nhân vật (character skills) user đã học',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userIdentityHeaderSchema,
    query: userIdentityQuerySchema,
    payload: CommonMiddlewares.withAppUserUUIDPayload(),
  },
  handler: 'userGetCharacterSkills',
};

const userGetInsuranceAgentContractRegistrationRouteConfig = {
  tags: [ZWORLD_USER_MODEL_NAME],
  description: 'Lấy đường dẫn và mô tả để mở web đăng ký hợp đồng đại lý bảo hiểm phi nhân thọ',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userIdentityHeaderSchema,
    query: userIdentityQuerySchema,
    payload: CommonMiddlewares.withAppUserUUIDPayload(),
  },
  handler: 'userGetInsuranceAgentContractRegistration',
};

const userCheckInsuranceAgentContractStatusRouteConfig = {
  tags: [ZWORLD_USER_MODEL_NAME],
  description: 'Kiểm tra trạng thái ký hợp đồng đại lý bảo hiểm; nếu đã xác nhận ký thì cấp item Hợp đồng đại lý bảo hiểm vào inventory',
  pre: [CommonMiddlewares.verifyAppUserUUID],
  validate: {
    headers: userIdentityHeaderSchema,
    query: userIdentityQuerySchema,
    payload: CommonMiddlewares.withAppUserUUIDPayload(),
  },
  handler: 'userCheckInsuranceAgentContractStatus',
};

const userHealthCheckRouteConfig = {
  tags: [ZWORLD_USER_MODEL_NAME],
  description: 'Kiểm tra trạng thái server, trả về status và version code',
  handler: 'userHealthCheck',
};

module.exports = {
  userGetInsuranceAgentContractRegistrationRouteConfig,
  userCheckInsuranceAgentContractStatusRouteConfig,
  userGetInsuranceAgentContractRegistration,
  userCheckInsuranceAgentContractStatus,
  userGetUserDetailRouteConfig,
  userGetInventoryItemsRouteConfig,
  userGetCharacterSkillsRouteConfig,
  userGetUserDetail,
  userGetInventoryItems,
  userGetCharacterSkills,
  userHealthCheckRouteConfig,
  userHealthCheck,
  userRegisterByUserNameRouteConfig,
  userGetFairyStatusRouteConfig,
  userUpdateCharacterStatsRouteConfig,
  userRegisterByUserName,
  userGetFairyStatus,
  userUpdateCharacterStats,
};