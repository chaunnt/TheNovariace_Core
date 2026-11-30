/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';
require('dotenv').config();
const moment = require('moment');

const Logger = require('../../ApiUtils/Logging');
const { DB } = require('../../../config/database');
const { isValidValue, isNotEmptyStringValue, executeBatchPromise } = require('../../ApiUtils/utilFunctions');

const GROUP_RECORD_BY = {
  MONTH: 'MONTH',
  DAY: 'DAY',
  YEAR: 'YEAR',
};

let RedisInstance;
if (process.env.REDIS_ENABLE * 1 === 1) {
  RedisInstance = require('../../../ThirdParty/Redis/RedisInstance');
}

function createOrReplaceView(viewName, viewDefinition) {
  Logger.info('ResourceAccess', 'createOrReplaceView: ' + viewName);
  Logger.info('ResourceAccess', viewDefinition.toString());
  return DB.schema.raw('CREATE OR REPLACE VIEW ?? AS (\n' + viewDefinition + '\n)', [viewName]).then(() => {
    Logger.info('ResourceAccess', '[DONE]createOrReplaceView: ' + viewName);
  });
}

async function insert(tableName, data, primaryKey) {
  let result = undefined;
  try {
    result = await DB(tableName).insert(data);
    if (process.env.REDIS_ENABLE * 1 === 1) {
      if (result) {
        let _newId = result[0];
        if (_newId && _newId > 0) {
          let _insertedData = await findById(tableName, primaryKey, _newId);
          if (_insertedData) {
            await RedisInstance.setWithExpire(`${primaryKey}_${_newId}`, JSON.stringify(_insertedData));
          }
        }
      }
    }
  } catch (e) {
    Logger.error('ResourceAccess', `DB INSERT ERROR: ${tableName} : ${JSON.stringify(data)}`);
    Logger.error('ResourceAccess', e);
  }

  return result;
}
async function sum(tableName, field, filter, order) {
  let queryBuilder = _makeQueryBuilderByFilter(tableName, filter, undefined, undefined, order);

  return new Promise((resolve, reject) => {
    try {
      queryBuilder.sum(`${field} as sumResult`).then(records => {
        resolve(records);
      });
    } catch (e) {
      Logger.error('ResourceAccess', `DB SUM ERROR: ${tableName} ${field}: ${JSON.stringify(filter)} - ${skip} - ${limit} ${JSON.stringify(order)}`);
      Logger.error('ResourceAccess', e);
      reject(undefined);
    }
  });
}
async function updateById(tableName, id, data) {
  let result = undefined;
  try {
    result = await DB(tableName).where(id).limit(1).update(data);
    if (process.env.REDIS_ENABLE * 1 === 1) {
      if (result !== undefined) {
        let _updatedData = await DB(tableName).where(id).limit(1);
        await RedisInstance.setWithExpire(`${id[Object.keys(id)[0]]}_${id[Object.keys(id)[1]]}`, JSON.stringify(_updatedData[0]));
      }
    }
  } catch (e) {
    Logger.error('ResourceAccess', `DB UPDATEBYID ERROR: ${tableName} : ${id} - ${JSON.stringify(data)}`);
    Logger.error('ResourceAccess', e);
  }
  return result;
}

async function updateAll(tableName, data, filter = {}) {
  let result = undefined;

  try {
    result = await DB(tableName).where(filter).update(data);
  } catch (e) {
    Logger.error('ResourceAccess', `DB UPDATEALL ERROR: ${tableName} : ${filter} - ${JSON.stringify(data)}`);
    Logger.error('ResourceAccess', e);
  }
  return result;
}

function _makeQueryBuilderByFilter(tableName, filter, skip, limit, order) {
  let queryBuilder = DB(tableName);
  if (filter) {
    queryBuilder.where(filter);
  }

  if (limit) {
    queryBuilder.limit(limit);
  }

  if (skip) {
    queryBuilder.offset(skip);
  }

  queryBuilder.where({ isDeleted: 0 });

  if (order && order.key !== '' && order.value !== '' && (order.value === 'desc' || order.value === 'asc')) {
    queryBuilder.orderBy(order.key, order.value);
  }

  return queryBuilder;
}

