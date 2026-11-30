'use strict';

const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const Joi = require('joi');
const { mergeCharacterStats, omitProgressFields } = require('../ZWorldUserFunctions');
const {
  ZWORLD_USER_STORAGE_DIRECTORY,
  ZWORLD_USER_FILE_ENCODING,
  ZWORLD_USER_MISSING_FILE_CODE,
  ZWORLD_USER_FILE_EXISTS_ERROR_CODE,
  ZWORLD_USER_USERNAME_MAX_LENGTH,
  ZWORLD_USER_USERNAME_FILE_PATTERN,
} = require('../ZWorldUserConstants');

const ZWORLD_USER_STORAGE_ROOT = path.resolve(__dirname, '../../..', ZWORLD_USER_STORAGE_DIRECTORY);
const ZWORLD_USER_CREATE_FLAG = 'wx';
const ZWORLD_USER_UUID_SCHEMA = Joi.string().guid().required();
const ZWORLD_USER_PROFILE_SCHEMA = Joi.object({
  username: Joi.string().trim().min(1).max(ZWORLD_USER_USERNAME_MAX_LENGTH).pattern(ZWORLD_USER_USERNAME_FILE_PATTERN).required(),
  AppUserUUID: ZWORLD_USER_UUID_SCHEMA,
  registrationCreatedAt: Joi.string().isoDate().required(),
})
  .unknown(true)
  .required();
const userStatsWriteQueues = new Map();

async function readUserProfile(filePath) {
  try {
    const data = JSON.parse(await fs.readFile(filePath, ZWORLD_USER_FILE_ENCODING));
    const validation = ZWORLD_USER_PROFILE_SCHEMA.validate(data);
    if (validation.error) {
      throw validation.error;
    }
    return validation.value;
  } catch (error) {
    if (error.code === ZWORLD_USER_MISSING_FILE_CODE) {
      return undefined;
    }
    throw error;
  }
}

async function writeUserProfile(filePath, data) {
  await fs.mkdir(ZWORLD_USER_STORAGE_ROOT, { recursive: true });
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporaryPath, JSON.stringify(data, null, 2), {
      encoding: ZWORLD_USER_FILE_ENCODING,
      flag: ZWORLD_USER_CREATE_FLAG,
      mode: 0o600,
    });
    await fs.rename(temporaryPath, filePath);
  } finally {
    await fs.rm(temporaryPath, { force: true });
  }
}

async function getUserFilePathByUsername(username) {
  let fileNames;
  try {
    fileNames = await fs.readdir(ZWORLD_USER_STORAGE_ROOT);
  } catch (error) {
    if (error.code === ZWORLD_USER_MISSING_FILE_CODE) {
      return undefined;
    }
    throw error;
  }

  const fileNamePrefix = `${username}_`;
  const fileName = fileNames.find(function (candidateFileName) {
    return candidateFileName.startsWith(fileNamePrefix) && candidateFileName.endsWith('.json');
  });
  return fileName ? path.join(ZWORLD_USER_STORAGE_ROOT, fileName) : undefined;
}

async function getUserFilePathById(appUserUUID) {
  const validation = ZWORLD_USER_UUID_SCHEMA.validate(appUserUUID);
  if (validation.error) {
    throw validation.error;
  }

  let fileNames;
  try {
    fileNames = await fs.readdir(ZWORLD_USER_STORAGE_ROOT);
  } catch (error) {
    if (error.code === ZWORLD_USER_MISSING_FILE_CODE) {
      return undefined;
    }
    throw error;
  }

  const fileNameSuffix = `_${appUserUUID}.json`;
  const fileName = fileNames.find(function (candidateFileName) {
    return candidateFileName.endsWith(fileNameSuffix);
  });
  return fileName ? path.join(ZWORLD_USER_STORAGE_ROOT, fileName) : undefined;
}

async function insert(data) {
  const validation = ZWORLD_USER_PROFILE_SCHEMA.validate(data);
  if (validation.error) {
    throw validation.error;
  }

  const filePath = path.join(ZWORLD_USER_STORAGE_ROOT, `${validation.value.username}_${validation.value.AppUserUUID}.json`);
  await fs.mkdir(ZWORLD_USER_STORAGE_ROOT, { recursive: true });
  try {
    await fs.writeFile(filePath, JSON.stringify(validation.value, null, 2), {
      encoding: ZWORLD_USER_FILE_ENCODING,
      flag: ZWORLD_USER_CREATE_FLAG,
      mode: 0o600,
    });
    return validation.value;
  } catch (error) {
    if (error.code === ZWORLD_USER_FILE_EXISTS_ERROR_CODE) {
      return await readUserProfile(filePath);
    }
    throw error;
  }
}

async function applyUserProfileUpdate(filePath, updates) {
  const current = await readUserProfile(filePath);
  if (!current) {
    return undefined;
  }
  // Client không được ghi đè XP/inventory/skill; các field này chỉ đổi qua mutateById khi nhận thưởng nhiệm vụ.
  const data = mergeCharacterStats(current, omitProgressFields(updates));
  data.username = current.username;
  data.AppUserUUID = current.AppUserUUID;
  await writeUserProfile(filePath, data);
  return data;
}

async function getById(appUserUUID) {
  const filePath = await getUserFilePathById(appUserUUID);
  return filePath ? readUserProfile(filePath) : undefined;
}

async function getByUsername(username) {
  const filePath = await getUserFilePathByUsername(username);
  return filePath ? readUserProfile(filePath) : undefined;
}

/**
 * Xếp hàng các thao tác ghi hồ sơ theo AppUserUUID để các request đồng thời
 * (updateCharacterStats, nhận thưởng nhiệm vụ) không ghi đè dữ liệu của nhau.
 */
async function queueProfileWrite(appUserUUID, writeOperation) {
  const previousWrite = userStatsWriteQueues.get(appUserUUID) || Promise.resolve();
  const pendingWrite = previousWrite.then(function () {
    return getUserFilePathById(appUserUUID).then(function (filePath) {
      return filePath ? writeOperation(filePath) : undefined;
    });
  });
  const settledWrite = pendingWrite.then(
    () => undefined,
    () => undefined,
  );
  userStatsWriteQueues.set(appUserUUID, settledWrite);
  try {
    return await pendingWrite;
  } finally {
    if (userStatsWriteQueues.get(appUserUUID) === settledWrite) {
      userStatsWriteQueues.delete(appUserUUID);
    }
  }
}

async function updateById(appUserUUID, updates) {
  return queueProfileWrite(appUserUUID, function (filePath) {
    return applyUserProfileUpdate(filePath, updates);
  });
}

/**
 * Đọc hồ sơ, chạy mutator (hàm thuần trả về { profile, ...kết quả khác }) rồi ghi lại trong cùng hàng đợi.
 * Dùng cho các thay đổi do server quyết định như cộng thưởng nhiệm vụ.
 * @returns {Promise<object|undefined>} kết quả của mutator, undefined nếu không tìm thấy user
 */
async function mutateById(appUserUUID, mutator) {
  return queueProfileWrite(appUserUUID, async function (filePath) {
    const current = await readUserProfile(filePath);
    if (!current) {
      return undefined;
    }
    const result = mutator(current);
    const data = { ...result.profile, username: current.username, AppUserUUID: current.AppUserUUID };
    if (result.profile !== current) {
      await writeUserProfile(filePath, data);
    }
    return { ...result, profile: data };
  });
}

module.exports = {
  insert,
  getByUsername,
  getById,
  updateById,
  mutateById,
};