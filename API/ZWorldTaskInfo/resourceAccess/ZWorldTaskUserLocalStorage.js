'use strict';

const fs = require('fs/promises');
const path = require('path');
const Joi = require('joi');
const { randomUUID } = require('crypto');
const {
  WORLD_TASK_USER_STORAGE_DIRECTORY,
  WORLD_TASK_USER_FILE_PREFIX,
  WORLD_TASK_USER_FILE_ENCODING,
  WORLD_TASK_USER_MISSING_FILE_CODE,
  WORLD_TASK_USER_STATUS,
  WORLD_TASK_USER_TASK_TYPE,
  WORLD_TASK_ERROR,
  WORLD_TASK_LOG_PREFIX,
} = require('../ZWorldTaskInfoConstants');

const WORLD_TASK_USER_STORAGE_ROOT = path.resolve(__dirname, '../../..', WORLD_TASK_USER_STORAGE_DIRECTORY);
const WORLD_TASK_USER_CREATE_FLAG = 'wx';
const userTaskWriteQueues = new Map();

const appUserUUIDSchema = Joi.string().guid().required();
// Task record is a copy of the frontend world definition plus player progress.
const userTaskRecordSchema = Joi.object({
  type: Joi.string().valid(WORLD_TASK_USER_TASK_TYPE).required(),
  key: Joi.string().trim().min(1).max(128).required(),
  progress: Joi.object({
    status: Joi.string().valid(...Object.values(WORLD_TASK_USER_STATUS)).required(),
    acceptedAt: Joi.string().isoDate().required(),
    completedAt: Joi.string().isoDate(),
    evidence: Joi.array().max(100).required(),
  }).unknown(true).required(),
}).unknown(true);
const userTaskFileSchema = Joi.array().items(userTaskRecordSchema).unique('key').required();

function _handleStorageError(error) {
  console.error(WORLD_TASK_LOG_PREFIX, error);
  throw WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED;
}

function _getUserTaskFilePath(appUserUUID, taskStatus) {
  const validation = appUserUUIDSchema.validate(appUserUUID);
  if (validation.error) {
    throw validation.error;
  }
  return path.join(WORLD_TASK_USER_STORAGE_ROOT, `${WORLD_TASK_USER_FILE_PREFIX}${appUserUUID}_${taskStatus}.json`);
}

async function _readUserTaskFile(filePath) {
  let content;
  try {
    content = await fs.readFile(filePath, WORLD_TASK_USER_FILE_ENCODING);
  } catch (error) {
    if (error.code === WORLD_TASK_USER_MISSING_FILE_CODE) {
      return [];
    }
    throw error;
  }
  const records = JSON.parse(content);
  const validation = userTaskFileSchema.validate(records);
  if (validation.error) {
    throw validation.error;
  }
  return records;
}

async function _writeUserTaskFile(filePath, records) {
  await fs.mkdir(WORLD_TASK_USER_STORAGE_ROOT, { recursive: true });
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporaryPath, JSON.stringify(records, null, 2), {
      encoding: WORLD_TASK_USER_FILE_ENCODING,
      flag: WORLD_TASK_USER_CREATE_FLAG,
      mode: 0o600,
    });
    await fs.rename(temporaryPath, filePath);
  } finally {
    await fs.rm(temporaryPath, { force: true });
  }
}

async function _readAllUserTaskFiles(appUserUUID) {
  const tasksByStatus = {};
  for (const taskStatus of Object.values(WORLD_TASK_USER_STATUS)) {
    tasksByStatus[taskStatus] = await _readUserTaskFile(_getUserTaskFilePath(appUserUUID, taskStatus));
  }
  return tasksByStatus;
}

async function _ensureUserTaskFiles(appUserUUID) {
  for (const taskStatus of Object.values(WORLD_TASK_USER_STATUS)) {
    const filePath = _getUserTaskFilePath(appUserUUID, taskStatus);
    try {
      await fs.access(filePath);
    } catch (error) {
      if (error.code !== WORLD_TASK_USER_MISSING_FILE_CODE) {
        throw error;
      }
      await _writeUserTaskFile(filePath, []);
    }
  }
}

async function _applyAcceptedTask(appUserUUID, task) {
  await _ensureUserTaskFiles(appUserUUID);
  const tasksByStatus = await _readAllUserTaskFiles(appUserUUID);
  const allTasks = Object.values(tasksByStatus).flat();
  if (allTasks.some(record => record.key === task.key)) {
    return allTasks;
  }
  const acceptedTasks = [...tasksByStatus[WORLD_TASK_USER_STATUS.ACCEPTED], task];
  await _writeUserTaskFile(_getUserTaskFilePath(appUserUUID, WORLD_TASK_USER_STATUS.ACCEPTED), acceptedTasks);
  return [...allTasks, task];
}