async function executeSelectQuery(queryBuilder, tableName, primaryKey) {
  return new Promise((resolve, reject) => {
    try {
      //neu data can optimize query select theo primary key (danh cho cac table co luong record nhieu)
      if (process.env.ENABLE_OPTIMIZE_QUERYDB * 1 === 1 && isNotEmptyStringValue(primaryKey)) {
        //lấy ra danh sách id của các record
        queryBuilder.select(primaryKey).then(records => {
          const _queryPromiseList = [];
          let skipCache = true;

          //lấy thông tin chi tiết từng record theo id
          for (const recordId of records) {
            _queryPromiseList.push(findById(tableName, primaryKey, recordId[primaryKey], skipCache));
          }
          Promise.all(_queryPromiseList).then(queryResultList => {
            resolve(queryResultList);
          });
        });
      } else {
        //nếu không cần tối ưu thì xử lý như bình thường
        queryBuilder.select().then(records => {
          resolve(records);
        });
      }
    } catch (e) {
      Logger.error('ResourceAccess', `DB FIND ERROR: ${queryBuilder.toString()}`);
      Logger.error('ResourceAccess', e);
      resolve(undefined);
    }
  });
}

async function find(tableName, filter, skip, limit, order, primaryKey) {
  let queryBuilder = _makeQueryBuilderByFilter(tableName, filter, skip, limit, order);
  return executeSelectQuery(queryBuilder, tableName, primaryKey);
}

async function findById(tableName, key, id, skipCache = false) {
  if (skipCache === false || process.env.REDIS_ENABLE * 1 === 1) {
    let _cacheItem = await RedisInstance?.getJson(`${tableName}_${id}`);

    if (isValidValue(_cacheItem)) {
      return _cacheItem;
    }
  }

  return new Promise((resolve, reject) => {
    try {
      DB(tableName)
        .select()
        .where(key, id)
        .where('isDeleted', 0)
        .then(records => {
          if (records && records.length > 0) {
            if (skipCache === false && process.env.REDIS_ENABLE * 1 === 1) {
              if (isValidValue(records[0])) {
                RedisInstance.setWithExpire(`${key}_${id}`, JSON.stringify(records[0])).then(() => {
                  resolve(records[0]);
                });
              } else {
                resolve(undefined);
              }
            } else {
              resolve(records[0]);
            }
          } else {
            resolve(undefined);
          }
        });
    } catch (e) {
      Logger.error('ResourceAccess', `DB FIND ERROR: findById ${tableName} : ${key} - ${id}`);
      Logger.error('ResourceAccess', e);
      reject(undefined);
    }
  });
}

async function findOne(tableName, filter) {
  return new Promise((resolve, reject) => {
    try {
      DB(tableName)
        .select()
        .where(filter)
        .then(records => {
          if (records && records.length > 0) {
            if (process.env.REDIS_ENABLE * 1 === 1) {
              if (isValidValue(records[0])) {
                RedisInstance.setWithExpire(`${tableName}_findone_${JSON.stringify(filter)}`, JSON.stringify(records[0])).then(() => {
                  resolve(records[0]);
                });
              } else {
                resolve(undefined);
              }
            } else {
              resolve(records[0]);
            }
          } else {
            resolve(undefined);
          }
        });
    } catch (e) {
      Logger.error('ResourceAccess', `DB FIND ERROR: findById ${tableName} : ${key} - ${id}`);
      Logger.error('ResourceAccess', e);
      reject(undefined);
    }
  });
}

async function count(tableName, field, filter) {
  let queryBuilder = _makeQueryBuilderByFilter(tableName, filter);

  return new Promise((resolve, reject) => {
    try {
      queryBuilder.count(`${field} as count`).then(records => {
        resolve(records[0].count);
      });
    } catch (e) {
      Logger.error('ResourceAccess', `DB COUNT ERROR: ${tableName} : ${JSON.stringify(filter)}`);
      Logger.error('ResourceAccess', e);
      reject(undefined);
    }
  });
}

async function deleteById(tableName, id) {
  let result = undefined;
  try {
    result = await DB(tableName).where(id).update({ isDeleted: 1 });
  } catch (e) {
    Logger.error('ResourceAccess', `DB UPDATEBYID ERROR: ${tableName} : ${id}`);
    Logger.error('ResourceAccess', e);
  }
  return result;
}

async function permanentlyDelete(tableName, id) {
  let result = undefined;
  try {
    result = await DB(tableName).where(id).del();
  } catch (e) {
    Logger.error('ResourceAccess', `DB DELETE ERROR: ${tableName} : ${id}`);
    Logger.error('ResourceAccess', e);
  }
  return result;
}

function filterHandler(filterData, queryBuilder) {
  for (const key in filterData) {
    const filterValue = filterData[key];
    if (Array.isArray(filterValue)) {
      queryBuilder.where(function () {
        for (let value of filterValue) {
          this.orWhere(key, value);
        }
      });
      delete filterData[key];
    }
  }
  queryBuilder.where(filterData);
}

