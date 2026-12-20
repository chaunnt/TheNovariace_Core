'use strict';

// Lưu yêu cầu chưa được điều phối viên xem tại running/TaskBoardTaskRequest/TaskBoardTaskRequest.json.
const Joi = require('joi');
const LocalStorageFunctions = require('../../ApiUtils/LocalStorageFunctions');
const {
  TASKBOARD_GUILD_TASK_CATEGORY,
  TASKBOARD_GUILD_TASK_RANK,
  TASKBOARD_MODULE_ERROR,
  TASKBOARD_TASK_REQUEST_COLLECTION,
  TASKBOARD_TASK_REQUEST_ID_FIELD,
  TASKBOARD_TASK_REQUEST_STATUS,
} = require('../TaskBoardConstants');

const taskRequestStorageSchema = Joi.object({
  taskRequestId: Joi.number().integer().positive().max(Number.MAX_SAFE_INTEGER).required().description('ID tự tăng của yêu cầu'),
  requestTitle: Joi.string().min(1).max(200).required().description('Tiêu đề yêu cầu'),
  requestDescription: Joi.string().min(1).max(20000).required().description('Mô tả chi tiết yêu cầu'),
  requesterName: Joi.string().min(1).max(100).required().description('Tên người hoặc hệ thống gửi yêu cầu'),
  requesterContactInfo: Joi.string().allow('').max(255).required().description('Liên hệ người gửi, chỉ lưu local, không đưa lên GitHub'),
  requestCategory: Joi.string()
    .valid(...Object.values(TASKBOARD_GUILD_TASK_CATEGORY))
    .required()
    .description('Nhóm công việc đề xuất'),
  suggestedTaskRank: Joi.string()
    .valid('', ...Object.values(TASKBOARD_GUILD_TASK_RANK))
    .required()
    .description('Hạng độ khó đề xuất, rỗng nếu chưa đề xuất'),
  expectedRewardNote: Joi.string().allow('').max(1000).required().description('Ghi chú thù lao hoặc phần thưởng mong muốn'),
  expectedDeadlineDate: Joi.string().allow('').max(40).required().description('Hạn mong muốn, ví dụ 2026-12-31'),
  requestStatus: Joi.string()
    .valid(...Object.values(TASKBOARD_TASK_REQUEST_STATUS))
    .required()
    .description('Trạng thái xử lý của điều phối viên'),
  coordinatorCode: Joi.string().allow('').max(24).required().description('Mã điều phối viên đã xử lý'),
  coordinatorNote: Joi.string().allow('').max(5000).required().description('Ghi chú hoặc lý do của điều phối viên'),
  githubIssueNumber: Joi.number().integer().min(0).required().description('Số issue GitHub sau khi phân loại, 0 nếu chưa có'),
  githubIssueUrl: Joi.string().allow('').max(500).required().description('Link issue GitHub sau khi phân loại'),
  createdAt: Joi.string().isoDate().required(),
  updatedAt: Joi.string().isoDate().required(),
});
const taskRequestInsertStorageSchema = taskRequestStorageSchema.fork([TASKBOARD_TASK_REQUEST_ID_FIELD], function (schema) {
  return schema.forbidden();
});

async function insert(data) {
  try {
    const result = taskRequestInsertStorageSchema.validate(data, { convert: false });
    if (result.error) {
      throw result.error;
    }
    return await LocalStorageFunctions.insertLocalStorageRecord(TASKBOARD_TASK_REQUEST_COLLECTION, TASKBOARD_TASK_REQUEST_ID_FIELD, result.value);
  } catch (error) {
    console.error(error);
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_LOCAL_STORAGE_FAILED);
  }
}

async function find(filter) {
  try {
    const records = await LocalStorageFunctions.readLocalStorage(TASKBOARD_TASK_REQUEST_COLLECTION);
    const result = Joi.array().items(taskRequestStorageSchema).unique(TASKBOARD_TASK_REQUEST_ID_FIELD).validate(records, { convert: false });
    if (result.error) {
      throw result.error;
    }
    return result.value.filter(function (record) {
      return Object.keys(filter).every(function (key) {
        return record[key] === filter[key];
      });
    });
  } catch (error) {
    console.error(error);
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_LOCAL_STORAGE_FAILED);
  }
}

async function findById(taskRequestId) {
  const records = await find({ taskRequestId: taskRequestId });
  return records[0];
}

// Chỉ cập nhật khi bản ghi vẫn khớp filter (ví dụ vẫn PENDING_REVIEW), trả về undefined nếu không khớp.
async function updateById(taskRequestId, data, filter) {
  let updatedRecord;
  try {
    updatedRecord = await LocalStorageFunctions.updateLocalStorageRecord(
      TASKBOARD_TASK_REQUEST_COLLECTION,
      TASKBOARD_TASK_REQUEST_ID_FIELD,
      taskRequestId,
      data,
      filter,
    );
  } catch (error) {
    console.error(error);
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_LOCAL_STORAGE_FAILED);
  }
  if (updatedRecord && taskRequestStorageSchema.validate(updatedRecord, { convert: false }).error) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_LOCAL_STORAGE_FAILED);
  }
  return updatedRecord;
}

module.exports = { find, findById, insert, updateById };
