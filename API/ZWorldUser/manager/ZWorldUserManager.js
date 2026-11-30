'use strict';

const { createHash } = require('crypto');
const ZWorldUserLocalStorage = require('../resourceAccess/ZWorldUserLocalStorage');
const { applyTaskRewards, upsertUniqueInventoryItem, confirmInsuranceAgentContract } = require('../ZWorldUserFunctions');
const INVENTORY_ITEM_DEFINITIONS = require('../../ZWorldMeta/data/ZWorldAdventureInventoryItemDefinitions');
const { PARTNER_ITEM_CODES } = require('../../ZWorldMeta/data/ZWorldAdventureWorldMetaDefinitions');
const {
  ZWORLD_USER_PROGRESS_FIELDS,
  ZWORLD_USER_DEFAULT_PAGING,
  ZWORLD_USER_DETAIL_GUIDELINE,
  ZWORLD_USER_INVENTORY_GUIDELINE,
  ZWORLD_USER_SKILL_GUIDELINE,
  ZWORLD_USER_LOG_PREFIX,
  ZWORLD_USER_STORAGE_ERROR,
  ZWORLD_USER_SECRET_MISSING_ERROR,
  ZWORLD_USER_SECRET_ENVIRONMENT_VARIABLE,
  ZWORLD_USER_RESPONSE_GUIDELINE,
  ZWORLD_USER_INSURANCE_AGENT_CONTRACT,
  ZWORLD_USER_INSURANCE_AGENT_CONTRACT_GUIDELINE,
  ZWORLD_USER_INSURANCE_AGENT_REGISTRATION_GUIDELINE,
} = require('../ZWorldUserConstants');

const userRegistrationQueues = new Map();

function createUserAppUserUUID(username, registrationCreatedAt, secret) {
  const uuidCharacters = createHash('sha256')
    .update(username)
    .update(registrationCreatedAt)
    .update(secret)
    .digest('hex')
    .slice(0, 32)
    .split('');
  uuidCharacters[12] = '4';
  uuidCharacters[16] = ((parseInt(uuidCharacters[16], 16) & 3) | 8).toString(16);
  const uuidHash = uuidCharacters.join('');
  return `${uuidHash.slice(0, 8)}-${uuidHash.slice(8, 12)}-${uuidHash.slice(12, 16)}-${uuidHash.slice(16, 20)}-${uuidHash.slice(20)}`;
}

async function _registerByUserName(username) {
  const existingUserProfile = await ZWorldUserLocalStorage.getByUsername(username);
  if (existingUserProfile) {
    return existingUserProfile;
  }

  const secret = process.env[ZWORLD_USER_SECRET_ENVIRONMENT_VARIABLE];
  if (!secret) {
    throw ZWORLD_USER_SECRET_MISSING_ERROR;
  }

  const registrationCreatedAt = new Date().toISOString();
  const userProfile = await ZWorldUserLocalStorage.insert({
    username: username,
    AppUserUUID: createUserAppUserUUID(username, registrationCreatedAt, secret),
    registrationCreatedAt: registrationCreatedAt,
  });
  return userProfile;
}

async function registerByUserName(username) {
  try {
    const previousRegistration = userRegistrationQueues.get(username) || Promise.resolve();
    const pendingRegistration = previousRegistration.then(function () {
      return _registerByUserName(username);
    });
    const settledRegistration = pendingRegistration.then(
      () => undefined,
      () => undefined,
    );
    userRegistrationQueues.set(username, settledRegistration);
    let data;
    try {
      data = await pendingRegistration;
    } finally {
      if (userRegistrationQueues.get(username) === settledRegistration) {
        userRegistrationQueues.delete(username);
      }
    }
    return {
      data: data,
      total: 1,
      totalNextPage: 0,
      guideline: ZWORLD_USER_RESPONSE_GUIDELINE,
    };
  } catch (error) {
    console.error(ZWORLD_USER_LOG_PREFIX, error);
    if (error === ZWORLD_USER_SECRET_MISSING_ERROR) {
      throw error;
    }
    throw ZWORLD_USER_STORAGE_ERROR;
  }
}

async function getUserDetailByAppUserUUID(appUserUUID) {
  return await ZWorldUserLocalStorage.getById(appUserUUID);
}

async function getFairyStatus(appUserUUID) {
  try {
    const userStats = await ZWorldUserLocalStorage.getById(appUserUUID);
    const fairy = userStats && typeof userStats === 'object' ? userStats.fairy : undefined;
    const summoned = Boolean(fairy && fairy.summoned === true);
    return {
      data: { summoned: summoned, enabled: summoned && fairy.enabled === true },
      total: 1,
      totalNextPage: 0,
      guideline: ZWORLD_USER_RESPONSE_GUIDELINE,
    };
  } catch (error) {
    console.error(ZWORLD_USER_LOG_PREFIX, error);
    throw ZWORLD_USER_STORAGE_ERROR;
  }
}

