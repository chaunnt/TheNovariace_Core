'use strict';

const Joi = require('joi');
const { readLocalStorage, insertLocalStorageRecord, updateLocalStorageRecord } = require('../../ApiUtils/LocalStorageFunctions');
const {
  WORLD_TASK_MODEL_NAME,
  WORLD_TASK_PRIMARY_KEY,
  WORLD_TASK_STATUS,
  WORLD_TASK_TYPE,
  WORLD_TASK_DIFFICULTY,
  WORLD_TASK_REPEAT_TYPE,
  WORLD_TASK_DELETE_STATUS,
  WORLD_TASK_CURRENCY_TYPE,
  WORLD_TASK_EXPERIENCE_TYPE,
  WORLD_TASK_REPUTATION_TYPE,
  WORLD_TASK_TARGET_TYPE,
  WORLD_TASK_REQUIRED_LEVEL,
  WORLD_TASK_DEFAULT_PAGING,
  WORLD_TASK_DEFAULT_ORDER,
  WORLD_TASK_SORT_ASCENDING,
  WORLD_TASK_WRITABLE_FIELDS,
  WORLD_TASK_ERROR,
  WORLD_TASK_LOG_PREFIX,
} = require('../ZWorldTaskInfoConstants');

const rewardTypeSchema = Joi.string().trim().pattern(/^[A-Za-z][A-Za-z0-9_-]*$/).max(64).required();
const rewardAmountSchema = Joi.number().integer().min(1).max(Number.MAX_SAFE_INTEGER).required();
const taskStorageDataSchema = Joi.object({
  taskName: Joi.string().trim().min(1).max(255).required(),
  taskDescription: Joi.string().max(10000).allow('').required(),
  taskType: Joi.string().valid(...Object.values(WORLD_TASK_TYPE)).required(),
  taskStatus: Joi.string().valid(...Object.values(WORLD_TASK_STATUS)).required(),
  difficulty: Joi.string().valid(...Object.values(WORLD_TASK_DIFFICULTY)).required(),
  requiredLevel: Joi.number().integer().min(WORLD_TASK_REQUIRED_LEVEL.MINIMUM).max(WORLD_TASK_REQUIRED_LEVEL.MAXIMUM).required(),
  objectives: Joi.array().items(Joi.object({
    objectiveKey: rewardTypeSchema,
    description: Joi.string().trim().min(1).max(1000).required(),
    targetType: Joi.string().valid(...Object.values(WORLD_TASK_TARGET_TYPE)).required(),
    targetId: Joi.string().trim().min(1).max(128).allow(null),
    targetAmount: rewardAmountSchema,
  })).unique('objectiveKey').max(100).required(),
  currencyRewards: Joi.array().items(Joi.object({
    currencyType: Joi.string().valid(...Object.values(WORLD_TASK_CURRENCY_TYPE)).required(),
    amount: rewardAmountSchema,
  }))
    .unique('currencyType').max(50).required(),
  experienceRewards: Joi.array().items(Joi.object({
    experienceType: Joi.string().valid(...Object.values(WORLD_TASK_EXPERIENCE_TYPE)).required(),
    amount: rewardAmountSchema,
  }))
    .unique('experienceType').max(50).required(),
  reputationRewards: Joi.array().items(Joi.object({
    reputationType: Joi.string().valid(...Object.values(WORLD_TASK_REPUTATION_TYPE)).required(),
    amount: rewardAmountSchema,
  }))
    .unique('reputationType').max(50).required(),
  repeatType: Joi.string().valid(...Object.values(WORLD_TASK_REPEAT_TYPE)).required(),
  cooldownSeconds: Joi.number().integer().min(0).max(Number.MAX_SAFE_INTEGER).required(),
  availableFrom: Joi.string().isoDate().allow(null).required(),
  availableUntil: Joi.string().isoDate().allow(null).required(),
  location: Joi.string().max(255).allow('').required(),
  giverNpcCode: Joi.string().max(128).allow('').required(),
  iconUrl: Joi.string().uri({ scheme: ['http', 'https'] }).max(2048).allow('').required(),
  tags: Joi.array().items(Joi.string().trim().min(1).max(64)).unique().max(30).required(),
}).prefs({ convert: false }).required();
const taskStorageRecordSchema = taskStorageDataSchema.append({
  worldTaskInfoId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).required(),
  createdAt: Joi.string().isoDate().required(),
  updatedAt: Joi.string().isoDate().required(),
  isDeleted: Joi.number().valid(...Object.values(WORLD_TASK_DELETE_STATUS)).required(),
}).optional();
const taskStorageUpdateSchema = taskStorageDataSchema
  .fork(WORLD_TASK_WRITABLE_FIELDS, schema => schema.optional())
  .append({ isDeleted: Joi.number().valid(...Object.values(WORLD_TASK_DELETE_STATUS)) })
  .min(1);

