/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';
require('dotenv').config();

const Logger = require('../../ApiUtils/Logging');
const { DB, timestamps } = require('../../../config/database');
const Common = require('../../Common/resourceAccess/CommonResourceAccess');
const tableName = 'StationNews';
const primaryKeyField = 'stationNewsId';
async function createTable() {
  Logger.info('ResourceAccess', `createTable ${tableName}`);
  return new Promise(async (resolve, reject) => {
    DB.schema.dropTableIfExists(`${tableName}`).then(() => {
      DB.schema
        .createTable(`${tableName}`, function (table) {
          table.increments('stationNewsId').primary();
          table.integer('stationsId');
          table.integer('ordinalNumber'); // Số thứ tự
          table.string('stationNewsTitle', 1000);
          table.text('stationNewsContent', 'longtext');
          table.integer('stationNewsRating').defaultTo(5);
          table.integer('stationNewsCreators');
          table.integer('stationNewsStatus').defaultTo(0);
          table.text('stationNewsTagCloud').nullable();
          table.integer('stationNewsCategories').defaultTo(0);
          table.integer('totalViewed').defaultTo(0);
          table.integer('dayViewed').defaultTo(0);
          table.integer('monthViewed').defaultTo(0);
          table.integer('weekViewed').defaultTo(0);
          table.integer('searchCount').defaultTo(0);
          table.integer('followCount').defaultTo(0);
          table.text('embeddedCode').nullable();
          table.string('stationNewsAvatar');
          table.integer('reviewStatus').defaultTo(0);
          table.timestamp('stationNewsUpdatedAt').defaultTo(DB.fn.now());
          table.integer('stationNewsExpirationDate').nullable(); // Ngày hết hạn
          table.integer('createdBy').nullable();
          timestamps(table);
          table.index('stationNewsId');
          table.index('stationNewsStatus');
          table.index('stationNewsCategories');
          table.index('createdBy');
        })
        .then(async () => {
          Logger.info(`${tableName}`, `${tableName} table created done`);
          resolve();
        });
    });
  });
}

async function initDB() {
  await createTable();
}

async function migrateTable() {
  let _existedTable = await DB.schema.hasTable(`${tableName}`);
  if (!_existedTable) {
    await createTable();
  }
}

async function migrateColumns() {
  await migrateTable();
  let _existedColumns = true;
  return new Promise(async (resolve, reject) => {
    try {
      //Thêm từng cột, khi nào cần thì mới thêm, còn bảng mới thì chỉ cần init table hoặc migrate table là đủ
      //chỉ được thêm, không được sửa, sửa phải thao tác thủ công
      _existedColumns = await DB.schema.hasColumn(`${tableName}`, 'createdBy');
      if (!_existedColumns) {
        DB.schema
          .table(`${tableName}`, function (table) {
            table.integer('createdBy').nullable();
            table.index('createdBy');
          })
          .then(() => {
            console.info(`table ${tableName} add columns createdBy ${new Date()}`);
          });
      }

    } catch (error) {
      console.error(error);
    }

    //mặc định chờ khoảng 5 giây, hầu hết bảng có dữ liệu ít hoặc bảng mới đều xong trong vòng 5 giây
    //đôi lúc việc thêm cột sẽ rất lâu (đối với bảng đã có dữ liệu lớn)
    //hiện tại chưa xử lý được việc này, nghĩ cách thêm sau
    if (_existedColumns) {
      return resolve('OK');
    } else {
      setTimeout(() => {
        return resolve('OK');
      }, 5000);
    }
  });
}

async function insert(data) {
  return await Common.insert(tableName, data, primaryKeyField);
}

async function updateById(id, data) {
  let dataId = {};
  dataId[primaryKeyField] = id;
  return await Common.updateById(tableName, dataId, data);
}

async function findById(id) {
  return await Common.findById(tableName, primaryKeyField, id);
}

async function find(filter, skip, limit, order) {
  return await Common.find(tableName, filter, skip, limit, order);
}

