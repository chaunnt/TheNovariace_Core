/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';

const { SAMPLE_MODULE_STATUS, SAMPLE_MODULE_DEFAULT_PAGING } = require('./SampleModuleConstants');

function isValidSampleStatus(sampleStatus) {
  return sampleStatus === SAMPLE_MODULE_STATUS.ACTIVE || sampleStatus === SAMPLE_MODULE_STATUS.INACTIVE;
}

function prepareInsertData(payload) {
  const insertData = {
    sampleName: payload.sampleName,
    sampleDescription: payload.sampleDescription,
    sampleStatus: isValidSampleStatus(payload.sampleStatus) ? payload.sampleStatus : SAMPLE_MODULE_STATUS.ACTIVE,
  };

  if (payload.createdBy !== undefined && payload.createdBy !== null) {
    insertData.createdBy = payload.createdBy;
  }

  return insertData;
}

function prepareUpdateData(payload) {
  const updateData = {};

  if (payload.sampleName !== undefined) {
    updateData.sampleName = payload.sampleName;
  }

  if (payload.sampleDescription !== undefined) {
    updateData.sampleDescription = payload.sampleDescription;
  }

  if (isValidSampleStatus(payload.sampleStatus)) {
    updateData.sampleStatus = payload.sampleStatus;
  }

  return updateData;
}

function calculateTotalNextPage(skip, limit, total) {
  const safeSkip = Number.isInteger(skip) && skip >= 0 ? skip : SAMPLE_MODULE_DEFAULT_PAGING.SKIP;
  const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : SAMPLE_MODULE_DEFAULT_PAGING.LIMIT;
  const safeTotal = Number.isInteger(total) && total > 0 ? total : 0;
  const nextPageStartIndex = safeSkip + safeLimit;

  if (nextPageStartIndex >= safeTotal) {
    return 0;
  }

  const remainingTotal = safeTotal - nextPageStartIndex;
  return Math.min(safeLimit, remainingTotal);
}

module.exports = {
  prepareInsertData,
  prepareUpdateData,
  calculateTotalNextPage,
  isValidSampleStatus,
};
