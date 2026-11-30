/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';
require('dotenv').config();

const Logger = require('../../ApiUtils/Logging');
const { DB, timestamps } = require('../../../config/database');
const {
  insert: commonInsert,
  updateById: commonUpdateById,
  findById: commonFindById,
  find: commonFind,
  count: commonCount,
  deleteById: commonDeleteById,
} = require('../../Common/resourceAccess/CommonResourceAccess');
const { SAMPLE_MODULE_DEFAULT_ORDER, SAMPLE_MODULE_STATUS } = require('../SampleModuleConstants');

const SAMPLE_MODULE_TABLE_NAME = 'SampleModule';
const SAMPLE_MODULE_PRIMARY_KEY_FIELD = 'sampleModuleId';
const SAMPLE_MODULE_RESOURCE_ACCESS_NAME = 'ResourceAccess';
const SAMPLE_MODULE_UPDATED_AT_FIELD = 'updatedAt';

const SAMPLE_MODULE_FIELD = {
  SAMPLE_MODULE_ID: 'sampleModuleId',
  SAMPLE_NAME: 'sampleName',
  SAMPLE_DESCRIPTION: 'sampleDescription',
  SAMPLE_STATUS: 'sampleStatus',
  CREATED_BY: 'createdBy',
};

async function createTable() {
  Logger.info(SAMPLE_MODULE_RESOURCE_ACCESS_NAME, `createTable ${SAMPLE_MODULE_TABLE_NAME}`);
  return new Promise((resolve, reject) => {
    DB.schema
      .createTable(SAMPLE_MODULE_TABLE_NAME, function (table) {
        table.increments(SAMPLE_MODULE_FIELD.SAMPLE_MODULE_ID).primary();
        table.string(SAMPLE_MODULE_FIELD.SAMPLE_NAME, 255);
        table.text(SAMPLE_MODULE_FIELD.SAMPLE_DESCRIPTION, 'longtext').nullable();
        table.integer(SAMPLE_MODULE_FIELD.SAMPLE_STATUS).defaultTo(SAMPLE_MODULE_STATUS.ACTIVE);
        table.integer(SAMPLE_MODULE_FIELD.CREATED_BY).nullable();
        timestamps(table);
        table.index(SAMPLE_MODULE_FIELD.SAMPLE_MODULE_ID);
        table.index(SAMPLE_MODULE_FIELD.SAMPLE_STATUS);
        table.index(SAMPLE_MODULE_FIELD.CREATED_BY);
      })
      .then(function () {
        Logger.info(SAMPLE_MODULE_TABLE_NAME, `${SAMPLE_MODULE_TABLE_NAME} table created done`);
        resolve();
      })
      .catch(function (error) {
        Logger.error(SAMPLE_MODULE_RESOURCE_ACCESS_NAME, error);
        reject(error);
      });
  });
}

async function initDB() {
  await migrateTable();
}

async function migrateTable() {
  const existedTable = await DB.schema.hasTable(SAMPLE_MODULE_TABLE_NAME);
  if (!existedTable) {
    await createTable();
  }
}

async function migrateColumns() {
  await migrateTable();
  let existedColumns = true;
  return new Promise(async function (resolve, reject) {
    try {
      existedColumns = await DB.schema.hasColumn(SAMPLE_MODULE_TABLE_NAME, SAMPLE_MODULE_FIELD.CREATED_BY);
      if (!existedColumns) {
        DB.schema
          .table(SAMPLE_MODULE_TABLE_NAME, function (table) {
            table.integer(SAMPLE_MODULE_FIELD.CREATED_BY).nullable();
            table.index(SAMPLE_MODULE_FIELD.CREATED_BY);
          })
          .then(function () {
            Logger.info(SAMPLE_MODULE_TABLE_NAME, `${SAMPLE_MODULE_TABLE_NAME} add column ${SAMPLE_MODULE_FIELD.CREATED_BY}`);
          });
      }
    } catch (error) {
      Logger.error(SAMPLE_MODULE_RESOURCE_ACCESS_NAME, error);
    }

    if (existedColumns) {
      return resolve('OK');
    }

    setTimeout(function () {
      return resolve('OK');
    }, 5000);
  });
}

