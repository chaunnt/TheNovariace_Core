'use strict';

// Giữ interface ResourceAccess để có thể thay LocalStorage bằng database sau này.
const TaskBoardTaskRequestLocalStorage = require('./TaskBoardTaskRequestLocalStorage');

async function find(filter = {}) {
  return await TaskBoardTaskRequestLocalStorage.find(filter);
}

async function findById(taskRequestId) {
  return await TaskBoardTaskRequestLocalStorage.findById(taskRequestId);
}

async function insert(data) {
  return await TaskBoardTaskRequestLocalStorage.insert(data);
}

async function updateById(taskRequestId, data, filter = {}) {
  return await TaskBoardTaskRequestLocalStorage.updateById(taskRequestId, data, filter);
}

module.exports = { find, findById, insert, updateById };
