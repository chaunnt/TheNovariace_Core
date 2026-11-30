'use strict';

const SampleModuleWithMCPResourceAccess = require('./resourceAccess/SampleModuleWithMCPResourceAccess');
const SampleModuleWithMCPResponseModel = require('./model/SampleModuleWithMCPResponseModel');
const { SAMPLE_MCP_RECORD_STATUS, SAMPLE_MCP_DEFAULT_PAGING, SAMPLE_MCP_MODULE_ERROR } = require('./SampleModuleWithMCPConstants');

async function createSampleRecord(sampleName, sampleDescription = '', sampleStatus = SAMPLE_MCP_RECORD_STATUS.ACTIVE) {
  const record = await SampleModuleWithMCPResourceAccess.insert({
    sampleName: sampleName,
    sampleDescription: sampleDescription,
    sampleStatus: sampleStatus,
    createdAt: new Date().toISOString(),
  });
  return { data: SampleModuleWithMCPResponseModel.toResponse(record), total: 1, totalNextPage: 0 };
}

async function getSampleRecordList(filter = {}, skip = SAMPLE_MCP_DEFAULT_PAGING.SKIP, limit = SAMPLE_MCP_DEFAULT_PAGING.LIMIT) {
  const records = await SampleModuleWithMCPResourceAccess.find(filter);
  const data = records.slice(skip, skip + limit).map(function (record) {
    return SampleModuleWithMCPResponseModel.toResponse(record);
  });
  return { data: data, total: records.length, totalNextPage: Math.min(limit, Math.max(0, records.length - skip - limit)) };
}

async function getSampleRecordDetailById(sampleRecordId) {
  const record = await SampleModuleWithMCPResourceAccess.findById(sampleRecordId);
  if (!record) {
    throw new Error(SAMPLE_MCP_MODULE_ERROR.SAMPLE_MCP_RECORD_NOT_FOUND);
  }
  return { data: SampleModuleWithMCPResponseModel.toResponse(record), total: 1, totalNextPage: 0 };
}

module.exports = { createSampleRecord, getSampleRecordList, getSampleRecordDetailById };