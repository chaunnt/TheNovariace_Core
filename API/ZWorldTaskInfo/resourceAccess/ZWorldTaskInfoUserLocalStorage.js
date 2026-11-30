'use strict';

const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');
const Joi = require('joi');
const {
  WORLD_TASK_CONFIRMATION_STORAGE_DIRECTORY,
  WORLD_TASK_CONFIRMATION_FILE_ENCODING,
  WORLD_TASK_CONFIRMATION_USERNAME_MAX_LENGTH,
  WORLD_TASK_CONFIRMATION_STATUS,
  WORLD_TASK_ERROR,
  WORLD_TASK_LOG_PREFIX,
} = require('../ZWorldTaskInfoConstants');

const WORLD_TASK_CONFIRMATION_STORAGE_ROOT = path.resolve(__dirname, '../../..', WORLD_TASK_CONFIRMATION_STORAGE_DIRECTORY);
const WORLD_TASK_CONFIRMATION_MISSING_FILE_CODE = 'ENOENT';
const WORLD_TASK_CONFIRMATION_CREATE_FLAG = 'wx';
const WORLD_TASK_CONFIRMATION_OPERATION = {
  START: 'START',
  UPDATE: 'UPDATE',
  COMPLETE: 'COMPLETE',
  CANCEL: 'CANCEL',
};
const WORLD_TASK_CONFIRMATION_USER_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;
const WORLD_TASK_CONFIRMATION_USERNAME_SCHEMA = Joi.string()
  .trim()
  .pattern(WORLD_TASK_CONFIRMATION_USER_NAME_PATTERN)
  .max(WORLD_TASK_CONFIRMATION_USERNAME_MAX_LENGTH)
  .required();
const WORLD_TASK_CONFIRMATION_APP_USER_UUID_SCHEMA = Joi.string().guid({ version: 'uuidv4' }).required();
const WORLD_TASK_CONFIRMATION_TASK_KEY_SCHEMA = Joi.string().trim().min(1).max(128).required();
const WORLD_TASK_CONFIRMATION_TASK_SCHEMA = Joi.object({
  username: WORLD_TASK_CONFIRMATION_USERNAME_SCHEMA,
  AppUserUUID: WORLD_TASK_CONFIRMATION_APP_USER_UUID_SCHEMA,
  taskKey: WORLD_TASK_CONFIRMATION_TASK_KEY_SCHEMA,
  taskName: Joi.string().trim().min(1).max(255).required(),
  status: Joi.string().valid(...Object.values(WORLD_TASK_CONFIRMATION_STATUS)).required(),
  notes: Joi.string().max(5000).allow('').required(),
  startedAt: Joi.string().isoDate().required(),
  updatedAt: Joi.string().isoDate().required(),
  completedAt: Joi.string().isoDate(),
  cancelledAt: Joi.string().isoDate(),
  // Bằng chứng & dữ liệu vật phẩm agent gửi khi hoàn thành (itemData được lưu lại để cộng thưởng lại nếu cần)
  evidence: Joi.array().max(100),
  itemData: Joi.object().unknown(true),
}).required();
const WORLD_TASK_CONFIRMATION_FILE_SCHEMA = Joi.array()
  .items(WORLD_TASK_CONFIRMATION_TASK_SCHEMA)
  .unique('taskKey')
  .required();
const userTaskWriteQueues = new Map();

function _handleStorageError(error) {
  if (
    error === WORLD_TASK_ERROR.WORLD_TASK_USER_TASK_NOT_FOUND ||
    error === WORLD_TASK_ERROR.WORLD_TASK_USER_TASK_STATUS_CONFLICT
  ) {
    throw error;
  }
  console.error(WORLD_TASK_LOG_PREFIX, error);
  throw WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED;
}

