'use strict';

const {
  WORLD_TASK_STATUS,
  WORLD_TASK_TYPE,
  WORLD_TASK_DIFFICULTY,
  WORLD_TASK_REPEAT_TYPE,
  WORLD_TASK_EMPTY_TEXT,
  WORLD_TASK_WRITABLE_FIELDS,
  WORLD_TASK_ERROR,
  WORLD_TASK_REQUIRED_LEVEL,
  WORLD_TASK_TARGET_TYPE,
} = require('./ZWorldTaskInfoConstants');

function prepareUpdateData(payload) {
  const data = {};
  for (const field of WORLD_TASK_WRITABLE_FIELDS) {
    if (payload[field] !== undefined) {
      data[field] = payload[field];
    }
  }
  return data;
}

function validateTaskTimeRange(data) {
  if (data.availableFrom && data.availableUntil && Date.parse(data.availableFrom) >= Date.parse(data.availableUntil)) {
    throw WORLD_TASK_ERROR.WORLD_TASK_INVALID_TIME_RANGE;
  }
}

function prepareInsertData(payload) {
  const data = {
    taskDescription: WORLD_TASK_EMPTY_TEXT,
    taskType: WORLD_TASK_TYPE.SIDE,
    taskStatus: WORLD_TASK_STATUS.DRAFT,
    difficulty: WORLD_TASK_DIFFICULTY.NORMAL,
    requiredLevel: WORLD_TASK_REQUIRED_LEVEL.DEFAULT,
    objectives: [],
    currencyRewards: [],
    experienceRewards: [],
    reputationRewards: [],
    repeatType: WORLD_TASK_REPEAT_TYPE.NONE,
    cooldownSeconds: 0,
    availableFrom: null,
    availableUntil: null,
    location: WORLD_TASK_EMPTY_TEXT,
    giverNpcCode: WORLD_TASK_EMPTY_TEXT,
    iconUrl: WORLD_TASK_EMPTY_TEXT,
    tags: [],
    ...prepareUpdateData(payload),
  };
  validateTaskTimeRange(data);
  return data;
}

function calculateTotalNextPage(skip, limit, total) {
  return Math.min(limit, Math.max(0, total - skip - limit));
}

function convertDefaultTaskToInsertData(task) {
  const taskData = task.data;
  return prepareInsertData({
    taskName: task.display.name.en,
    taskDescription: task.display.description.en,
    taskType: taskData.taskType,
    taskStatus: taskData.taskStatus,
    difficulty: taskData.difficulty,
    requiredLevel: taskData.requiredLevel,
    repeatType: taskData.repeatType,
    objectives: taskData.objectives.map(function (objective) {
      return {
        objectiveKey: objective.objectiveKey,
        description: task.guidelineForAIAgent.normalName,
        targetType: WORLD_TASK_TARGET_TYPE.COLLECT,
        targetId: null,
        targetAmount: objective.targetAmount,
      };
    }),
    experienceRewards: taskData.experienceRewards,
  });
}

module.exports = {
  convertDefaultTaskToInsertData,
  prepareInsertData,
  prepareUpdateData,
  validateTaskTimeRange,
  calculateTotalNextPage,
};