function excludeFilterHandler(excludeData, queryBuilder) {
  for (const key in excludeData) {
    const excludeValue = excludeData[key];

    if (Array.isArray(excludeValue)) {
      // Nếu là mảng → loại trừ các giá trị trong mảng
      queryBuilder.whereNotIn(key, excludeValue);
    } else if (excludeValue === null) {
      // Nếu là null → loại bỏ giá trị null (tức chỉ lấy record có giá trị)
      queryBuilder.whereNotNull(key);
    } else {
      // Nếu là giá trị đơn → lọc các record khác giá trị đó
      queryBuilder.where(key, '!=', excludeValue);
    }
  }
}

function handlerSearchText(queryBuilder, arrayFields, searchText) {
  searchText = searchText.trim();

  // Nếu không có searchText hoặc arrayFields rỗng, trả về queryBuilder ban đầu
  if (!searchText || arrayFields.length === 0) {
    return queryBuilder;
  }

  // Tạo subquery cho từng trường
  // Tạo danh sách các truy vấn riêng biệt từ arrayFields và kết hợp chúng thành một truy vấn duy nhất
  const combinedQuery = arrayFields.reduce((combinedQuery, field) => {
    // Nếu combinedQuery rỗng, khởi tạo với truy vấn đầu tiên
    if (combinedQuery === null) {
      return queryBuilder.clone().where(field, searchText);
    }
    // Kết hợp truy vấn hiện tại với combinedQuery
    return combinedQuery.union(queryBuilder.clone().where(field, searchText));
  }, null);

  if (combinedQuery) {
    return combinedQuery;
  } else {
    return queryBuilder;
  }
}

function _makeQueryBuilderSumAndCount(tableName, sumField, filter, groupField, startDate, endDate) {
  let queryBuilder = DB(tableName);
  if (startDate) {
    queryBuilder.where('createdAt', '>=', startDate);
  }
  if (endDate) {
    queryBuilder.where('createdAt', '<=', endDate);
  }
  queryBuilder.where('customerScheduleId', '>=', 0);
  queryBuilder.where(filter);

  queryBuilder.where({ isDeleted: 0 });

  return queryBuilder;
}

async function sumAmountGroupBy(tableName, sumField, filter, groupField, startDate, endDate) {
  let queryBuilder = _makeQueryBuilderSumAndCount(tableName, sumField, filter, groupField, startDate, endDate);
  return new Promise((resolve, reject) => {
    try {
      queryBuilder
        .sum(`${sumField} as totalSum`)
        .count(`${sumField} as totalCount`)
        .select(groupField)
        .groupBy(groupField)
        .then(records => {
          if (records && (records.length < 1 || records[0].totalCount === null)) {
            resolve(undefined);
          } else {
            resolve(records);
          }
        });
    } catch (e) {
      Logger.error('ResourceAccess', `DB sumAmountByDate ERROR: ${tableName} ${sumField}: ${JSON.stringify(filter)}`);
      Logger.error('ResourceAccess', e);
      reject(undefined);
    }
  });
}

// Ép ngày startDate/endDate về đúng định dạng ISO nếu có thể parse được
const normalizeDate = (dateStr, isStartOfDay) => {
  if (!dateStr) return null;

  const parsed = moment(dateStr, ['DD/MM/YYYY', moment.ISO_8601], true);
  if (!parsed.isValid()) return null;

  return isStartOfDay ? parsed.startOf('day').format() : parsed.endOf('day').format();
};

/**
 * forceDeleteDays: Params số ngày, nếu quá số ngày này thì sẽ xoá dòng đó luôn, không move qua table mới
 * Lưu ý:
 * - Kích thước batch có thể cần điều chỉnh tùy vào kích thước của từng bản ghi.
 * - Nếu bản ghi càng nặng (tức là kích thước dữ liệu lớn),
 *   kích thước batch nên được giảm xuống để tránh gặp lỗi như:
 *   - "Packet too large" (gói quá lớn) khi chèn vào cơ sở dữ liệu.
 *   - Timeout khi xử lý các truy vấn lớn.
 * - Ngược lại, nếu bản ghi nhẹ hơn, kích thước batch có thể tăng lên để tối ưu hóa
 */