// Idempotent: a task already stored in any status file is not inserted again.
async function insertAcceptedTask(appUserUUID, task) {
  try {
    const validation = userTaskRecordSchema.required().validate(task);
    if (validation.error) {
      throw validation.error;
    }
    if (validation.value.progress.status !== WORLD_TASK_USER_STATUS.ACCEPTED) {
      throw new Error(WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
    }
    _getUserTaskFilePath(appUserUUID, WORLD_TASK_USER_STATUS.ACCEPTED);
    const previousWrite = userTaskWriteQueues.get(appUserUUID) || Promise.resolve();
    const pendingWrite = previousWrite.then(() => _applyAcceptedTask(appUserUUID, validation.value));
    const settledWrite = pendingWrite.then(
      () => undefined,
      () => undefined,
    );
    userTaskWriteQueues.set(appUserUUID, settledWrite);
    try {
      return await pendingWrite;
    } finally {
      if (userTaskWriteQueues.get(appUserUUID) === settledWrite) {
        userTaskWriteQueues.delete(appUserUUID);
      }
    }
  } catch (error) {
    return _handleStorageError(error);
  }
}

async function _applyTaskStatusUpdate(appUserUUID, taskKey, status) {
  await _ensureUserTaskFiles(appUserUUID);
  const tasksByStatus = await _readAllUserTaskFiles(appUserUUID);
  const currentStatus = Object.values(WORLD_TASK_USER_STATUS).find(function (taskStatus) {
    return tasksByStatus[taskStatus].some(function (record) {
      return record.key === taskKey;
    });
  });
  if (!currentStatus) {
    throw WORLD_TASK_ERROR.WORLD_TASK_USER_TASK_NOT_FOUND;
  }

  const currentTask = tasksByStatus[currentStatus].find(function (record) {
    return record.key === taskKey;
  });
  if (currentStatus !== status) {
    const progress = { ...currentTask.progress, status: status };
    if (status === WORLD_TASK_USER_STATUS.COMPLETED) {
      progress.completedAt = new Date().toISOString();
    } else {
      delete progress.completedAt;
    }
    const updatedTask = { ...currentTask, progress: progress };
    const sourceTasks = tasksByStatus[currentStatus].filter(function (record) {
      return record.key !== taskKey;
    });
    const targetTasks = [...tasksByStatus[status], updatedTask];
    await _writeUserTaskFile(_getUserTaskFilePath(appUserUUID, status), targetTasks);
    await _writeUserTaskFile(_getUserTaskFilePath(appUserUUID, currentStatus), sourceTasks);
    tasksByStatus[status] = targetTasks;
    tasksByStatus[currentStatus] = sourceTasks;
  }
  return Object.values(tasksByStatus).flat();
}

async function updateTaskStatus(appUserUUID, taskKey, status) {
  try {
    const appUserValidation = appUserUUIDSchema.validate(appUserUUID);
    const taskKeyValidation = Joi.string().trim().min(1).max(128).required().validate(taskKey);
    const statusValidation = Joi.string().valid(...Object.values(WORLD_TASK_USER_STATUS)).required().validate(status);
    if (appUserValidation.error || taskKeyValidation.error || statusValidation.error) {
      throw new Error(WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
    }
    const previousWrite = userTaskWriteQueues.get(appUserUUID) || Promise.resolve();
    const pendingWrite = previousWrite.then(function () {
      return _applyTaskStatusUpdate(appUserUUID, taskKeyValidation.value, statusValidation.value);
    });
    const settledWrite = pendingWrite.then(
      () => undefined,
      () => undefined,
    );
    userTaskWriteQueues.set(appUserUUID, settledWrite);
    try {
      return await pendingWrite;
    } finally {
      if (userTaskWriteQueues.get(appUserUUID) === settledWrite) {
        userTaskWriteQueues.delete(appUserUUID);
      }
    }
  } catch (error) {
    if (error === WORLD_TASK_ERROR.WORLD_TASK_USER_TASK_NOT_FOUND) {
      throw error;
    }
    return _handleStorageError(error);
  }
}

module.exports = {
  insertAcceptedTask,
  updateTaskStatus,
};
