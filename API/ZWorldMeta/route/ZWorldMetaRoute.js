'use strict';

const Joi = require('joi');
const ZWorldMetaManager = require('../manager/ZWorldMetaManager');

async function userGetMetaData(req, res) {
  try {
    return res.json(ZWorldMetaManager.getMetaData());
  } catch (error) {
    return res.status(500).json({ error: error });
  }
}

const userGetMetaDataRouteConfig = {
  tags: ['ZWorldMeta'],
  description: 'Lấy metadata và các định nghĩa dữ liệu của ZWorld Adventure',
  pre: [],
  validate: {
    headers: Joi.object({}).unknown(),
    payload: Joi.object({}).required(),
  },
  handler: 'userGetMetaData',
};

module.exports = {
  userGetMetaDataRouteConfig: userGetMetaDataRouteConfig,
  userGetMetaData: userGetMetaData,
};
