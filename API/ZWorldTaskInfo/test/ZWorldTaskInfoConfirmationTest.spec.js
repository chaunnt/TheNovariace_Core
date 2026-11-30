'use strict';

const fs = require('fs/promises');
const path = require('path');
const express = require('express');
const axios = require('axios');
const { expect } = require('chai');
const { checkResponseBody, checkResponseStatus } = require('../../Common/test/Common');
const { registerRoutes } = require('../../../config/routeLoader');
const WorldTaskInfoManager = require('../manager/ZWorldTaskInfoManager');
const worldTaskRoutes = require('../route');
const {
  WORLD_TASK_CONFIRMATION_STORAGE_DIRECTORY,
  WORLD_TASK_CONFIRMATION_FILE_ENCODING,
  WORLD_TASK_CONFIRMATION_STATUS,
  WORLD_TASK_MCP_GUIDELINE,
  WORLD_TASK_ERROR,
} = require('../ZWorldTaskInfoConstants');

const WORLD_TASK_CONFIRMATION_TEST_HTTP_HOST = '127.0.0.1';
const WORLD_TASK_CONFIRMATION_TEST_ROUTE_PREFIX = '/WorldTaskInfo/user/';
const WORLD_TASK_CONFIRMATION_TEST_USERNAME = 'task-confirmation-test-user';
const WORLD_TASK_CONFIRMATION_TEST_USER_UUID = '96b2c842-9b76-46fe-a785-b291783aa5c0';
const WORLD_TASK_CONFIRMATION_TEST_API_KEY = 'world-task-confirmation-test-api-key';
const WORLD_TASK_CONFIRMATION_TEST_WRONG_API_KEY = 'world-task-confirmation-test-wrong-api-key';
const WORLD_TASK_CONFIRMATION_TEST_TASK_KEY = 'task-confirmation-main';
const WORLD_TASK_CONFIRMATION_TEST_TASK_NAME = 'Task confirmation test task';
const WORLD_TASK_CONFIRMATION_TEST_TIMEOUT_MS = 15000;
const WORLD_TASK_CONFIRMATION_TEST_STORAGE_ROOT = path.resolve(__dirname, '../../..', WORLD_TASK_CONFIRMATION_STORAGE_DIRECTORY);
const WORLD_TASK_CONFIRMATION_TEST_FILE_PATH = path.join(
  WORLD_TASK_CONFIRMATION_TEST_STORAGE_ROOT,
  `${WORLD_TASK_CONFIRMATION_TEST_USERNAME}_${WORLD_TASK_CONFIRMATION_TEST_USER_UUID}.json`,
);

let server;
let baseUrl;
let originalSystemApiKey;
let systemApiKeyChanged = false;
let ownsTestFile = false;

function _acceptAnyHttpStatus() {
  return true;
}

async function _postTaskConfirmation(routeName, payload, expectedStatus, apiKey) {
  const response = await axios.request({
    baseURL: baseUrl,
    url: `${WORLD_TASK_CONFIRMATION_TEST_ROUTE_PREFIX}${routeName}`,
    method: 'POST',
    data: payload,
    headers: apiKey === undefined ? {} : { apikey: apiKey },
    validateStatus: _acceptAnyHttpStatus,
    timeout: WORLD_TASK_CONFIRMATION_TEST_TIMEOUT_MS,
    proxy: false,
  });
  checkResponseStatus(response, expectedStatus);
  if (expectedStatus >= 400) {
    expect(response.data.error).to.be.a('string').and.not.equal('');
    await checkResponseBody(response, undefined, response.data.error);
  } else {
    await checkResponseBody(response);
    expect(response.data).to.have.all.keys('data', 'total', 'totalNextPage', 'guideline');
    expect(response.data.guideline).to.equal(WORLD_TASK_MCP_GUIDELINE);
    expect(response.data.total).to.equal(1);
    expect(response.data.totalNextPage).to.equal(0);
  }
  return response.data;
}

function _createTaskPayload(taskKey, taskName) {
  return {
    username: WORLD_TASK_CONFIRMATION_TEST_USERNAME,
    AppUserUUID: WORLD_TASK_CONFIRMATION_TEST_USER_UUID,
    taskKey: taskKey,
    taskName: taskName,
  };
}

