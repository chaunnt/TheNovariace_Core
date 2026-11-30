'use strict';

const Joi = require('joi');
const LocalStorageFunctions = require('../../ApiUtils/LocalStorageFunctions');
const {
  SAMPLE_MCP_MODULE_NAME,
  SAMPLE_MCP_RECORD_ID_FIELD,
  SAMPLE_MCP_RECORD_STATUS,
  SAMPLE_MCP_MODULE_ERROR,
} = require('../SampleModuleWithMCPConstants');

const sampleRecordStorageSchema = Joi.object({
  sampleRecordId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).required(),
  sampleName: Joi.string().min(1).max(255).required(),
  sampleDescription: Joi.string().allow('').max(2000).required(),
  sampleStatus: Joi.string().valid(...Object.values(SAMPLE_MCP_RECORD_STATUS)).required(),
  createdAt: Joi.string().isoDate().required(),
});
const sampleInsertStorageSchema = sampleRecordStorageSchema.fork([SAMPLE_MCP_RECORD_ID_FIELD], function (schema) {
  return schema.forbidden();
});

async function insert(data) {
  try {
    const result = sampleInsertStorageSchema.validate(data, { convert: false });
    if (result.error) {
      throw result.error;
    }
    return await LocalStorageFunctions.insertLocalStorageRecord(SAMPLE_MCP_MODULE_NAME, SAMPLE_MCP_RECORD_ID_FIELD, result.value);
  } catch (error) {
    throw new Error(SAMPLE_MCP_MODULE_ERROR.SAMPLE_MCP_STORAGE_FAILED);
  }
}

async function find(filter) {
  try {
    const records = await LocalStorageFunctions.readLocalStorage(SAMPLE_MCP_MODULE_NAME);
    const result = Joi.array().items(sampleRecordStorageSchema).unique(SAMPLE_MCP_RECORD_ID_FIELD).validate(records, { convert: false });
    if (result.error) {
      throw result.error;
    }
    return result.value.filter(function (record) {
      return Object.keys(filter).every(function (key) {
        return record[key] === filter[key];
      });
    });
  } catch (error) {
    throw new Error(SAMPLE_MCP_MODULE_ERROR.SAMPLE_MCP_STORAGE_FAILED);
  }
}

async function findById(sampleRecordId) {
  const records = await find({ sampleRecordId: sampleRecordId });
  return records[0];
}

module.exports = { insert, find, findById };