async function moveAndDeleteOldRecords(
  tableName,
  primaryKeyField,
  days = 365,
  groupType = GROUP_RECORD_BY.MONTH,
  forceDeleteDays = null,
  batchSize = 50,
) {
  try {
    const BATCH_SIZE = batchSize;
    if (!days || !tableName) return;
    const cutoffDate = moment().subtract(days, 'days').endOf('day').toDate(); // Ngày giới hạn để di chuyển/xóa
    const forceDeleteDate = forceDeleteDays ? moment().subtract(forceDeleteDays, 'days').endOf('day').toDate() : null;
    let oldRecords = [];

    do {
      oldRecords = await DB(tableName).where('createdAt', '<=', cutoffDate).limit(BATCH_SIZE);

      if (oldRecords.length > 0) {
        const recordsToMoveAndDelete = [];
        const recordsToDeleteOnly = [];

        oldRecords.forEach(record => {
          if (forceDeleteDate && new Date(record.createdAt) <= forceDeleteDate) {
            // Nếu bản ghi quá forceDeleteDays -> chỉ xóa
            recordsToDeleteOnly.push(record[primaryKeyField]);
          } else {
            // Nếu bản ghi không quá forceDeleteDays -> di chuyển và xóa
            recordsToMoveAndDelete.push(record);
          }
        });

        // Di chuyển và xóa các bản ghi không quá forceDeleteDays
        if (recordsToMoveAndDelete.length > 0) {
          const groupRecords = groupRecordsByDate(tableName, recordsToMoveAndDelete, groupType);
          await Promise.all(
            Object.keys(groupRecords).map(async newTableName => {
              const tableExists = await DB.schema.hasTable(newTableName);
              if (!tableExists) {
                await DB.raw(`CREATE TABLE ${newTableName} LIKE ${tableName}`);
              }
              const newRecords = groupRecords[newTableName];
              await DB(newTableName).insert(newRecords);
            }),
          );

          // Xóa các bản ghi đã di chuyển
          const idsToDeleteMove = recordsToMoveAndDelete.map(record => record[primaryKeyField]);
          await DB(tableName).whereIn(primaryKeyField, idsToDeleteMove).del();
        }

        // Xóa các bản ghi quá forceDeleteDays
        if (recordsToDeleteOnly.length > 0) {
          await DB(tableName).whereIn(primaryKeyField, recordsToDeleteOnly).del();
        }
      }
    } while (oldRecords.length > 0);
  } catch (e) {
    Logger.error(`moveAndDeleteOldRecords ERROR on table: ${tableName}, primaryKeyField: ${primaryKeyField}, error: ${e.message}`);
    Logger.error('Stack trace:', e.stack);
  }
}

async function deleteOldTables(baseTableName, daysToKeep = 7) {
  try {
    const cutoffDate = moment().subtract(daysToKeep, 'days').format('YYYYMMDD');
    const tables = await DB.raw(`SHOW TABLES LIKE '${baseTableName}_%'`);

    await Promise.all(
      tables[0].map(async table => {
        const tableName = Object.values(table)[0];
        const tableDate = tableName.split('_').pop();

        if (tableDate < cutoffDate) {
          await DB.schema.dropTableIfExists(tableName);
          console.info(`Deleted old table: ${tableName} ${new Date()}`);
        }
      }),
    );
  } catch (e) {
    Logger.error('deleteOldTables ERROR');
    Logger.error('deleteOldTables', e);
  }
}

function groupRecordsByDate(tableName, oldRecords, groupType = GROUP_RECORD_BY.MONTH) {
  return oldRecords.reduce((acc, record) => {
    let dateFormat;

    switch (groupType) {
      case GROUP_RECORD_BY.DAY:
        dateFormat = 'YYYYMMDD';
        break;
      case GROUP_RECORD_BY.MONTH:
        dateFormat = 'YYYYMM';
        break;
      case GROUP_RECORD_BY.YEAR:
        dateFormat = 'YYYY';
        break;
      default:
        throw new Error("Invalid grouping option. Use 'day', 'month', or 'year'.");
    }

    const newTableName = `${tableName}_${moment(record.createdAt).format(dateFormat)}`;

    if (!acc[newTableName]) {
      acc[newTableName] = [];
    }

    acc[newTableName].push(record);
    return acc;
  }, {});
}

// Xoá vĩnh viễn record khỏi table
async function hardDeleteById(tableName, primaryKeyField, id) {
  try {
    return await DB(tableName).whereIn(primaryKeyField, [id]).del();
  } catch (e) {
    Logger.error(`hardDeleteById ERROR on table: ${tableName}, primaryKeyField: ${primaryKeyField}, error: ${e.message}`);
    Logger.error('Stack trace:', e.stack);
  }
}

module.exports = {
  insert,
  executeSelectQuery,
  find,
  findById,
  findOne,
  updateById,
  count,
  createOrReplaceView,
  updateAll,
  sum,
  deleteById,
  permanentlyDelete,
  filterHandler,
  excludeFilterHandler,
  sumAmountGroupBy,
  handlerSearchText,
  normalizeDate,
  moveAndDeleteOldRecords,
  deleteOldTables,
  groupRecordsByDate,
  hardDeleteById,
};