function _handleStorageError(error) {
  console.error(WORLD_TASK_LOG_PREFIX, error);
  throw WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED;
}

async function _readWorldTaskRecords() {
  const records = await readLocalStorage(WORLD_TASK_MODEL_NAME);
  const validation = Joi.array().items(taskStorageRecordSchema).unique(WORLD_TASK_PRIMARY_KEY).validate(records);
  if (validation.error) {
    throw validation.error;
  }
  return records;
}

function _matchesFilter(record, filter) {
  if (record.isDeleted !== WORLD_TASK_DELETE_STATUS.AVAILABLE) {
    return false;
  }
  return Object.keys(filter).every(key => record[key] === filter[key]);
}

async function insert(data) {
  try {
    const validation = taskStorageDataSchema.validate(data);
    if (validation.error) {
      throw validation.error;
    }
    await _readWorldTaskRecords();
    const timestamp = new Date().toISOString();
    return await insertLocalStorageRecord(WORLD_TASK_MODEL_NAME, WORLD_TASK_PRIMARY_KEY, {
      ...validation.value,
      createdAt: timestamp,
      updatedAt: timestamp,
      isDeleted: WORLD_TASK_DELETE_STATUS.AVAILABLE,
    });
  } catch (error) {
    return _handleStorageError(error);
  }
}

async function find(filter = {}, skip = WORLD_TASK_DEFAULT_PAGING.SKIP, limit = WORLD_TASK_DEFAULT_PAGING.LIMIT, order = WORLD_TASK_DEFAULT_ORDER) {
  try {
    const records = await _readWorldTaskRecords();
    const filteredRecords = records.filter(record => _matchesFilter(record, filter));
    const direction = order.value === WORLD_TASK_SORT_ASCENDING ? 1 : -1;
    filteredRecords.sort(function (left, right) {
      if (left[order.key] === right[order.key]) {
        return (left[WORLD_TASK_PRIMARY_KEY] - right[WORLD_TASK_PRIMARY_KEY]) * direction;
      }
      if (left[order.key] > right[order.key]) {
        return direction;
      }
      return -direction;
    });
    return filteredRecords.slice(skip, skip + limit);
  } catch (error) {
    return _handleStorageError(error);
  }
}

async function findById(id) {
  try {
    const records = await _readWorldTaskRecords();
    const recordsById = new Map(records.map(record => [record[WORLD_TASK_PRIMARY_KEY], record]));
    const record = recordsById.get(id);
    if (record && record.isDeleted === WORLD_TASK_DELETE_STATUS.AVAILABLE) {
      return record;
    }
    return undefined;
  } catch (error) {
    return _handleStorageError(error);
  }
}

async function count(filter = {}) {
  try {
    const records = await _readWorldTaskRecords();
    return records.filter(record => _matchesFilter(record, filter)).length;
  } catch (error) {
    return _handleStorageError(error);
  }
}

async function updateById(id, data, expectedRecord) {
  try {
    const validation = taskStorageUpdateSchema.validate(data);
    if (validation.error) {
      throw validation.error;
    }
    await _readWorldTaskRecords();
    const filter = { isDeleted: WORLD_TASK_DELETE_STATUS.AVAILABLE };
    if (expectedRecord) {
      filter.availableFrom = expectedRecord.availableFrom;
      filter.availableUntil = expectedRecord.availableUntil;
    }
    return await updateLocalStorageRecord(
      WORLD_TASK_MODEL_NAME,
      WORLD_TASK_PRIMARY_KEY,
      id,
      { ...validation.value, updatedAt: new Date().toISOString() },
      filter,
    );
  } catch (error) {
    return _handleStorageError(error);
  }
}

async function deleteById(id) {
  try {
    return await updateById(id, { isDeleted: WORLD_TASK_DELETE_STATUS.DELETED });
  } catch (error) {
    return _handleStorageError(error);
  }
}

module.exports = {
  insert,
  find,
  findById,
  count,
  updateById,
  deleteById,
};