async function updateCharacterStats(appUserUUID, characterStats) {
  try {
    const data = await ZWorldUserLocalStorage.updateById(appUserUUID, characterStats);
    if (!data) {
      throw ZWORLD_USER_STORAGE_ERROR;
    }
    return {
      data: data,
      total: 1,
      totalNextPage: 0,
      guideline: ZWORLD_USER_RESPONSE_GUIDELINE,
    };
  } catch (error) {
    console.error(ZWORLD_USER_LOG_PREFIX, error);
    throw ZWORLD_USER_STORAGE_ERROR;
  }
}

/**
 * Cộng phần thưởng nhiệm vụ cho user (gọi từ WorldTaskInfo khi completeUserWorldTask thành công).
 * Idempotent theo grant.taskKey: gọi lại cho cùng task sẽ không cộng thêm (alreadyRewarded = true).
 * @param {string} appUserUUID
 * @param {{taskKey: string, experienceRewards: Array, items: Array, skills: Array}} grant đã được WorldTaskInfo chuẩn hoá
 * @returns {Promise<{granted: object, alreadyRewarded: boolean}>}
 */
async function grantTaskRewards(appUserUUID, grant) {
  const result = await ZWorldUserLocalStorage.mutateById(appUserUUID, function (profile) {
    return applyTaskRewards(profile, grant);
  });
  if (!result) {
    throw ZWORLD_USER_STORAGE_ERROR;
  }
  return { granted: result.granted, alreadyRewarded: result.alreadyRewarded };
}

/**
 * Lưu (thêm mới hoặc ghi đè) 1 vật phẩm duy nhất theo itemCode vào inventory của user.
 * Dùng cho vật phẩm do hệ thống cấp ngoài nhiệm vụ (vd Saladin Scroll khi đăng nhập Saladin Pro).
 * @returns {Promise<object>} vật phẩm đã lưu
 */
async function saveUniqueInventoryItem(appUserUUID, item) {
  const result = await ZWorldUserLocalStorage.mutateById(appUserUUID, function (profile) {
    return upsertUniqueInventoryItem(profile, item);
  });
  if (!result) {
    throw ZWORLD_USER_STORAGE_ERROR;
  }
  return result.item;
}

function _getProfileList(profile, field) {
  return Array.isArray(profile[field]) ? profile[field] : [];
}

/** Chi tiết user: thông tin hồ sơ + tổng XP + số lượng item/skill (danh sách đầy đủ xem API riêng). */
async function getUserDetail(appUserUUID) {
  try {
    const profile = await ZWorldUserLocalStorage.getById(appUserUUID);
    if (!profile) {
      throw ZWORLD_USER_STORAGE_ERROR;
    }
    const data = { ...profile };
    delete data[ZWORLD_USER_PROGRESS_FIELDS.INVENTORY_ITEMS];
    delete data[ZWORLD_USER_PROGRESS_FIELDS.CHARACTER_SKILLS];
    data[ZWORLD_USER_PROGRESS_FIELDS.EXPERIENCE] = profile[ZWORLD_USER_PROGRESS_FIELDS.EXPERIENCE] || {};
    data[ZWORLD_USER_PROGRESS_FIELDS.REWARDED_TASK_KEYS] = _getProfileList(profile, ZWORLD_USER_PROGRESS_FIELDS.REWARDED_TASK_KEYS);
    data.inventoryItemCount = _getProfileList(profile, ZWORLD_USER_PROGRESS_FIELDS.INVENTORY_ITEMS).length;
    data.characterSkillCount = _getProfileList(profile, ZWORLD_USER_PROGRESS_FIELDS.CHARACTER_SKILLS).length;
    return { data: data, total: 1, totalNextPage: 0, guideline: ZWORLD_USER_DETAIL_GUIDELINE };
  } catch (error) {
    console.error(ZWORLD_USER_LOG_PREFIX, error);
    throw ZWORLD_USER_STORAGE_ERROR;
  }
}

/**
 * Danh sách vật phẩm trong kho, mới nhất trước.
 * @param {{filter?: {itemCode?: string, inventoryKey?: string, sourceTaskKey?: string}, skip?: number, limit?: number}} payload
 */
async function getInventoryItems(appUserUUID, payload = {}) {
  try {
    const profile = await ZWorldUserLocalStorage.getById(appUserUUID);
    if (!profile) {
      throw ZWORLD_USER_STORAGE_ERROR;
    }
    const filter = payload.filter || {};
    const skip = payload.skip ?? ZWORLD_USER_DEFAULT_PAGING.SKIP;
    const limit = payload.limit ?? ZWORLD_USER_DEFAULT_PAGING.LIMIT;
    const items = _getProfileList(profile, ZWORLD_USER_PROGRESS_FIELDS.INVENTORY_ITEMS)
      .filter(function (item) {
        return Object.keys(filter).every(function (key) {
          return item[key] === filter[key];
        });
      })
      .reverse();
    return {
      data: items.slice(skip, skip + limit),
      total: items.length,
      totalNextPage: Math.max(items.length - skip - limit, 0),
      guideline: ZWORLD_USER_INVENTORY_GUIDELINE,
    };
  } catch (error) {
    console.error(ZWORLD_USER_LOG_PREFIX, error);
    throw ZWORLD_USER_STORAGE_ERROR;
  }
}

