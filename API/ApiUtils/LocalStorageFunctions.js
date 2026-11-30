'use strict';

const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

const LOCAL_STORAGE_ROOT_DIRECTORY = path.resolve(__dirname, '../../running');
const LOCAL_STORAGE_LEGACY_DIRECTORY = path.join(LOCAL_STORAGE_ROOT_DIRECTORY, 'localstorage');
const LOCAL_STORAGE_COLLECTION_PATTERN = /^[A-Za-z][A-Za-z0-9_-]*$/;
const LOCAL_STORAGE_FILE_ENCODING = 'utf8';
const LOCAL_STORAGE_MISSING_FILE_CODE = 'ENOENT';
const LOCAL_STORAGE_CREATE_FILE_FLAG = 'wx';
const LOCAL_STORAGE_OPERATION_TYPE = { INSERT: 'insert', UPDATE: 'update', DELETE: 'delete' };
const LOCAL_STORAGE_ERROR_CODE = {
  LOCAL_STORAGE_INVALID_COLLECTION: 'LOCAL_STORAGE_INVALID_COLLECTION',
  LOCAL_STORAGE_INVALID_DOCUMENT: 'LOCAL_STORAGE_INVALID_DOCUMENT',
  LOCAL_STORAGE_INVALID_RECORD: 'LOCAL_STORAGE_INVALID_RECORD',
  LOCAL_STORAGE_ID_EXHAUSTED: 'LOCAL_STORAGE_ID_EXHAUSTED',
};
const localStorageWriteQueues = new Map();

function _getLocalStorageFilePath(collectionName) {
  if (typeof collectionName !== 'string' || !LOCAL_STORAGE_COLLECTION_PATTERN.test(collectionName)) {
    throw new Error(LOCAL_STORAGE_ERROR_CODE.LOCAL_STORAGE_INVALID_COLLECTION);
  }
  return path.join(LOCAL_STORAGE_ROOT_DIRECTORY, collectionName, `${collectionName}.json`);
}

async function _readLocalStorageFile(filePath) {
  let content;
  try {
    content = await fs.readFile(filePath, LOCAL_STORAGE_FILE_ENCODING);
  } catch (error) {
    if (error.code === LOCAL_STORAGE_MISSING_FILE_CODE) {
      try {
        content = await fs.readFile(path.join(LOCAL_STORAGE_LEGACY_DIRECTORY, path.basename(filePath)), LOCAL_STORAGE_FILE_ENCODING);
      } catch (legacyError) {
        if (legacyError.code === LOCAL_STORAGE_MISSING_FILE_CODE) {
          return { lastId: 0, records: [] };
        }
        throw legacyError;
      }
    } else {
      throw error;
    }
  }

  const document = JSON.parse(content);
  if (
    !document ||
    !Number.isSafeInteger(document.lastId) ||
    document.lastId < 0 ||
    !Array.isArray(document.records) ||
    document.records.some(record => !record || typeof record !== 'object' || Array.isArray(record))
  ) {
    throw new Error(LOCAL_STORAGE_ERROR_CODE.LOCAL_STORAGE_INVALID_DOCUMENT);
  }
  return document;
}

async function _writeLocalStorageFile(filePath, document) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporaryPath, JSON.stringify(document, null, 2), {
      encoding: LOCAL_STORAGE_FILE_ENCODING,
      flag: LOCAL_STORAGE_CREATE_FILE_FLAG,
      mode: 0o600,
    });
    await fs.rename(temporaryPath, filePath);
  } finally {
    await fs.rm(temporaryPath, { force: true });
  }
}

async function _applyLocalStorageChange(filePath, operation, idField, id, data, filter) {
  const document = await _readLocalStorageFile(filePath);
  let result;

  if (operation === LOCAL_STORAGE_OPERATION_TYPE.INSERT) {
    if (document.lastId >= Number.MAX_SAFE_INTEGER) {
      throw new Error(LOCAL_STORAGE_ERROR_CODE.LOCAL_STORAGE_ID_EXHAUSTED);
    }
    document.lastId += 1;
    result = { ...data, [idField]: document.lastId };
    document.records.push(result);
  } else {
    const index = document.records.findIndex(record => {
      return record[idField] === id && Object.keys(filter).every(key => record[key] === filter[key]);
    });
    if (index < 0) {
      return undefined;
    }
    if (operation === LOCAL_STORAGE_OPERATION_TYPE.DELETE) {
      result = document.records.splice(index, 1)[0];
    } else {
      result = { ...document.records[index], ...data, [idField]: id };
      document.records[index] = result;
    }
  }

  await _writeLocalStorageFile(filePath, document);
  return result;
}

async function _queueLocalStorageChange(collectionName, operation, idField, id, data, filter) {
  const filePath = _getLocalStorageFilePath(collectionName);
  if (!LOCAL_STORAGE_COLLECTION_PATTERN.test(idField) || !data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(LOCAL_STORAGE_ERROR_CODE.LOCAL_STORAGE_INVALID_RECORD);
  }

  // Serialize the entire read-modify-write operation, not just the final write.
  const previousWrite = localStorageWriteQueues.get(filePath) || Promise.resolve();
  const pendingWrite = previousWrite.then(() => _applyLocalStorageChange(filePath, operation, idField, id, data, filter));
  const settledWrite = pendingWrite.then(
    () => undefined,
    () => undefined,
  );
  localStorageWriteQueues.set(filePath, settledWrite);
  try {
    return await pendingWrite;
  } finally {
    if (localStorageWriteQueues.get(filePath) === settledWrite) {
      localStorageWriteQueues.delete(filePath);
    }
  }
}

async function readLocalStorage(collectionName) {
  const filePath = _getLocalStorageFilePath(collectionName);
  await localStorageWriteQueues.get(filePath);
  const document = await _readLocalStorageFile(filePath);
  return document.records;
}

async function insertLocalStorageRecord(collectionName, idField, data) {
  return await _queueLocalStorageChange(collectionName, LOCAL_STORAGE_OPERATION_TYPE.INSERT, idField, undefined, data, {});
}

async function updateLocalStorageRecord(collectionName, idField, id, data, filter = {}) {
  return await _queueLocalStorageChange(collectionName, LOCAL_STORAGE_OPERATION_TYPE.UPDATE, idField, id, data, filter);
}

async function deleteLocalStorageRecord(collectionName, idField, id, filter = {}) {
  return await _queueLocalStorageChange(collectionName, LOCAL_STORAGE_OPERATION_TYPE.DELETE, idField, id, {}, filter);
}

module.exports = {
  readLocalStorage,
  insertLocalStorageRecord,
  updateLocalStorageRecord,
  deleteLocalStorageRecord,
};