'use strict';

// Giữ interface ResourceAccess để có thể thay LocalStorage bằng database sau này.
const SampleModuleWithMCPLocalStorage = require('./SampleModuleWithMCPLocalStorage');

async function insert(data) {
  return await SampleModuleWithMCPLocalStorage.insert(data);
}

async function find(filter = {}) {
  return await SampleModuleWithMCPLocalStorage.find(filter);
}

async function findById(sampleRecordId) {
  return await SampleModuleWithMCPLocalStorage.findById(sampleRecordId);
}

module.exports = { insert, find, findById };