async function count(filter, order) {
  return await Common.count(tableName, primaryKeyField, filter, order);
}

function _makeQueryBuilderByFilter(filter, skip, limit, startDate, endDate, searchText, order) {
  let queryBuilder = DB(tableName);
  let filterData = JSON.parse(JSON.stringify(filter));
  if (searchText) {
    searchText = searchText.trim();
    queryBuilder.where(function () {
      this.orWhere('stationNewsTitle', 'like', `%${searchText}%`).orWhere('stationNewsContent', 'like', `%${searchText}%`);
    });
  } else {
    if (filterData.stationNewsName) {
      queryBuilder.where('stationNewsName', 'like', `%${filterData.stationNewsName}%`);
      delete filterData.stationNewsName;
    }
    if (filterData.stationNewsTitle) {
      queryBuilder.where('stationNewsTitle', 'like', `%${filterData.stationNewsTitle}%`);
      delete filterData.stationNewsTitle;
    }
    if (filterData.stationNewsContent) {
      queryBuilder.where('stationNewsContent', 'like', `%${filterData.stationNewsContent}%`);
      delete filterData.stationNewsContent;
    }
  }
  if (startDate) {
    queryBuilder.where('updatedAt', '>=', startDate);
  }

  if (endDate) {
    queryBuilder.where('updatedAt', '<=', endDate);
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
    queryBuilder.orderBy('updatedAt', 'desc');
  }

  return queryBuilder;
}

async function customSearch(filter, skip, limit, startDate, endDate, searchText, order) {
  let query = _makeQueryBuilderByFilter(filter, skip, limit, startDate, endDate, searchText, order);
  return await query.select();
}

async function customCount(filter, startDate, endDate, searchText, order) {
  let query = _makeQueryBuilderByFilter(filter, undefined, undefined, startDate, endDate, searchText, order);
  return new Promise((resolve, reject) => {
    try {
      query.count(`${primaryKeyField} as count`).then(records => {
        resolve(records[0].count);
      });
    } catch (e) {
      Logger.error('ResourceAccess', `DB COUNT ERROR: ${tableName} : ${JSON.stringify(filter)} - ${JSON.stringify(order)}`);
      Logger.error('ResourceAccess', e);
      reject(undefined);
    }
  });
}

async function updateFollowCount(stationNewsId) {
  let filter = {};
  filter[primaryKeyField] = stationNewsId;
  return await DB(tableName).where(filter).increment('followCount', 1);
}

async function updateSearchCount(stationNewsId) {
  let filter = {};
  filter[primaryKeyField] = stationNewsId;
  return await DB(tableName).where(filter).increment('searchCount', 1);
}

async function addViewCount(stationNewsId) {
  let filter = {};
  filter[primaryKeyField] = stationNewsId;

  await DB(tableName).where(filter).increment('stationNewsTotalViewed', 1);
  await DB(tableName).where(filter).increment('dayViewed', 1);
  await DB(tableName).where(filter).increment('monthViewed', 1);
  await DB(tableName).where(filter).increment('weekViewed', 1);

  return 1;
}

async function resetDayViewedCount() {
  return await DB(tableName).update({ dayViewed: 0 });
}

async function resetMonthViewedCount() {
  return await DB(tableName).update({ monthViewed: 0 });
}

async function resetWeekViewedCount() {
  return await DB(tableName).update({ weekViewed: 0 });
}

async function deleteById(stationNewsId) {
  let dataId = {};
  dataId[primaryKeyField] = stationNewsId;
  return await Common.deleteById(tableName, dataId);
}

module.exports = {
  migrateColumns,
  insert,
  find,
  findById,
  count,
  updateById,
  initDB,
  modelName: tableName,
  customSearch,
  customCount,
  resetWeekViewedCount,
  resetMonthViewedCount,
  resetDayViewedCount,
  updateFollowCount,
  updateSearchCount,
  addViewCount,
  deleteById,
};