function _validateUserIdentity(username, appUserUUID) {
  const usernameValidation = WORLD_TASK_CONFIRMATION_USERNAME_SCHEMA.validate(username);
  const appUserUUIDValidation = WORLD_TASK_CONFIRMATION_APP_USER_UUID_SCHEMA.validate(appUserUUID);
  if (usernameValidation.error || appUserUUIDValidation.error) {
    throw new Error(WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
  }
  return {
    username: usernameValidation.value,
    AppUserUUID: appUserUUIDValidation.value,
  };
}

function _getUserTaskFilePath(username, appUserUUID) {
  const identity = _validateUserIdentity(username, appUserUUID);
  return path.join(WORLD_TASK_CONFIRMATION_STORAGE_ROOT, `${identity.username}_${identity.AppUserUUID}.json`);
}

async function _readUserTasks(filePath) {
  let content;
  try {
    content = await fs.readFile(filePath, WORLD_TASK_CONFIRMATION_FILE_ENCODING);
  } catch (error) {
    if (error.code === WORLD_TASK_CONFIRMATION_MISSING_FILE_CODE) {
      return [];
    }
    throw error;
  }
  const validation = WORLD_TASK_CONFIRMATION_FILE_SCHEMA.validate(JSON.parse(content));
  if (validation.error) {
    throw validation.error;
  }
  return validation.value;
}

async function _writeUserTasks(filePath, tasks) {
  const validation = WORLD_TASK_CONFIRMATION_FILE_SCHEMA.validate(tasks);
  if (validation.error) {
    throw validation.error;
  }
  await fs.mkdir(WORLD_TASK_CONFIRMATION_STORAGE_ROOT, { recursive: true });
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporaryPath, JSON.stringify(tasks, null, 2), {
      encoding: WORLD_TASK_CONFIRMATION_FILE_ENCODING,
      flag: WORLD_TASK_CONFIRMATION_CREATE_FLAG,
      mode: 0o600,
    });
    await fs.rename(temporaryPath, filePath);
  } finally {
    await fs.rm(temporaryPath, { force: true });
  }
}

async function _applyQueuedUserTaskChange(filePath, operation, identity, taskKey, taskData) {
  const tasks = await _readUserTasks(filePath);
  const taskIndex = tasks.findIndex(function (task) {
    return task.taskKey === taskKey;
  });
  if (operation === WORLD_TASK_CONFIRMATION_OPERATION.START) {
    if (taskIndex >= 0) {
      const currentTask = tasks[taskIndex];
      if (
        currentTask.status === WORLD_TASK_CONFIRMATION_STATUS.IN_PROGRESS ||
        currentTask.status === WORLD_TASK_CONFIRMATION_STATUS.BLOCKED
      ) {
        return currentTask;
      }
      throw WORLD_TASK_ERROR.WORLD_TASK_USER_TASK_STATUS_CONFLICT;
    }

    const timestamp = new Date().toISOString();
    const task = {
      username: identity.username,
      AppUserUUID: identity.AppUserUUID,
      taskKey: taskKey,
      taskName: taskData.taskName,
      status: WORLD_TASK_CONFIRMATION_STATUS.IN_PROGRESS,
      notes: '',
      startedAt: timestamp,
      updatedAt: timestamp,
    };
    await _writeUserTasks(filePath, [...tasks, task]);
    return task;
  }

  if (taskIndex < 0) {
    throw WORLD_TASK_ERROR.WORLD_TASK_USER_TASK_NOT_FOUND;
  }
  const currentTask = tasks[taskIndex];
  if (
    currentTask.status !== WORLD_TASK_CONFIRMATION_STATUS.IN_PROGRESS &&
    currentTask.status !== WORLD_TASK_CONFIRMATION_STATUS.BLOCKED
  ) {
    throw WORLD_TASK_ERROR.WORLD_TASK_USER_TASK_STATUS_CONFLICT;
  }

  const timestamp = new Date().toISOString();
  const updatedTask = { ...currentTask, ...taskData.updates, updatedAt: timestamp };
  if (operation === WORLD_TASK_CONFIRMATION_OPERATION.COMPLETE) {
    updatedTask.status = WORLD_TASK_CONFIRMATION_STATUS.COMPLETED;
    updatedTask.completedAt = timestamp;
  } else if (operation === WORLD_TASK_CONFIRMATION_OPERATION.CANCEL) {
    updatedTask.status = WORLD_TASK_CONFIRMATION_STATUS.CANCELLED;
    updatedTask.cancelledAt = timestamp;
  }

  const updatedTasks = [...tasks];
  updatedTasks[taskIndex] = updatedTask;
  await _writeUserTasks(filePath, updatedTasks);
  return updatedTask;
}

async function _queueUserTaskChange(filePath, operation, identity, taskKey, taskData) {
  const previousWrite = userTaskWriteQueues.get(filePath) || Promise.resolve();
  const pendingWrite = previousWrite.then(function () {
    return _applyQueuedUserTaskChange(filePath, operation, identity, taskKey, taskData);
  });
  const settledWrite = pendingWrite.then(
    () => undefined,
    () => undefined,
  );
  userTaskWriteQueues.set(filePath, settledWrite);
  try {
    return await pendingWrite;
  } finally {
    if (userTaskWriteQueues.get(filePath) === settledWrite) {
      userTaskWriteQueues.delete(filePath);
    }
  }
}

