'use strict';

function toResponse(record) {
  return {
    sampleRecordId: record.sampleRecordId,
    sampleName: record.sampleName,
    sampleDescription: record.sampleDescription,
    sampleStatus: record.sampleStatus,
    createdAt: record.createdAt,
  };
}

module.exports = { toResponse };