/** Danh sách kỹ năng đã học của nhân vật. */
async function getCharacterSkills(appUserUUID) {
  try {
    const profile = await ZWorldUserLocalStorage.getById(appUserUUID);
    if (!profile) {
      throw ZWORLD_USER_STORAGE_ERROR;
    }
    const skills = _getProfileList(profile, ZWORLD_USER_PROGRESS_FIELDS.CHARACTER_SKILLS);
    return { data: skills, total: skills.length, totalNextPage: 0, guideline: ZWORLD_USER_SKILL_GUIDELINE };
  } catch (error) {
    console.error(ZWORLD_USER_LOG_PREFIX, error);
    throw ZWORLD_USER_STORAGE_ERROR;
  }
}

const INSURANCE_AGENT_CONTRACT_ITEM_DEFINITION = INVENTORY_ITEM_DEFINITIONS.find(function (definition) {
  return definition.itemCode === PARTNER_ITEM_CODES.NON_LIFE_INSURANCE_AGENT_CONTRACT;
});

function _findInsuranceAgentContractItem(profile) {
  return _getProfileList(profile, ZWORLD_USER_PROGRESS_FIELDS.INVENTORY_ITEMS).find(function (item) {
    return item.itemCode === INSURANCE_AGENT_CONTRACT_ITEM_DEFINITION.itemCode;
  });
}

/** Trả về đường dẫn + mô tả để mở web đăng ký đại lý bảo hiểm phi nhân thọ. */
async function getInsuranceAgentContractRegistration() {
  return {
    data: {
      url: ZWORLD_USER_INSURANCE_AGENT_CONTRACT.REGISTRATION_URL,
      description: ZWORLD_USER_INSURANCE_AGENT_CONTRACT.DESCRIPTION,
    },
    total: 1,
    totalNextPage: 0,
    guideline: ZWORLD_USER_INSURANCE_AGENT_REGISTRATION_GUIDELINE,
  };
}

/**
 * Kiểm tra trạng thái ký hợp đồng đại lý bảo hiểm.
 * Đã có item trong inventory => signed. Chưa có => gọi confirmInsuranceAgentContract; true thì lưu item vào inventory.
 */
async function checkInsuranceAgentContractStatus(appUserUUID) {
  try {
    const profile = await ZWorldUserLocalStorage.getById(appUserUUID);
    if (!profile) {
      throw ZWORLD_USER_STORAGE_ERROR;
    }
    let item = _findInsuranceAgentContractItem(profile);
    if (!item && (await confirmInsuranceAgentContract(profile)) === true) {
      const result = await ZWorldUserLocalStorage.mutateById(appUserUUID, function (currentProfile) {
        // Request khác có thể đã cấp item trong lúc chờ xác nhận: giữ nguyên item cũ
        const existingItem = _findInsuranceAgentContractItem(currentProfile);
        if (existingItem) {
          return { profile: currentProfile, item: existingItem };
        }
        return upsertUniqueInventoryItem(currentProfile, {
          itemCode: INSURANCE_AGENT_CONTRACT_ITEM_DEFINITION.itemCode,
          inventoryKey: INSURANCE_AGENT_CONTRACT_ITEM_DEFINITION.inventoryKey,
          name: INSURANCE_AGENT_CONTRACT_ITEM_DEFINITION.display.name,
          data: {
            ...INSURANCE_AGENT_CONTRACT_ITEM_DEFINITION.data,
            partner: ZWORLD_USER_INSURANCE_AGENT_CONTRACT.PARTNER,
            registrationUrl: ZWORLD_USER_INSURANCE_AGENT_CONTRACT.REGISTRATION_URL,
            confirmedAt: new Date().toISOString(),
          },
        });
      });
      if (!result) {
        throw ZWORLD_USER_STORAGE_ERROR;
      }
      item = result.item;
    }
    return {
      data: { signed: Boolean(item), item: item || null },
      total: 1,
      totalNextPage: 0,
      guideline: ZWORLD_USER_INSURANCE_AGENT_CONTRACT_GUIDELINE,
    };
  } catch (error) {
    console.error(ZWORLD_USER_LOG_PREFIX, error);
    throw ZWORLD_USER_STORAGE_ERROR;
  }
}

module.exports = {
  getInsuranceAgentContractRegistration,
  checkInsuranceAgentContractStatus,
  saveUniqueInventoryItem,
  grantTaskRewards,
  getUserDetail,
  getInventoryItems,
  getCharacterSkills,
  registerByUserName,
  getUserDetailByAppUserUUID,
  getFairyStatus,
  updateCharacterStats,
};