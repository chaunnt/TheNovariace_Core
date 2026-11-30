'use strict';

const {
  prepareInsertData,
  prepareUpdateData,
  validateTaskTimeRange,
  calculateTotalNextPage,
  convertDefaultTaskToInsertData,
} = require('../ZWorldTaskInfoFunctions');
const NewbieTaskData = require('../data/NewbieTaskData');
const ZWorldUserManager = require('../../ZWorldUser/manager/ZWorldUserManager');
const { buildTaskRewardGrant, getTaskItemDataRequirements } = require('../ZWorldTaskInfoRewardFunctions');
const WorldTaskInfoLocalStorage = require('../resourceAccess/ZWorldTaskInfoLocalStorage');
const WorldTaskUserLocalStorage = require('../resourceAccess/ZWorldTaskUserLocalStorage');
const WorldTaskInfoUserLocalStorage = require('../resourceAccess/ZWorldTaskInfoUserLocalStorage');
const {
  WORLD_TASK_DEFAULT_PAGING,
  WORLD_TASK_DEFAULT_ORDER,
  WORLD_TASK_ERROR,
  WORLD_TASK_LOG_PREFIX,
  WORLD_TASK_STATUS,
  WORLD_TASK_MCP_GUIDELINE,
  WORLD_TASK_CONFIRMATION_STATUS,
} = require('../ZWorldTaskInfoConstants');

function _handleWorldTaskError(error) {
  if (Object.values(WORLD_TASK_ERROR).includes(error)) {
    throw error;
  }
  console.error(WORLD_TASK_LOG_PREFIX, error);
  throw WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED;
}