function _createTaskIdentityPayload(taskKey) {
  return {
    username: WORLD_TASK_CONFIRMATION_TEST_USERNAME,
    AppUserUUID: WORLD_TASK_CONFIRMATION_TEST_USER_UUID,
    taskKey: taskKey,
  };
}

async function _readConfirmationTasks() {
  return JSON.parse(await fs.readFile(WORLD_TASK_CONFIRMATION_TEST_FILE_PATH, WORLD_TASK_CONFIRMATION_FILE_ENCODING));
}

function _listenTestServer(app) {
  return new Promise(function (resolve, reject) {
    const listeningServer = app.listen(0, WORLD_TASK_CONFIRMATION_TEST_HTTP_HOST, function () {
      resolve(listeningServer);
    });
    listeningServer.on('error', reject);
  });
}

function _closeTestServer() {
  return new Promise(function (resolve, reject) {
    server.close(function (error) {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
    server.closeAllConnections();
  });
}

describe('WorldTaskInfo user task confirmation APIs', function () {
  this.timeout(WORLD_TASK_CONFIRMATION_TEST_TIMEOUT_MS);

  before(async function () {
    let fileError;
    try {
      await fs.access(WORLD_TASK_CONFIRMATION_TEST_FILE_PATH);
    } catch (error) {
      fileError = error;
    }
    expect(fileError).to.have.property('code', 'ENOENT');
    ownsTestFile = true;
    originalSystemApiKey = process.env.SYSTEM_API_KEY;
    process.env.SYSTEM_API_KEY = WORLD_TASK_CONFIRMATION_TEST_API_KEY;
    systemApiKeyChanged = true;

    const app = express();
    app.use(express.json());
    registerRoutes(
      app,
      worldTaskRoutes.filter(function (route) {
        return route.path.startsWith('/user/') && route.path.includes('WorldTask');
      }),
      WorldTaskInfoManager,
      'WorldTaskInfo',
    );
    server = await _listenTestServer(app);
    baseUrl = `http://${WORLD_TASK_CONFIRMATION_TEST_HTTP_HOST}:${server.address().port}`;
  });

  after(async function () {
    try {
      if (server) {
        await _closeTestServer();
      }
    } finally {
      if (ownsTestFile) {
        await fs.rm(WORLD_TASK_CONFIRMATION_TEST_FILE_PATH, { force: true });
      }
      if (systemApiKeyChanged) {
        if (originalSystemApiKey === undefined) {
          delete process.env.SYSTEM_API_KEY;
        } else {
          process.env.SYSTEM_API_KEY = originalSystemApiKey;
        }
      }
    }
  });

  it('requires the partner API key and does not create user data on rejected requests', async function () {
    await _postTaskConfirmation(
      'startUserWorldTask',
      _createTaskPayload(WORLD_TASK_CONFIRMATION_TEST_TASK_KEY, WORLD_TASK_CONFIRMATION_TEST_TASK_NAME),
      403,
      WORLD_TASK_CONFIRMATION_TEST_WRONG_API_KEY,
    );
    let fileError;
    try {
      await fs.access(WORLD_TASK_CONFIRMATION_TEST_FILE_PATH);
    } catch (error) {
      fileError = error;
    }
    expect(fileError).to.have.property('code', 'ENOENT');
  });

  it('starts and updates one task record in the user-specific JSON file', async function () {
    const startResponse = await _postTaskConfirmation(
      'startUserWorldTask',
      _createTaskPayload(WORLD_TASK_CONFIRMATION_TEST_TASK_KEY, WORLD_TASK_CONFIRMATION_TEST_TASK_NAME),
      200,
      WORLD_TASK_CONFIRMATION_TEST_API_KEY,
    );
    expect(startResponse.data).to.include({
      username: WORLD_TASK_CONFIRMATION_TEST_USERNAME,
      AppUserUUID: WORLD_TASK_CONFIRMATION_TEST_USER_UUID,
      taskKey: WORLD_TASK_CONFIRMATION_TEST_TASK_KEY,
      taskName: WORLD_TASK_CONFIRMATION_TEST_TASK_NAME,
      status: WORLD_TASK_CONFIRMATION_STATUS.IN_PROGRESS,
      notes: '',
    });
    expect(Date.parse(startResponse.data.startedAt)).to.be.a('number');

    const duplicateResponse = await _postTaskConfirmation(
      'startUserWorldTask',
      _createTaskPayload(WORLD_TASK_CONFIRMATION_TEST_TASK_KEY, 'A different name does not replace the first start'),
      200,
      WORLD_TASK_CONFIRMATION_TEST_API_KEY,
    );
    expect(duplicateResponse.data).to.deep.equal(startResponse.data);

    const updateResponse = await _postTaskConfirmation(
      'updateUserWorldTaskInfo',
      { ..._createTaskIdentityPayload(WORLD_TASK_CONFIRMATION_TEST_TASK_KEY), status: WORLD_TASK_CONFIRMATION_STATUS.BLOCKED, notes: 'Waiting for an item' },
      200,
      WORLD_TASK_CONFIRMATION_TEST_API_KEY,
    );
    expect(updateResponse.data.status).to.equal(WORLD_TASK_CONFIRMATION_STATUS.BLOCKED);
    expect(updateResponse.data.notes).to.equal('Waiting for an item');
    expect(await _readConfirmationTasks()).to.have.lengthOf(1);

    const resumeResponse = await _postTaskConfirmation(
      'updateUserWorldTaskInfo',
      { ..._createTaskIdentityPayload(WORLD_TASK_CONFIRMATION_TEST_TASK_KEY), status: WORLD_TASK_CONFIRMATION_STATUS.IN_PROGRESS },
      200,
      WORLD_TASK_CONFIRMATION_TEST_API_KEY,
    );
    expect(resumeResponse.data.status).to.equal(WORLD_TASK_CONFIRMATION_STATUS.IN_PROGRESS);
    expect(resumeResponse.data.notes).to.equal('Waiting for an item');
  });

  it('completes a started task and prevents terminal tasks from changing again', async function () {
    const response = await _postTaskConfirmation(
      'completeUserWorldTask',
      { ..._createTaskIdentityPayload(WORLD_TASK_CONFIRMATION_TEST_TASK_KEY), notes: 'Finished successfully' },
      200,
      WORLD_TASK_CONFIRMATION_TEST_API_KEY,
    );
    expect(response.data.status).to.equal(WORLD_TASK_CONFIRMATION_STATUS.COMPLETED);
    expect(response.data.notes).to.equal('Finished successfully');
    expect(Date.parse(response.data.completedAt)).to.be.a('number');

    await _postTaskConfirmation(
      'updateUserWorldTaskInfo',
      { ..._createTaskIdentityPayload(WORLD_TASK_CONFIRMATION_TEST_TASK_KEY), notes: 'No longer editable' },
      409,
      WORLD_TASK_CONFIRMATION_TEST_API_KEY,
    );
    await _postTaskConfirmation(
      'completeUserWorldTask',
      _createTaskIdentityPayload('unknown-task'),
      404,
      WORLD_TASK_CONFIRMATION_TEST_API_KEY,
    );
  });

  it('cancels a separately started task and validates task update fields', async function () {
    const cancelledTaskKey = 'task-confirmation-cancel';
    await _postTaskConfirmation(
      'startUserWorldTask',
      _createTaskPayload(cancelledTaskKey, 'Task to cancel'),
      200,
      WORLD_TASK_CONFIRMATION_TEST_API_KEY,
    );
    const cancelResponse = await _postTaskConfirmation(
      'cancelUserWorldTask',
      { ..._createTaskIdentityPayload(cancelledTaskKey), notes: 'User cancelled' },
      200,
      WORLD_TASK_CONFIRMATION_TEST_API_KEY,
    );
    expect(cancelResponse.data.status).to.equal(WORLD_TASK_CONFIRMATION_STATUS.CANCELLED);
    expect(cancelResponse.data.notes).to.equal('User cancelled');
    expect(Date.parse(cancelResponse.data.cancelledAt)).to.be.a('number');

    await _postTaskConfirmation(
      'updateUserWorldTaskInfo',
      { ..._createTaskIdentityPayload(cancelledTaskKey), status: WORLD_TASK_CONFIRMATION_STATUS.COMPLETED },
      400,
      WORLD_TASK_CONFIRMATION_TEST_API_KEY,
    );
  });
});
