/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';

const { prepareInsertData, prepareUpdateData, calculateTotalNextPage } = require('../SampleModuleFunctions');
const { SAMPLE_MODULE_DEFAULT_ORDER, SAMPLE_MODULE_DEFAULT_PAGING, SAMPLE_MODULE_ERROR } = require('../SampleModuleConstants');
const {
  insert,
  find,
  findById,
  count,
  updateById,
  deleteById,
} = require('../resourceAccess/SampleModuleResourceAccess');
const { POPULAR_ERROR } = require('../../Common/CommonConstant');

async function insertSample(req, res) {
  try {
    const payload = req.body;
    const insertData = prepareInsertData(payload);
    const result = await insert(insertData);

    if (!result) {
      return res.status(500).json({ error: SAMPLE_MODULE_ERROR.SAMPLE_NOT_FOUND });
    }

    return res.json({ data: result });
  } catch (error) {
    return res.status(500).json({ error: POPULAR_ERROR.UNKNOWN_ERROR });
  }
}

async function getSampleList(req, res) {
  try {
    const payload = req.body;
    const filter = payload.filter || {};
    const skip = payload.skip || SAMPLE_MODULE_DEFAULT_PAGING.SKIP;
    const limit = payload.limit || SAMPLE_MODULE_DEFAULT_PAGING.LIMIT;
    const order = payload.order || SAMPLE_MODULE_DEFAULT_ORDER;
    const records = await find(filter, skip, limit, order);
    const total = await count(filter, order);
    const totalNextPage = calculateTotalNextPage(skip, limit, total * 1);

    return res.json({
      data: records || [],
      total: total * 1,
      totalNextPage: totalNextPage,
    });
  } catch (error) {
    return res.status(500).json({ error: POPULAR_ERROR.API_FAILED });
  }
}

async function getSampleDetailById(req, res) {
  try {
    const payload = req.body;
    const result = await findById(payload.sampleModuleId);

    if (!result) {
      return res.status(500).json({ error: POPULAR_ERROR.API_FAILED });
    }

    return res.json({ data: result });
  } catch (error) {
    return res.status(500).json({ error: POPULAR_ERROR.UNKNOWN_ERROR });
  }
}

async function updateSampleById(req, res) {
  try {
    const payload = req.body;
    const updateData = prepareUpdateData(payload);
    const result = await updateById(payload.sampleModuleId, updateData);

    if (!result) {
      return res.status(500).json({ error: POPULAR_ERROR.API_FAILED });
    }

    return res.json({ data: result });
  } catch (error) {
    return res.status(500).json({ error: POPULAR_ERROR.UNKNOWN_ERROR });
  }
}

async function deleteSampleById(req, res) {
  try {
    const payload = req.body;
    const result = await deleteById(payload.sampleModuleId);

    if (!result) {
      return res.status(500).json({ error: POPULAR_ERROR.API_FAILED });
    }

    return res.json({ data: result });
  } catch (error) {
    return res.status(500).json({ error: POPULAR_ERROR.UNKNOWN_ERROR });
  }
}

module.exports = {
  insertSample,
  getSampleList,
  getSampleDetailById,
  updateSampleById,
  deleteSampleById,
};
