'use strict';

const SampleModuleWithMCPFunctions = require('../SampleModuleWithMCPFunctions');
const { SAMPLE_MCP_MODULE_ERROR } = require('../SampleModuleWithMCPConstants');
const { POPULAR_ERROR } = require('../../Common/CommonConstant');

const SAMPLE_MCP_PUBLIC_ERROR_CODES = Object.values(SAMPLE_MCP_MODULE_ERROR);
const SAMPLE_MCP_HANDLER_ERROR_LOG = 'SampleModuleWithMCP request failed:';

function sendErrorResponse(res, error) {
  if (error.message === SAMPLE_MCP_MODULE_ERROR.SAMPLE_MCP_RECORD_NOT_FOUND) {
    return res.status(404).json({ error: error.message });
  }
  console.error(SAMPLE_MCP_HANDLER_ERROR_LOG, error);
  if (SAMPLE_MCP_PUBLIC_ERROR_CODES.includes(error.message)) {
    return res.status(500).json({ error: error.message });
  }
  return res.status(500).json({ error: POPULAR_ERROR.UNKNOWN_ERROR });
}

async function adminCreateSampleRecord(req, res) {
  try {
    const result = await SampleModuleWithMCPFunctions.createSampleRecord(req.body.sampleName, req.body.sampleDescription, req.body.sampleStatus);
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminGetSampleRecordList(req, res) {
  try {
    const result = await SampleModuleWithMCPFunctions.getSampleRecordList(req.body.filter, req.body.skip, req.body.limit);
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminGetSampleRecordDetailById(req, res) {
  try {
    const result = await SampleModuleWithMCPFunctions.getSampleRecordDetailById(req.body.sampleRecordId);
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

module.exports = { adminCreateSampleRecord, adminGetSampleRecordList, adminGetSampleRecordDetailById };