async function startTask(username, appUserUUID, taskKey, taskName) {
  try {
    const identity = _validateUserIdentity(username, appUserUUID);
    const taskKeyValidation = WORLD_TASK_CONFIRMATION_TASK_KEY_SCHEMA.validate(taskKey);
    const taskNameValidation = Joi.string().trim().min(1).max(255).required().validate(taskName);
    if (taskKeyValidation.error || taskNameValidation.error) {
      throw new Error(WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
    }

    const filePath = _getUserTaskFilePath(identity.username, identity.AppUserUUID);
    return await _queueUserTaskChange(
      filePath,
      WORLD_TASK_CONFIRMATION_OPERATION.START,
      identity,
      taskKeyValidation.value,
      { taskName: taskNameValidation.value },
    );
  } catch (error) {
    return _handleStorageError(error);
  }
}

async function _updateTask(username, appUserUUID, taskKey, updates, operation) {
  const identity = _validateUserIdentity(username, appUserUUID);
  const taskKeyValidation = WORLD_TASK_CONFIRMATION_TASK_KEY_SCHEMA.validate(taskKey);
  if (taskKeyValidation.error) {
    throw new Error(WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
  }

  const filePath = _getUserTaskFilePath(identity.username, identity.AppUserUUID);
  return await _queueUserTaskChange(filePath, operation, identity, taskKeyValidation.value, { updates: updates });
}

async function updateTaskInfo(username, appUserUUID, taskKey, updates) {
  try {
    const updatesValidation = Joi.object({
      status: Joi.string().valid(WORLD_TASK_CONFIRMATION_STATUS.IN_PROGRESS, WORLD_TASK_CONFIRMATION_STATUS.BLOCKED),
      notes: Joi.string().max(5000).allow(''),
    }).min(1).required().validate(updates);
    if (updatesValidation.error) {
      throw new Error(WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
    }
    return await _updateTask(
      username,
      appUserUUID,
      taskKey,
      updatesValidation.value,
      WORLD_TASK_CONFIRMATION_OPERATION.UPDATE,
    );
  } catch (error) {
    return _handleStorageError(error);
  }
}

/**
 * Đánh dấu nhiệm vụ COMPLETED.
 * @param {object} [completionData] { evidence?: Array, itemData?: object } lưu kèm task để đối soát/cộng thưởng
 */
async function completeTask(username, appUserUUID, taskKey, notes, completionData = {}) {
  try {
    const notesValidation = Joi.string().max(5000).allow('').validate(notes);
    if (notes !== undefined && notesValidation.error) {
      throw new Error(WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
    }
    const updates = notes === undefined ? {} : { notes: notesValidation.value };
    if (completionData.evidence !== undefined) {
      updates.evidence = completionData.evidence;
    }
    if (completionData.itemData !== undefined) {
      updates.itemData = completionData.itemData;
    }
    return await _updateTask(
      username,
      appUserUUID,
      taskKey,
      updates,
      WORLD_TASK_CONFIRMATION_OPERATION.COMPLETE,
    );
  } catch (error) {
    return _handleStorageError(error);
  }
}

async function cancelTask(username, appUserUUID, taskKey, notes) {
  try {
    const notesValidation = Joi.string().max(5000).allow('').validate(notes);
    if (notes !== undefined && notesValidation.error) {
      throw new Error(WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
    }
    const updates = notes === undefined ? {} : { notes: notesValidation.value };
    return await _updateTask(
      username,
      appUserUUID,
      taskKey,
      updates,
      WORLD_TASK_CONFIRMATION_OPERATION.CANCEL,
    );
  } catch (error) {
    return _handleStorageError(error);
  }
}

/** Đọc 1 user task theo taskKey; không có thì trả về undefined. */
async function getTask(username, appUserUUID, taskKey) {
  try {
    const taskKeyValidation = WORLD_TASK_CONFIRMATION_TASK_KEY_SCHEMA.validate(taskKey);
    if (taskKeyValidation.error) {
      throw new Error(WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
    }
    const tasks = await _readUserTasks(_getUserTaskFilePath(username, appUserUUID));
    return tasks.find(function (task) {
      return task.taskKey === taskKeyValidation.value;
    });
  } catch (error) {
    return _handleStorageError(error);
  }
}

module.exports = {
  getTask,
  startTask,
  updateTaskInfo,
  completeTask,
  cancelTask,
};