async function insert(data) {
  return await commonInsert(SAMPLE_MODULE_TABLE_NAME, data, SAMPLE_MODULE_PRIMARY_KEY_FIELD);
}

async function updateById(id, data) {
  const dataId = {};
  dataId[SAMPLE_MODULE_PRIMARY_KEY_FIELD] = id;
  return await commonUpdateById(SAMPLE_MODULE_TABLE_NAME, dataId, data);
}

async function findById(id) {
  return await commonFindById(SAMPLE_MODULE_TABLE_NAME, SAMPLE_MODULE_PRIMARY_KEY_FIELD, id);
}

async function find(filter, skip, limit, order) {
  return await commonFind(SAMPLE_MODULE_TABLE_NAME, filter, skip, limit, order, SAMPLE_MODULE_PRIMARY_KEY_FIELD);
}

async function count(filter, order) {
  return await commonCount(SAMPLE_MODULE_TABLE_NAME, SAMPLE_MODULE_PRIMARY_KEY_FIELD, filter, order);
}

function _makeQueryBuilderByFilter(filter, skip, limit, startDate, endDate, searchText, order) {
  const queryBuilder = DB(SAMPLE_MODULE_TABLE_NAME);
  const filterData = JSON.parse(JSON.stringify(filter || {}));

  if (searchText) {
    const searchTextValue = searchText.trim();
    queryBuilder.where(function () {
      this.orWhere(SAMPLE_MODULE_FIELD.SAMPLE_NAME, 'like', `%${searchTextValue}%`).orWhere(SAMPLE_MODULE_FIELD.SAMPLE_DESCRIPTION, 'like', `%${searchTextValue}%`);
    });
  } else {
    if (filterData.sampleName) {
      queryBuilder.where(SAMPLE_MODULE_FIELD.SAMPLE_NAME, 'like', `%${filterData.sampleName}%`);
      delete filterData.sampleName;
    }
  }

  if (startDate) {
    queryBuilder.where(SAMPLE_MODULE_UPDATED_AT_FIELD, '>=', startDate);
  }

  if (endDate) {
    queryBuilder.where(SAMPLE_MODULE_UPDATED_AT_FIELD, '<=', endDate);
  }

  queryBuilder.where(filterData);

  if (limit) {
    queryBuilder.limit(limit);
  }

  if (skip) {
    queryBuilder.offset(skip);
  }

  queryBuilder.where({ isDeleted: 0 });

  if (order && order.key !== '' && order.value !== '' && (order.value === 'desc' || order.value === 'asc')) {
    queryBuilder.orderBy(order.key, order.value);
  } else {
    queryBuilder.orderBy(SAMPLE_MODULE_DEFAULT_ORDER.key, SAMPLE_MODULE_DEFAULT_ORDER.value);
  }

  return queryBuilder;
}

async function customSearch(filter, skip, limit, startDate, endDate, searchText, order) {
  const query = _makeQueryBuilderByFilter(filter, skip, limit, startDate, endDate, searchText, order);
  return await query.select();
}

async function customCount(filter, startDate, endDate, searchText, order) {
  const query = _makeQueryBuilderByFilter(filter, undefined, undefined, startDate, endDate, searchText, order);
  return new Promise((resolve, reject) => {
    try {
      query.count(`${SAMPLE_MODULE_PRIMARY_KEY_FIELD} as count`).then(records => {
        resolve(records[0].count);
      });
    } catch (error) {
      Logger.error(SAMPLE_MODULE_RESOURCE_ACCESS_NAME, `DB COUNT ERROR: ${SAMPLE_MODULE_TABLE_NAME} : ${JSON.stringify(filter)} - ${JSON.stringify(order)}`);
      Logger.error(SAMPLE_MODULE_RESOURCE_ACCESS_NAME, error);
      reject(undefined);
    }
  });
}

async function deleteById(id) {
  const dataId = {};
  dataId[SAMPLE_MODULE_PRIMARY_KEY_FIELD] = id;
  return await commonDeleteById(SAMPLE_MODULE_TABLE_NAME, dataId);
}

module.exports = {
  migrateColumns,
  insert,
  find,
  findById,
  count,
  updateById,
  initDB,
  modelName: SAMPLE_MODULE_TABLE_NAME,
  customSearch,
  customCount,
  deleteById,
};