async function insertWorldTask(payload) {
  try {
    const data = await WorldTaskInfoLocalStorage.insert(prepareInsertData(payload));
    return { data: data, total: 1, totalNextPage: 0 };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

async function updateUserWorldTaskStatus(payload) {
  try {
    const data = await WorldTaskUserLocalStorage.updateTaskStatus(payload.AppUserUUID, payload.taskKey, payload.status);
    return { data: data, total: data.length, totalNextPage: 0 };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

async function startUserWorldTask(payload) {
  try {
    const data = await WorldTaskInfoUserLocalStorage.startTask(
      payload.username,
      payload.AppUserUUID,
      payload.taskKey,
      payload.taskName,
    );
    return { data: data, total: 1, totalNextPage: 0 };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

async function updateUserWorldTaskInfo(payload) {
  try {
    const updates = {};
    if (payload.status !== undefined) {
      updates.status = payload.status;
    }
    if (payload.notes !== undefined) {
      updates.notes = payload.notes;
    }
    const data = await WorldTaskInfoUserLocalStorage.updateTaskInfo(
      payload.username,
      payload.AppUserUUID,
      payload.taskKey,
      updates,
    );
    return { data: data, total: 1, totalNextPage: 0 };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

/**
 * Hoàn thành nhiệm vụ và cộng phần thưởng (XP, vật phẩm, kỹ năng) theo định nghĩa ZWorldMeta.
 * Luồng:
 *  1. Chuẩn hoá phần thưởng + kiểm tra itemData TRƯỚC khi đổi trạng thái (thiếu field => 400, task giữ nguyên).
 *  2. Nếu task đã COMPLETED (vd lần trước cộng thưởng lỗi) => bỏ qua bước đổi trạng thái, chỉ cộng thưởng lại.
 *  3. Đánh dấu COMPLETED, lưu evidence/itemData kèm task.
 *  4. Cộng thưởng cho user; idempotent theo taskKey nên gọi lại không bị cộng trùng.
 * Response: data = user task + rewards { granted: {experience, items, skills}, alreadyRewarded } (null nếu task không có thưởng).
 */
async function completeUserWorldTask(payload) {
  try {
    const existingTask = await WorldTaskInfoUserLocalStorage.getTask(payload.username, payload.AppUserUUID, payload.taskKey);
    const isAlreadyCompleted = Boolean(existingTask && existingTask.status === WORLD_TASK_CONFIRMATION_STATUS.COMPLETED);
    // Gọi lại cho task đã hoàn thành mà không gửi itemData => dùng itemData đã lưu lần trước
    const itemData = payload.itemData !== undefined || !isAlreadyCompleted ? payload.itemData : existingTask.itemData;
    const grant = buildTaskRewardGrant(payload.taskKey, itemData);

    let task = existingTask;
    if (!isAlreadyCompleted) {
      task = await WorldTaskInfoUserLocalStorage.completeTask(payload.username, payload.AppUserUUID, payload.taskKey, payload.notes, {
        evidence: payload.evidence,
        itemData: payload.itemData,
      });
    }

    let rewards = null;
    if (grant) {
      try {
        rewards = await ZWorldUserManager.grantTaskRewards(payload.AppUserUUID, grant);
      } catch (error) {
        console.error(WORLD_TASK_LOG_PREFIX, error);
        throw WORLD_TASK_ERROR.WORLD_TASK_REWARD_GRANT_FAILED;
      }
    }
    return { data: { ...task, rewards: rewards }, total: 1, totalNextPage: 0 };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

async function cancelUserWorldTask(payload) {
  try {
    const data = await WorldTaskInfoUserLocalStorage.cancelTask(
      payload.username,
      payload.AppUserUUID,
      payload.taskKey,
      payload.notes,
    );
    return { data: data, total: 1, totalNextPage: 0 };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

async function getWorldTaskList(payload) {
  try {
    const filter = payload.filter || {};
    const skip = payload.skip ?? WORLD_TASK_DEFAULT_PAGING.SKIP;
    const limit = payload.limit ?? WORLD_TASK_DEFAULT_PAGING.LIMIT;
    const order = payload.order || WORLD_TASK_DEFAULT_ORDER;
    const data = await WorldTaskInfoLocalStorage.find(filter, skip, limit, order);
    const total = await WorldTaskInfoLocalStorage.count(filter);
    return { data: data, total: total, totalNextPage: calculateTotalNextPage(skip, limit, total) };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

async function getWorldTaskDetailById(payload) {
  try {
    const data = await WorldTaskInfoLocalStorage.findById(payload.worldTaskInfoId);
    if (!data) {
      throw WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND;
    }
    return { data: data, total: 1, totalNextPage: 0 };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

let defaultTaskSeedPromise = null;

async function _seedDefaultWorldTasks() {
  if ((await WorldTaskInfoLocalStorage.count({})) > 0) {
    return;
  }
  for (const task of NewbieTaskData.tasks) {
    await WorldTaskInfoLocalStorage.insert(convertDefaultTaskToInsertData(task));
  }
}

async function _ensureDefaultWorldTasks() {
  if (!defaultTaskSeedPromise) {
    defaultTaskSeedPromise = _seedDefaultWorldTasks().finally(function () {
      defaultTaskSeedPromise = null;
    });
  }
  await defaultTaskSeedPromise;
}

async function getUserWorldTaskList(payload) {
  try {
    await _ensureDefaultWorldTasks();
    return await getWorldTaskList({
      ...payload,
      filter: { ...payload.filter, taskStatus: WORLD_TASK_STATUS.ACTIVE },
    });
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

async function getUserWorldTaskDetailById(payload) {
  try {
    const result = await getWorldTaskDetailById(payload);
    if (result.data.taskStatus !== WORLD_TASK_STATUS.ACTIVE) {
      throw WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND;
    }
    return result;
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

async function acceptUserWorldTask(payload) {
  try {
    const data = await WorldTaskUserLocalStorage.insertAcceptedTask(payload.AppUserUUID, payload.task);
    return { data: data, total: data.length, totalNextPage: 0 };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

async function updateWorldTaskById(payload) {
  try {
    const currentRecord = await WorldTaskInfoLocalStorage.findById(payload.worldTaskInfoId);
    if (!currentRecord) {
      throw WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND;
    }
    const updateData = prepareUpdateData(payload);
    if (Object.keys(updateData).length === 0) {
      throw WORLD_TASK_ERROR.WORLD_TASK_EMPTY_UPDATE;
    }
    validateTaskTimeRange({ ...currentRecord, ...updateData });
    const data = await WorldTaskInfoLocalStorage.updateById(payload.worldTaskInfoId, updateData, currentRecord);
    if (!data) {
      throw WORLD_TASK_ERROR.WORLD_TASK_UPDATE_CONFLICT;
    }
    return { data: data, total: 1, totalNextPage: 0 };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

async function deleteWorldTaskById(payload) {
  try {
    const data = await WorldTaskInfoLocalStorage.deleteById(payload.worldTaskInfoId);
    if (!data) {
      throw WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND;
    }
    return { data: data, total: 1, totalNextPage: 0 };
  } catch (error) {
    return _handleWorldTaskError(error);
  }
}

function _sendWorldTaskError(res, error) {
  let statusCode = 500;
  if (error === WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND || error === WORLD_TASK_ERROR.WORLD_TASK_USER_TASK_NOT_FOUND) {
    statusCode = 404;
  } else if (
    error === WORLD_TASK_ERROR.WORLD_TASK_INVALID_TIME_RANGE ||
    error === WORLD_TASK_ERROR.WORLD_TASK_EMPTY_UPDATE ||
    error === WORLD_TASK_ERROR.WORLD_TASK_ITEM_DATA_INVALID
  ) {
    statusCode = 400;
  } else if (error === WORLD_TASK_ERROR.WORLD_TASK_UPDATE_CONFLICT) {
    statusCode = 409;
  } else if (error === WORLD_TASK_ERROR.WORLD_TASK_USER_TASK_STATUS_CONFLICT) {
    statusCode = 409;
  }
  return res.status(statusCode).json({ error: error, guideline: WORLD_TASK_MCP_GUIDELINE });
}

function _buildUserPayload(req) {
  return { ...req.body, AppUserUUID: req.AppUserUUID, username: req.zworldUser.username };
}

function _sendWorldTaskResult(res, result) {
  return res.json({ ...result, guideline: WORLD_TASK_MCP_GUIDELINE });
}

async function adminInsertWorldTask(req, res) {
  try {
    return _sendWorldTaskResult(res, await insertWorldTask(req.body));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function adminGetWorldTaskList(req, res) {
  try {
    return _sendWorldTaskResult(res, await getWorldTaskList(req.body));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function adminGetWorldTaskDetailById(req, res) {
  try {
    return _sendWorldTaskResult(res, await getWorldTaskDetailById(req.body));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function adminUpdateWorldTaskById(req, res) {
  try {
    return _sendWorldTaskResult(res, await updateWorldTaskById(req.body));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function adminDeleteWorldTaskById(req, res) {
  try {
    return _sendWorldTaskResult(res, await deleteWorldTaskById(req.body));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function userGetUserWorldTaskList(req, res) {
  try {
    return _sendWorldTaskResult(res, await getUserWorldTaskList(_buildUserPayload(req)));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function userGetUserWorldTaskDetailById(req, res) {
  try {
    return _sendWorldTaskResult(res, await getUserWorldTaskDetailById(_buildUserPayload(req)));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function userAcceptUserWorldTask(req, res) {
  try {
    return _sendWorldTaskResult(res, await acceptUserWorldTask(_buildUserPayload(req)));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function userUpdateUserWorldTaskStatus(req, res) {
  try {
    return _sendWorldTaskResult(res, await updateUserWorldTaskStatus(_buildUserPayload(req)));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function userStartWorldTask(req, res) {
  try {
    return _sendWorldTaskResult(res, await startUserWorldTask(_buildUserPayload(req)));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function userUpdateWorldTaskInfo(req, res) {
  try {
    return _sendWorldTaskResult(res, await updateUserWorldTaskInfo(_buildUserPayload(req)));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

async function userCompleteWorldTask(req, res) {
  try {
    return _sendWorldTaskResult(res, await completeUserWorldTask(_buildUserPayload(req)));
  } catch (error) {
    if (error === WORLD_TASK_ERROR.WORLD_TASK_ITEM_DATA_INVALID) {
      // Trả kèm danh sách field bắt buộc để agent bổ sung itemData rồi gọi lại
      return res.status(400).json({
        error: error,
        itemDataRequirements: getTaskItemDataRequirements(req.body.taskKey),
        guideline:
          'itemData is missing required fields of the reward item. Fill every field in itemDataRequirements[].requiredFields (see ZWorldMeta inventoryItemDefinitions guidelineForAIAgent) and call completeUserWorldTask again. The task status is unchanged.',
      });
    }
    return _sendWorldTaskError(res, error);
  }
}

async function userCancelWorldTask(req, res) {
  try {
    return _sendWorldTaskResult(res, await cancelUserWorldTask(_buildUserPayload(req)));
  } catch (error) {
    return _sendWorldTaskError(res, error);
  }
}

module.exports = {
  adminInsertWorldTask,
  adminGetWorldTaskList,
  adminGetWorldTaskDetailById,
  adminUpdateWorldTaskById,
  adminDeleteWorldTaskById,
  userGetUserWorldTaskList,
  userGetUserWorldTaskDetailById,
  userAcceptUserWorldTask,
  userUpdateUserWorldTaskStatus,
  userStartWorldTask,
  userUpdateWorldTaskInfo,
  userCompleteWorldTask,
  userCancelWorldTask,
  acceptUserWorldTask,
  insertWorldTask,
  getWorldTaskList,
  getWorldTaskDetailById,
  getUserWorldTaskList,
  getUserWorldTaskDetailById,
  updateUserWorldTaskStatus,
  startUserWorldTask,
  updateUserWorldTaskInfo,
  completeUserWorldTask,
  cancelUserWorldTask,
  updateWorldTaskById,
  deleteWorldTaskById,
};