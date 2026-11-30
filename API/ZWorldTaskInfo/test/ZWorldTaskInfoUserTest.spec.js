'use strict';

const fs = require('fs/promises');
const path = require('path');
const express = require('express');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const { expect } = require('chai');
const { checkResponseBody, checkResponseStatus } = require('../../Common/test/Common');
const { registerRoutes } = require('../../../config/routeLoader');
const WorldTaskInfoManager = require('../manager/ZWorldTaskInfoManager');
const WorldTaskInfoLocalStorage = require('../resourceAccess/ZWorldTaskInfoLocalStorage');
const { deleteLocalStorageRecord } = require('../../ApiUtils/LocalStorageFunctions');
const worldTaskRoutes = require('../route');
const {
	WORLD_TASK_MODEL_NAME,
	WORLD_TASK_PRIMARY_KEY,
	WORLD_TASK_STATUS,
	WORLD_TASK_TYPE,
	WORLD_TASK_DIFFICULTY,
	WORLD_TASK_REPEAT_TYPE,
	WORLD_TASK_DELETE_STATUS,
	WORLD_TASK_CURRENCY_TYPE,
	WORLD_TASK_EXPERIENCE_TYPE,
	WORLD_TASK_REPUTATION_TYPE,
	WORLD_TASK_TARGET_TYPE,
	WORLD_TASK_REQUIRED_LEVEL,
	WORLD_TASK_DEFAULT_PAGING,
	WORLD_TASK_DEFAULT_ORDER,
	WORLD_TASK_SORT_FIELDS,
	WORLD_TASK_SORT_ASCENDING,
	WORLD_TASK_USER_STORAGE_DIRECTORY,
	WORLD_TASK_USER_FILE_PREFIX,
	WORLD_TASK_USER_FILE_ENCODING,
	WORLD_TASK_USER_MISSING_FILE_CODE,
	WORLD_TASK_USER_STATUS,
	WORLD_TASK_USER_TASK_TYPE,
	WORLD_TASK_MCP_GUIDELINE,
	WORLD_TASK_ERROR,
} = require('../ZWorldTaskInfoConstants');

const WORLD_TASK_TEST_HTTP_HOST = '127.0.0.1';
const WORLD_TASK_TEST_HTTP_METHOD = 'POST';
const WORLD_TASK_TEST_ROUTE_PREFIX = '/WorldTaskInfo/user/';
const WORLD_TASK_TEST_LIST_ROUTE = `${WORLD_TASK_TEST_ROUTE_PREFIX}getUserWorldTaskList`;
const WORLD_TASK_TEST_DETAIL_ROUTE = `${WORLD_TASK_TEST_ROUTE_PREFIX}getUserWorldTaskDetailById`;
const WORLD_TASK_TEST_ACCEPT_ROUTE = `${WORLD_TASK_TEST_ROUTE_PREFIX}acceptUserWorldTask`;
const WORLD_TASK_TEST_JWT_SECRET = 'world-task-user-api-test-only-secret';
const WORLD_TASK_TEST_WRONG_SECRET = 'world-task-user-api-wrong-secret';
const WORLD_TASK_TEST_USER_UUID = 'b458e0b5-b1b0-4faf-908c-145f34649d01';
const WORLD_TASK_TEST_OTHER_UUID = 'b458e0b5-b1b0-4faf-908c-145f34649d02';
const WORLD_TASK_TEST_USER_UUIDS = [WORLD_TASK_TEST_USER_UUID, WORLD_TASK_TEST_OTHER_UUID];
const WORLD_TASK_TEST_FIXTURE_PREFIX = '__world_task_user_api_spec__';
const WORLD_TASK_TEST_LOCATION_VALUE = `${WORLD_TASK_TEST_FIXTURE_PREFIX}_location`;
const WORLD_TASK_TEST_NPC_VALUE = `${WORLD_TASK_TEST_FIXTURE_PREFIX}_npc`;
const WORLD_TASK_TEST_ACCEPTED_TIME = '2026-01-01T00:00:00.000Z';
const WORLD_TASK_TEST_COMPLETED_TIME = '2026-01-02T00:00:00.000Z';
const WORLD_TASK_TEST_FUTURE_FROM = '2098-01-01T00:00:00.000Z';
const WORLD_TASK_TEST_FUTURE_UNTIL = '2099-01-01T00:00:00.000Z';
const WORLD_TASK_TEST_PAST_FROM = '2000-01-01T00:00:00.000Z';
const WORLD_TASK_TEST_PAST_UNTIL = '2001-01-01T00:00:00.000Z';
const WORLD_TASK_TEST_KEY_CHARACTER = 'K';
const WORLD_TASK_TEST_INVALID_ENUM = 'NOT_A_WORLD_TASK_ENUM';
const WORLD_TASK_TEST_INVALID_JSON = '{invalid-json';
const WORLD_TASK_TEST_INVALID_DATE = 'not-an-iso-date';
const WORLD_TASK_TEST_MISSING_AUTH_ERROR = '"authorization" is required';
const WORLD_TASK_TEST_INVALID_AUTH_ERROR = 'Invalid token';
const WORLD_TASK_TEST_INVALID_BEARER = 'Bearer invalid-token';
const WORLD_TASK_TEST_BASIC_AUTH = 'Basic invalid-token';
const WORLD_TASK_TEST_SORT_DESCENDING = WORLD_TASK_DEFAULT_ORDER.value;
const WORLD_TASK_TEST_USER_STORAGE_ROOT = path.resolve(__dirname, '../../..', WORLD_TASK_USER_STORAGE_DIRECTORY);
const WORLD_TASK_TEST_TIMEOUT_MS = 15000;

let server;
let baseUrl;
let authorization;
let expiredAuthorization;
let wrongAuthorization;
let originalJwtSecret;
let ownsUserFiles = false;
let jwtConfigurationChanged = false;
const fixtureRecords = [];
const fixtures = {};

function _acceptAnyHttpStatus() {
	return true;
}

async function _postWorldTask(route, payload, expectedStatus = 200, authHeader = authorization, expectedError) {
	const response = await axios.request({
		baseURL: baseUrl,
		url: route,
		method: WORLD_TASK_TEST_HTTP_METHOD,
		data: payload,
		headers: authHeader === null ? {} : { authorization: authHeader },
		validateStatus: _acceptAnyHttpStatus,
		timeout: WORLD_TASK_TEST_TIMEOUT_MS,
		proxy: false,
	});
	try {
		checkResponseStatus(response, expectedStatus);
		if (expectedStatus >= 400) {
			expect(response.data.error).to.be.a('string').and.not.equal('');
			await checkResponseBody(response, undefined, expectedError === undefined ? response.data.error : expectedError);
		} else {
			await checkResponseBody(response);
			expect(response.data).to.have.all.keys('data', 'total', 'totalNextPage', 'guideline');
			expect(response.data.guideline).to.equal(WORLD_TASK_MCP_GUIDELINE);
			expect(response.data.total).to.be.a('number').and.at.least(0);
			expect(response.data.totalNextPage).to.be.a('number').and.at.least(0);
		}
		return response.data;
	} catch (error) {
		console.error({ route: route, payload: payload, status: response.status, body: response.data });
		throw error;
	}
}

function _userTaskFilePath(appUserUUID, status) {
	return path.join(WORLD_TASK_TEST_USER_STORAGE_ROOT, `${WORLD_TASK_USER_FILE_PREFIX}${appUserUUID}_${status}.json`);
}

async function _readUserTasks(appUserUUID, status) {
	return JSON.parse(await fs.readFile(_userTaskFilePath(appUserUUID, status), WORLD_TASK_USER_FILE_ENCODING));
}

async function _clearUserTaskFixtures() {
	for (const appUserUUID of WORLD_TASK_TEST_USER_UUIDS) {
		for (const status of Object.values(WORLD_TASK_USER_STATUS)) {
			await fs.rm(_userTaskFilePath(appUserUUID, status), { force: true });
		}
	}
}

async function _assertUserTaskFilesMissing() {
	for (const appUserUUID of WORLD_TASK_TEST_USER_UUIDS) {
		for (const status of Object.values(WORLD_TASK_USER_STATUS)) {
			let accessError;
			try {
				await fs.access(_userTaskFilePath(appUserUUID, status));
			} catch (error) {
				accessError = error;
			}
			expect(accessError).to.have.property('code', WORLD_TASK_USER_MISSING_FILE_CODE);
		}
	}
}

async function _insertTaskFixture(name, overrides = {}) {
	const result = await WorldTaskInfoManager.insertWorldTask({
		taskName: `${WORLD_TASK_TEST_FIXTURE_PREFIX}_${name}`,
		taskDescription: WORLD_TASK_TEST_FIXTURE_PREFIX,
		taskStatus: WORLD_TASK_STATUS.ACTIVE,
		taskType: WORLD_TASK_TYPE.MAIN,
		difficulty: WORLD_TASK_DIFFICULTY.NORMAL,
		requiredLevel: WORLD_TASK_REQUIRED_LEVEL.DEFAULT,
		location: WORLD_TASK_TEST_LOCATION_VALUE,
		giverNpcCode: WORLD_TASK_TEST_NPC_VALUE,
		objectives: Object.values(WORLD_TASK_TARGET_TYPE).map(function (targetType) {
			return {
				objectiveKey: targetType,
				description: `${WORLD_TASK_TEST_FIXTURE_PREFIX}_${targetType}`,
				targetType: targetType,
				targetId: targetType,
				targetAmount: 2,
			};
		}),
		currencyRewards: Object.values(WORLD_TASK_CURRENCY_TYPE).map(function (currencyType) {
			return { currencyType: currencyType, amount: 10 };
		}),
		experienceRewards: Object.values(WORLD_TASK_EXPERIENCE_TYPE).map(function (experienceType) {
			return { experienceType: experienceType, amount: 20 };
		}),
		reputationRewards: Object.values(WORLD_TASK_REPUTATION_TYPE).map(function (reputationType) {
			return { reputationType: reputationType, amount: 30 };
		}),
		repeatType: WORLD_TASK_REPEAT_TYPE.NONE,
		cooldownSeconds: 0,
		...overrides,
	});
	fixtureRecords.push(result.data);
	fixtures[name] = result.data;
	return result.data;
}

function _createAcceptedTask(record = fixtures.lifecycle, key = record.taskName) {
	return {
		...record,
		type: WORLD_TASK_USER_TASK_TYPE,
		key: key,
		progress: {
			status: WORLD_TASK_USER_STATUS.ACCEPTED,
			acceptedAt: WORLD_TASK_TEST_ACCEPTED_TIME,
			evidence: [],
		},
	};
}

function _createAcceptPayload(task = _createAcceptedTask(), appUserUUID = WORLD_TASK_TEST_USER_UUID) {
	return { AppUserUUID: appUserUUID, task: task };
}

function _activeFixtures() {
	return fixtureRecords.filter(function (record) {
		return record.taskStatus === WORLD_TASK_STATUS.ACTIVE && record.isDeleted === WORLD_TASK_DELETE_STATUS.AVAILABLE;
	});
}

function _sortFixtures(records, key, direction) {
	const multiplier = direction === WORLD_TASK_SORT_ASCENDING ? 1 : -1;
	return [...records].sort(function (left, right) {
		if (left[key] === right[key]) {
			return (left.worldTaskInfoId - right.worldTaskInfoId) * multiplier;
		}
		return (left[key] > right[key] ? 1 : -1) * multiplier;
	});
}

function _listenTestServer(app) {
	return new Promise(function (resolve, reject) {
		const listeningServer = app.listen(0, WORLD_TASK_TEST_HTTP_HOST, function () {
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

describe('WorldTaskInfo /user/* APIs', function () {
	this.timeout(WORLD_TASK_TEST_TIMEOUT_MS);

	before(async function () {
		// Never overwrite an existing user's files; definition cleanup removes only inserted fixture IDs.
		await _assertUserTaskFilesMissing();
		ownsUserFiles = true;
		originalJwtSecret = process.env.JWT_SECRET;
		process.env.JWT_SECRET = WORLD_TASK_TEST_JWT_SECRET;
		jwtConfigurationChanged = true;
		const claims = { AppUserUUID: WORLD_TASK_TEST_USER_UUID, exp: 4102444800 };
		authorization = `Bearer ${jwt.sign(claims, WORLD_TASK_TEST_JWT_SECRET)}`;
		expiredAuthorization = `Bearer ${jwt.sign({ ...claims, exp: 1 }, WORLD_TASK_TEST_JWT_SECRET)}`;
		wrongAuthorization = `Bearer ${jwt.sign(claims, WORLD_TASK_TEST_WRONG_SECRET)}`;

		const app = express();
		app.use(express.json());
		registerRoutes(app, worldTaskRoutes.filter(route => route.path.startsWith('/user/')), WorldTaskInfoManager, WORLD_TASK_MODEL_NAME);
		server = await _listenTestServer(app);
		baseUrl = `http://${WORLD_TASK_TEST_HTTP_HOST}:${server.address().port}`;

		const existingFixtures = await WorldTaskInfoManager.getWorldTaskList({ filter: { location: WORLD_TASK_TEST_LOCATION_VALUE }, limit: 1 });
		expect(existingFixtures.total).to.equal(0);
		await _insertTaskFixture('lifecycle');
		for (const taskType of Object.values(WORLD_TASK_TYPE)) {
			await _insertTaskFixture(taskType, { taskType: taskType });
		}
		for (const difficulty of Object.values(WORLD_TASK_DIFFICULTY)) {
			await _insertTaskFixture(difficulty, { difficulty: difficulty });
		}
		for (const repeatType of Object.values(WORLD_TASK_REPEAT_TYPE)) {
			await _insertTaskFixture(`repeat_${repeatType}`, { repeatType: repeatType, cooldownSeconds: 60 });
		}
		await _insertTaskFixture(WORLD_TASK_STATUS.DRAFT, { taskStatus: WORLD_TASK_STATUS.DRAFT });
		await _insertTaskFixture(WORLD_TASK_STATUS.INACTIVE, { taskStatus: WORLD_TASK_STATUS.INACTIVE });
		const deletedTask = await _insertTaskFixture('deleted');
		await WorldTaskInfoManager.deleteWorldTaskById({ worldTaskInfoId: deletedTask.worldTaskInfoId });
		deletedTask.isDeleted = WORLD_TASK_DELETE_STATUS.DELETED;
		await _insertTaskFixture('future', { availableFrom: WORLD_TASK_TEST_FUTURE_FROM, availableUntil: WORLD_TASK_TEST_FUTURE_UNTIL });
		await _insertTaskFixture('expired', { availableFrom: WORLD_TASK_TEST_PAST_FROM, availableUntil: WORLD_TASK_TEST_PAST_UNTIL });
		await _insertTaskFixture('maximum_level', { requiredLevel: WORLD_TASK_REQUIRED_LEVEL.MAXIMUM });
		await _insertTaskFixture('empty_rewards', { objectives: [], currencyRewards: [], experienceRewards: [], reputationRewards: [] });
	});

	after(async function () {
		try {
			if (server) {
				await _closeTestServer();
			}
		} finally {
			try {
				if (ownsUserFiles) {
					await _clearUserTaskFixtures();
				}
				for (const record of fixtureRecords) {
					await deleteLocalStorageRecord(WORLD_TASK_MODEL_NAME, WORLD_TASK_PRIMARY_KEY, record.worldTaskInfoId);
				}
			} finally {
				if (jwtConfigurationChanged) {
					if (originalJwtSecret === undefined) {
						delete process.env.JWT_SECRET;
					} else {
						process.env.JWT_SECRET = originalJwtSecret;
					}
				}
			}
		}
	});

	describe('01. Luồng tuần tự: tìm nhiệm vụ -> xem chi tiết -> nhận -> nhận trùng', function () {
		let acceptedSnapshot;

		before(async function () {
			await _clearUserTaskFixtures();
		});

		it('01.01 - tìm nhiệm vụ ACTIVE trước khi nhận', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId } });
			expect(body.data).to.deep.equal([fixtures.lifecycle]);
			expect(body.total).to.equal(1);
			expect(body.totalNextPage).to.equal(0);
			await _assertUserTaskFilesMissing();
		});

		it('01.02 - xem đầy đủ mục tiêu và phần thưởng trước khi nhận', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId });
			expect(body.data).to.deep.equal(fixtures.lifecycle);
			expect(body.total).to.equal(1);
			expect(body.totalNextPage).to.equal(0);
		});

		it('01.03 - nhận lần đầu: lưu ACCEPTED và tạo file COMPLETED rỗng', async function () {
			acceptedSnapshot = _createAcceptedTask();
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(acceptedSnapshot));
			expect(body.data).to.deep.equal([acceptedSnapshot]);
			expect(body.total).to.equal(1);
			expect(body.totalNextPage).to.equal(0);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([acceptedSnapshot]);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED)).to.deep.equal([]);
		});

		it('01.04 - nhận trùng: không thêm bản ghi, không thay acceptedAt/evidence', async function () {
			const duplicate = _createAcceptedTask();
			duplicate.progress.acceptedAt = WORLD_TASK_TEST_COMPLETED_TIME;
			duplicate.progress.evidence = [{ objectiveKey: WORLD_TASK_TARGET_TYPE.KILL, amount: 1 }];
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(duplicate));
			expect(body.data).to.deep.equal([acceptedSnapshot]);
			expect(body.total).to.equal(1);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([acceptedSnapshot]);
		});

		it('01.05 - gửi COMPLETED vào API nhận nhiệm vụ phải trả 400 và giữ nguyên ACCEPTED', async function () {
			const task = _createAcceptedTask();
			task.progress.status = WORLD_TASK_USER_STATUS.COMPLETED;
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task), 400);
			expect(body.error).to.include('task.progress.status');
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([acceptedSnapshot]);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED)).to.deep.equal([]);
		});

		// No progress/completion/reward-claim route exists. Keep these explicit gaps pending rather than faking the lifecycle via fixture writes.
		it.skip('01.06 - cập nhật tiến độ KILL/COLLECT/TALK sau khi nhận (chưa có API)');
		it.skip('01.07 - chưa đạt đủ targetAmount thì không được hoàn thành (chưa có API)');
		it.skip('01.08 - đủ tất cả mục tiêu: ACCEPTED -> COMPLETED và ghi completedAt (chưa có API)');
		it.skip('01.09 - hoàn thành: nhận GOLD/GEM, CHARACTER_XP/CRAFTING_XP và CITY_REPUTATION đúng một lần (chưa có API)');
		it.skip('01.10 - hoàn thành lặp lại không phát thưởng lần hai (chưa có API)');
		it.skip('01.11 - nhận lại DAILY/WEEKLY/UNLIMITED sau cooldown (chưa có logic reset nhiệm vụ)');
	});

	describe('02. getUserWorldTaskList: hiển thị, filter và constant', function () {
		it('02.01 - chỉ trả ACTIVE và loại DRAFT/INACTIVE/DELETED', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
				filter: { location: WORLD_TASK_TEST_LOCATION_VALUE },
				limit: WORLD_TASK_DEFAULT_PAGING.MAX_LIMIT,
			});
			expect(body.data).to.deep.equal(_sortFixtures(_activeFixtures(), WORLD_TASK_DEFAULT_ORDER.key, WORLD_TASK_DEFAULT_ORDER.value));
			expect(body.total).to.equal(_activeFixtures().length);
			expect(body.totalNextPage).to.equal(0);
			for (const record of body.data) {
				expect(record.taskStatus).to.equal(WORLD_TASK_STATUS.ACTIVE);
				expect(record.isDeleted).to.equal(WORLD_TASK_DELETE_STATUS.AVAILABLE);
			}
		});

		for (const taskType of Object.values(WORLD_TASK_TYPE)) {
			it(`02.TYPE.${taskType} - lọc đúng taskType ${taskType}`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
					filter: { location: WORLD_TASK_TEST_LOCATION_VALUE, taskType: taskType },
					limit: WORLD_TASK_DEFAULT_PAGING.MAX_LIMIT,
				});
				const expected = _activeFixtures().filter(record => record.taskType === taskType);
				expect(body.data).to.deep.equal(_sortFixtures(expected, WORLD_TASK_DEFAULT_ORDER.key, WORLD_TASK_DEFAULT_ORDER.value));
				expect(body.total).to.equal(expected.length);
			});
		}

		for (const difficulty of Object.values(WORLD_TASK_DIFFICULTY)) {
			it(`02.DIFFICULTY.${difficulty} - lọc đúng difficulty ${difficulty}`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
					filter: { location: WORLD_TASK_TEST_LOCATION_VALUE, difficulty: difficulty },
					limit: WORLD_TASK_DEFAULT_PAGING.MAX_LIMIT,
				});
				const expected = _activeFixtures().filter(record => record.difficulty === difficulty);
				expect(body.data).to.deep.equal(_sortFixtures(expected, WORLD_TASK_DEFAULT_ORDER.key, WORLD_TASK_DEFAULT_ORDER.value));
				expect(body.total).to.equal(expected.length);
			});
		}

		for (const repeatType of Object.values(WORLD_TASK_REPEAT_TYPE)) {
			it(`02.REPEAT.${repeatType} - lọc đúng repeatType ${repeatType}`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
					filter: { location: WORLD_TASK_TEST_LOCATION_VALUE, repeatType: repeatType },
					limit: WORLD_TASK_DEFAULT_PAGING.MAX_LIMIT,
				});
				const expected = _activeFixtures().filter(record => record.repeatType === repeatType);
				expect(body.data).to.deep.equal(_sortFixtures(expected, WORLD_TASK_DEFAULT_ORDER.key, WORLD_TASK_DEFAULT_ORDER.value));
				expect(body.total).to.equal(expected.length);
			});
		}

		it('02.02 - lọc chính xác theo taskName, không tìm substring', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { taskName: fixtures.lifecycle.taskName } });
			expect(body.data).to.deep.equal([fixtures.lifecycle]);
			expect(body.total).to.equal(1);
			const unmatched = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { taskName: WORLD_TASK_TEST_FIXTURE_PREFIX } });
			expect(unmatched.data).to.deep.equal([]);
			expect(unmatched.total).to.equal(0);
		});

		it('02.03 - lọc giverNpcCode kết hợp location', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
				filter: { giverNpcCode: WORLD_TASK_TEST_NPC_VALUE, location: WORLD_TASK_TEST_LOCATION_VALUE },
				limit: WORLD_TASK_DEFAULT_PAGING.MAX_LIMIT,
			});
			expect(body.total).to.equal(_activeFixtures().length);
			expect(body.data).to.deep.equal(_sortFixtures(_activeFixtures(), WORLD_TASK_DEFAULT_ORDER.key, WORLD_TASK_DEFAULT_ORDER.value));
		});

		for (const requiredLevel of [WORLD_TASK_REQUIRED_LEVEL.MINIMUM, WORLD_TASK_REQUIRED_LEVEL.MAXIMUM]) {
			it(`02.LEVEL.${requiredLevel} - hỗ trợ requiredLevel tại biên constant`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
					filter: { location: WORLD_TASK_TEST_LOCATION_VALUE, requiredLevel: requiredLevel },
					limit: WORLD_TASK_DEFAULT_PAGING.MAX_LIMIT,
				});
				const expected = _activeFixtures().filter(record => record.requiredLevel === requiredLevel);
				expect(body.data).to.deep.equal(_sortFixtures(expected, WORLD_TASK_DEFAULT_ORDER.key, WORLD_TASK_DEFAULT_ORDER.value));
				expect(body.total).to.equal(expected.length);
			});
		}

		it('02.04 - filter ACTIVE hợp lệ', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
				filter: { location: WORLD_TASK_TEST_LOCATION_VALUE, taskStatus: WORLD_TASK_STATUS.ACTIVE },
				limit: WORLD_TASK_DEFAULT_PAGING.MAX_LIMIT,
			});
			expect(body.total).to.equal(_activeFixtures().length);
		});

		for (const status of [WORLD_TASK_STATUS.DRAFT, WORLD_TASK_STATUS.INACTIVE]) {
			it(`02.STATUS.${status} - không cho user filter ${status}`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { taskStatus: status } }, 400);
				expect(body.error).to.include('filter.taskStatus');
			});

			it(`02.HIDDEN.${status} - tìm ID ${status} trả danh sách rỗng`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { worldTaskInfoId: fixtures[status].worldTaskInfoId } });
				expect(body.data).to.deep.equal([]);
				expect(body.total).to.equal(0);
				expect(body.totalNextPage).to.equal(0);
			});
		}

		it('02.05 - tìm ID DELETED trả danh sách rỗng', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { worldTaskInfoId: fixtures.deleted.worldTaskInfoId } });
			expect(body).to.deep.equal({ data: [], total: 0, totalNextPage: 0 });
		});

		it('02.06 - các filter kết hợp không khớp trả danh sách rỗng', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
				filter: { worldTaskInfoId: fixtures[WORLD_TASK_TYPE.SIDE].worldTaskInfoId, taskType: WORLD_TASK_TYPE.MAIN },
			});
			expect(body).to.deep.equal({ data: [], total: 0, totalNextPage: 0 });
		});

		it('02.07 - payload rỗng sử dụng paging/order mặc định', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {});
			expect(body.data.length).to.equal(Math.min(body.total, WORLD_TASK_DEFAULT_PAGING.LIMIT));
			expect(body.data).to.deep.equal(_sortFixtures(body.data, WORLD_TASK_DEFAULT_ORDER.key, WORLD_TASK_DEFAULT_ORDER.value));
			expect(body.totalNextPage).to.equal(Math.min(Math.max(body.total - WORLD_TASK_DEFAULT_PAGING.LIMIT, 0), WORLD_TASK_DEFAULT_PAGING.LIMIT));
		});

		it('02.08 - phân trang đầu trả total và totalNextPage đúng', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { location: WORLD_TASK_TEST_LOCATION_VALUE }, skip: 0, limit: 2 });
			expect(body.data).to.deep.equal(_sortFixtures(_activeFixtures(), WORLD_TASK_DEFAULT_ORDER.key, WORLD_TASK_DEFAULT_ORDER.value).slice(0, 2));
			expect(body.total).to.equal(_activeFixtures().length);
			expect(body.totalNextPage).to.equal(2);
		});

		it('02.09 - phân trang giữa không trùng trang đầu', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { location: WORLD_TASK_TEST_LOCATION_VALUE }, skip: 2, limit: 2 });
			expect(body.data).to.deep.equal(_sortFixtures(_activeFixtures(), WORLD_TASK_DEFAULT_ORDER.key, WORLD_TASK_DEFAULT_ORDER.value).slice(2, 4));
			expect(body.total).to.equal(_activeFixtures().length);
			expect(body.totalNextPage).to.equal(2);
		});

		it('02.10 - trang cuối chỉ có một bản ghi và totalNextPage bằng 0', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
				filter: { location: WORLD_TASK_TEST_LOCATION_VALUE },
				skip: _activeFixtures().length - 1,
				limit: 2,
			});
			expect(body.data).to.deep.equal(_sortFixtures(_activeFixtures(), WORLD_TASK_DEFAULT_ORDER.key, WORLD_TASK_DEFAULT_ORDER.value).slice(-1));
			expect(body.total).to.equal(_activeFixtures().length);
			expect(body.totalNextPage).to.equal(0);
		});

		it('02.11 - skip vượt total trả data rỗng nhưng giữ total', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
				filter: { location: WORLD_TASK_TEST_LOCATION_VALUE },
				skip: Number.MAX_SAFE_INTEGER,
				limit: 1,
			});
			expect(body.data).to.deep.equal([]);
			expect(body.total).to.equal(_activeFixtures().length);
			expect(body.totalNextPage).to.equal(0);
		});

		for (const key of WORLD_TASK_SORT_FIELDS) {
			for (const direction of [WORLD_TASK_SORT_ASCENDING, WORLD_TASK_TEST_SORT_DESCENDING]) {
				it(`02.SORT.${key}.${direction} - sắp xếp và tie-break ID đúng`, async function () {
					const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {
						filter: { location: WORLD_TASK_TEST_LOCATION_VALUE },
						limit: WORLD_TASK_DEFAULT_PAGING.MAX_LIMIT,
						order: { key: key, value: direction },
					});
					expect(body.data).to.deep.equal(_sortFixtures(_activeFixtures(), key, direction));
					expect(body.total).to.equal(_activeFixtures().length);
				});
			}
		}
	});

	describe('03. getUserWorldTaskDetailById: constant và trạng thái đặc thù', function () {
		for (const taskType of Object.values(WORLD_TASK_TYPE)) {
			it(`03.TYPE.${taskType} - giữ nguyên định nghĩa taskType ${taskType}`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: fixtures[taskType].worldTaskInfoId });
				expect(body.data).to.deep.equal(fixtures[taskType]);
				expect(body.total).to.equal(1);
				expect(body.totalNextPage).to.equal(0);
			});
		}

		for (const difficulty of Object.values(WORLD_TASK_DIFFICULTY)) {
			it(`03.DIFFICULTY.${difficulty} - giữ nguyên difficulty ${difficulty}`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: fixtures[difficulty].worldTaskInfoId });
				expect(body.data).to.deep.equal(fixtures[difficulty]);
			});
		}

		for (const repeatType of Object.values(WORLD_TASK_REPEAT_TYPE)) {
			it(`03.REPEAT.${repeatType} - giữ repeatType và cooldownSeconds`, async function () {
				const record = fixtures[`repeat_${repeatType}`];
				const body = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: record.worldTaskInfoId });
				expect(body.data).to.deep.equal(record);
				expect(body.data.cooldownSeconds).to.equal(60);
			});
		}

		for (const targetType of Object.values(WORLD_TASK_TARGET_TYPE)) {
			it(`03.TARGET.${targetType} - trả mục tiêu ${targetType} đúng targetAmount`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId });
				const objective = body.data.objectives.find(record => record.targetType === targetType);
				expect(objective).to.deep.equal(fixtures.lifecycle.objectives.find(record => record.targetType === targetType));
				expect(objective.targetAmount).to.equal(2);
			});
		}

		for (const currencyType of Object.values(WORLD_TASK_CURRENCY_TYPE)) {
			it(`03.CURRENCY.${currencyType} - trả thưởng tiền ${currencyType} đúng amount`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId });
				expect(body.data.currencyRewards.find(record => record.currencyType === currencyType)).to.deep.equal({ currencyType: currencyType, amount: 10 });
			});
		}

		for (const experienceType of Object.values(WORLD_TASK_EXPERIENCE_TYPE)) {
			it(`03.EXPERIENCE.${experienceType} - trả thưởng XP ${experienceType} đúng amount`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId });
				expect(body.data.experienceRewards.find(record => record.experienceType === experienceType)).to.deep.equal({
					experienceType: experienceType,
					amount: 20,
				});
			});
		}

		for (const reputationType of Object.values(WORLD_TASK_REPUTATION_TYPE)) {
			it(`03.REPUTATION.${reputationType} - trả thưởng danh tiếng ${reputationType} đúng amount`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId });
				expect(body.data.reputationRewards.find(record => record.reputationType === reputationType)).to.deep.equal({
					reputationType: reputationType,
					amount: 30,
				});
			});
		}

		for (const status of [WORLD_TASK_STATUS.DRAFT, WORLD_TASK_STATUS.INACTIVE]) {
			it(`03.STATUS.${status} - chi tiết ${status} trả WORLD_TASK_NOT_FOUND`, async function () {
				await _postWorldTask(
					WORLD_TASK_TEST_DETAIL_ROUTE,
					{ worldTaskInfoId: fixtures[status].worldTaskInfoId },
					404,
					authorization,
					WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND,
				);
			});
		}

		it('03.01 - chi tiết DELETED trả WORLD_TASK_NOT_FOUND', async function () {
			await _postWorldTask(
				WORLD_TASK_TEST_DETAIL_ROUTE,
				{ worldTaskInfoId: fixtures.deleted.worldTaskInfoId },
				404,
				authorization,
				WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND,
			);
		});

		it('03.02 - ID hợp lệ nhưng không tồn tại trả WORLD_TASK_NOT_FOUND', async function () {
			await _postWorldTask(
				WORLD_TASK_TEST_DETAIL_ROUTE,
				{ worldTaskInfoId: Number.MAX_SAFE_INTEGER },
				404,
				authorization,
				WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND,
			);
		});

		it('03.03 - nhiệm vụ không có mục tiêu/phần thưởng vẫn xem được', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: fixtures.empty_rewards.worldTaskInfoId });
			expect(body.data).to.deep.equal(fixtures.empty_rewards);
			expect(body.data.objectives).to.deep.equal([]);
			expect(body.data.currencyRewards).to.deep.equal([]);
			expect(body.data.experienceRewards).to.deep.equal([]);
			expect(body.data.reputationRewards).to.deep.equal([]);
		});

		// Current discovery logic filters taskStatus only; these cases document, not invent, time/level restrictions.
		for (const name of ['future', 'expired', 'maximum_level']) {
			it(`03.SPECIAL.${name} - ACTIVE vẫn được list/detail dù thời gian/cấp độ đặc thù`, async function () {
				const record = fixtures[name];
				const detail = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: record.worldTaskInfoId });
				expect(detail.data).to.deep.equal(record);
				const list = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { worldTaskInfoId: record.worldTaskInfoId } });
				expect(list).to.deep.equal({ data: [record], total: 1, totalNextPage: 0 });
			});
		}
	});

	describe('04. acceptUserWorldTask: lưu trữ, nhận trùng và cách ly user', function () {
		beforeEach(async function () {
			await _clearUserTaskFixtures();
		});

		for (const taskType of Object.values(WORLD_TASK_TYPE)) {
			it(`04.TYPE.${taskType} - nhận và lưu snapshot nhiệm vụ ${taskType}`, async function () {
				const task = _createAcceptedTask(fixtures[taskType]);
				const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
				expect(body).to.deep.equal({ data: [task], total: 1, totalNextPage: 0 });
				expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([task]);
			});
		}

		for (const difficulty of Object.values(WORLD_TASK_DIFFICULTY)) {
			it(`04.DIFFICULTY.${difficulty} - nhận nhiệm vụ ${difficulty} không mất difficulty`, async function () {
				const task = _createAcceptedTask(fixtures[difficulty]);
				const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
				expect(body).to.deep.equal({ data: [task], total: 1, totalNextPage: 0 });
				expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([task]);
			});
		}

		for (const repeatType of Object.values(WORLD_TASK_REPEAT_TYPE)) {
			it(`04.REPEAT.${repeatType} - nhận trùng ${repeatType} vẫn chỉ lưu một lần trong hiện trạng API`, async function () {
				const task = _createAcceptedTask(fixtures[`repeat_${repeatType}`]);
				const first = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
				expect(first).to.deep.equal({ data: [task], total: 1, totalNextPage: 0 });
				const duplicate = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
				expect(duplicate).to.deep.equal(first);
				expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([task]);
			});
		}

		it('04.01 - nhận nhiệm vụ thứ hai trả toàn bộ nhiệm vụ đã nhận', async function () {
			const firstTask = _createAcceptedTask();
			const secondTask = _createAcceptedTask(fixtures[WORLD_TASK_TYPE.SIDE]);
			const first = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(firstTask));
			expect(first.data).to.deep.equal([firstTask]);
			const second = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(secondTask));
			expect(second).to.deep.equal({ data: [firstTask, secondTask], total: 2, totalNextPage: 0 });
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([firstTask, secondTask]);
		});

		it('04.02 - cùng task.key nhưng khác user được lưu riêng, không lộ nhiệm vụ user khác', async function () {
			const firstTask = _createAcceptedTask();
			const extraTask = _createAcceptedTask(fixtures[WORLD_TASK_TYPE.SIDE]);
			expect((await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(firstTask))).data).to.deep.equal([firstTask]);
			expect((await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(extraTask))).total).to.equal(2);
			const other = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(firstTask, WORLD_TASK_TEST_OTHER_UUID));
			expect(other).to.deep.equal({ data: [firstTask], total: 1, totalNextPage: 0 });
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([firstTask, extraTask]);
			expect(await _readUserTasks(WORLD_TASK_TEST_OTHER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([firstTask]);
		});

		it('04.03 - cùng definition ID nhưng khác key được xem là nhiệm vụ khác', async function () {
			const firstTask = _createAcceptedTask();
			const secondTask = _createAcceptedTask(fixtures.lifecycle, `${fixtures.lifecycle.taskName}_second`);
			expect((await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(firstTask))).total).to.equal(1);
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(secondTask));
			expect(body).to.deep.equal({ data: [firstTask, secondTask], total: 2, totalNextPage: 0 });
		});

		it('04.04 - khác definition ID nhưng cùng key không ghi đè snapshot cũ', async function () {
			const firstTask = _createAcceptedTask();
			const duplicate = _createAcceptedTask(fixtures[WORLD_TASK_TYPE.SIDE], firstTask.key);
			expect((await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(firstTask))).data).to.deep.equal([firstTask]);
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(duplicate));
			expect(body).to.deep.equal({ data: [firstTask], total: 1, totalNextPage: 0 });
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([firstTask]);
		});

		it('04.05 - nhận nhiệm vụ giữ nguyên tất cả mục tiêu và phần thưởng, không coi là đã phát thưởng', async function () {
			const task = _createAcceptedTask();
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
			expect(body.data).to.deep.equal([task]);
			expect(body.data[0].progress).to.deep.equal(task.progress);
			expect(body.data[0].progress).to.not.have.property('completedAt');
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED)).to.deep.equal([]);
		});

		it('04.06 - evidence có sẵn được giữ nguyên, không tự chuyển COMPLETED dù đạt targetAmount', async function () {
			const task = _createAcceptedTask();
			task.progress.evidence = fixtures.lifecycle.objectives.map(function (objective) {
				return { objectiveKey: objective.objectiveKey, amount: objective.targetAmount };
			});
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
			expect(body.data).to.deep.equal([task]);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED)).to.deep.equal([]);
		});

		it('04.07 - key dài đúng 128 ký tự hợp lệ', async function () {
			const task = _createAcceptedTask(fixtures.lifecycle, WORLD_TASK_TEST_KEY_CHARACTER.repeat(128));
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
			expect(body.data).to.deep.equal([task]);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([task]);
		});

		it('04.08 - key dài đúng 1 ký tự hợp lệ', async function () {
			const task = _createAcceptedTask(fixtures.lifecycle, WORLD_TASK_TEST_KEY_CHARACTER);
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
			expect(body.data).to.deep.equal([task]);
		});

		it('04.09 - evidence có đúng 100 phần tử hợp lệ', async function () {
			const task = _createAcceptedTask();
			task.progress.evidence = Array.from({ length: 100 }, function (_, index) {
				return { objectiveKey: WORLD_TASK_TARGET_TYPE.KILL, amount: index };
			});
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
			expect(body.data).to.deep.equal([task]);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([task]);
		});

		it('04.10 - trường mở rộng của task được giữ nguyên trong snapshot', async function () {
			const task = _createAcceptedTask();
			task.clientMetadata = { source: WORLD_TASK_TEST_FIXTURE_PREFIX, version: 1 };
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
			expect(body.data).to.deep.equal([task]);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([task]);
		});

		it('04.11 - nhiều request đồng thời cùng key chỉ lưu một bản ghi', async function () {
			const task = _createAcceptedTask();
			const results = await Promise.all([
				_postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task)),
				_postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task)),
				_postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task)),
			]);
			for (const body of results) {
				expect(body).to.deep.equal({ data: [task], total: 1, totalNextPage: 0 });
			}
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([task]);
		});

		it('04.12 - nhiều request đồng thời khác key không mất bản ghi', async function () {
			const tasks = [_createAcceptedTask(fixtures[WORLD_TASK_TYPE.MAIN]), _createAcceptedTask(fixtures[WORLD_TASK_TYPE.SIDE])];
			const results = await Promise.all([
				_postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(tasks[0])),
				_postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(tasks[1])),
			]);
			expect(results.map(body => body.total).sort()).to.deep.equal([1, 2]);
			for (const body of results) {
				expect(body.total).to.equal(body.data.length);
				expect(body.totalNextPage).to.equal(0);
				expect(body.data.every(task => tasks.some(expected => expected.key === task.key))).to.equal(true);
			}
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.have.deep.members(tasks).and.lengthOf(2);
		});

		// Acceptance currently trusts the supplied snapshot and AppUserUUID; it does not consult the task definition or JWT.
		for (const name of [WORLD_TASK_STATUS.DRAFT, WORLD_TASK_STATUS.INACTIVE, 'deleted', 'future', 'expired', 'maximum_level']) {
			it(`04.CURRENT.${name} - API nhận hiện tại vẫn nhận snapshot ${name} không kiểm tra điều kiện definition`, async function () {
				const task = _createAcceptedTask(fixtures[name]);
				const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task), 200, null);
				expect(body).to.deep.equal({ data: [task], total: 1, totalNextPage: 0 });
				expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([task]);
			});
		}

		it('04.13 - snapshot không có worldTaskInfoId vẫn được nhận theo schema hiện tại', async function () {
			const task = _createAcceptedTask();
			delete task.worldTaskInfoId;
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task), 200, null);
			expect(body).to.deep.equal({ data: [task], total: 1, totalNextPage: 0 });
		});

		it('04.14 - acceptance hiện chưa xác thực JWT và chưa đối chiếu UUID trong token', async function () {
			const task = _createAcceptedTask();
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task, WORLD_TASK_TEST_OTHER_UUID));
			expect(body).to.deep.equal({ data: [task], total: 1, totalNextPage: 0 });
			expect(await _readUserTasks(WORLD_TASK_TEST_OTHER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([task]);
		});
	});

	describe('05. COMPLETED có sẵn: fixture, không phải API hoàn thành nhiệm vụ', function () {
		let completedTask;

		beforeEach(async function () {
			await _clearUserTaskFixtures();
			completedTask = _createAcceptedTask();
			completedTask.progress.status = WORLD_TASK_USER_STATUS.COMPLETED;
			completedTask.progress.completedAt = WORLD_TASK_TEST_COMPLETED_TIME;
			completedTask.progress.evidence = [{ objectiveKey: WORLD_TASK_TARGET_TYPE.KILL, amount: 2 }];
			await fs.mkdir(WORLD_TASK_TEST_USER_STORAGE_ROOT, { recursive: true });
			await fs.writeFile(
				_userTaskFilePath(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED),
				JSON.stringify([completedTask]),
				WORLD_TASK_USER_FILE_ENCODING,
			);
		});

		it('05.01 - nhận lại key đã COMPLETED trả bản ghi COMPLETED, không tạo ACCEPTED mới', async function () {
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload());
			expect(body).to.deep.equal({ data: [completedTask], total: 1, totalNextPage: 0 });
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([]);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED)).to.deep.equal([completedTask]);
		});

		it('05.02 - nhận key mới trả cả ACCEPTED và COMPLETED, total là tổng hai trạng thái', async function () {
			const newTask = _createAcceptedTask(fixtures[WORLD_TASK_TYPE.SIDE]);
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(newTask));
			expect(body).to.deep.equal({ data: [completedTask, newTask], total: 2, totalNextPage: 0 });
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([newTask]);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED)).to.deep.equal([completedTask]);
			const duplicate = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(newTask));
			expect(duplicate).to.deep.equal({ data: [newTask, completedTask], total: 2, totalNextPage: 0 });
		});

		it('05.03 - completedAt/evidence không bị đổi khi gửi lại snapshot cũ', async function () {
			const task = _createAcceptedTask();
			task.progress.acceptedAt = WORLD_TASK_TEST_COMPLETED_TIME;
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
			expect(body.data).to.deep.equal([completedTask]);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED)).to.deep.equal([completedTask]);
		});

		it('05.04 - COMPLETED của user A không ngăn user B nhận cùng key', async function () {
			const task = _createAcceptedTask();
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task, WORLD_TASK_TEST_OTHER_UUID));
			expect(body).to.deep.equal({ data: [task], total: 1, totalNextPage: 0 });
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED)).to.deep.equal([completedTask]);
			expect(await _readUserTasks(WORLD_TASK_TEST_OTHER_UUID, WORLD_TASK_USER_STATUS.COMPLETED)).to.deep.equal([]);
		});

		for (const repeatType of Object.values(WORLD_TASK_REPEAT_TYPE)) {
			it(`05.COMPLETED.${repeatType} - key COMPLETED không được nhận lại dù repeatType ${repeatType}`, async function () {
				const task = _createAcceptedTask(fixtures[`repeat_${repeatType}`]);
				completedTask = {
					...task,
					progress: { ...task.progress, status: WORLD_TASK_USER_STATUS.COMPLETED, completedAt: WORLD_TASK_TEST_COMPLETED_TIME },
				};
				await fs.writeFile(
					_userTaskFilePath(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED),
					JSON.stringify([completedTask]),
					WORLD_TASK_USER_FILE_ENCODING,
				);
				const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
				expect(body).to.deep.equal({ data: [completedTask], total: 1, totalNextPage: 0 });
				expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([]);
				expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.COMPLETED)).to.deep.equal([completedTask]);
			});
		}
	});

	describe('06. Validation list/detail: mỗi input không hợp lệ là một case riêng', function () {
		const listValidationCases = [
			{ name: 'filter không phải object', payload: { filter: [] }, field: 'filter' },
			{ name: 'ID bằng 0', payload: { filter: { worldTaskInfoId: 0 } }, field: 'filter.worldTaskInfoId' },
			{ name: 'ID âm', payload: { filter: { worldTaskInfoId: -1 } }, field: 'filter.worldTaskInfoId' },
			{ name: 'ID thập phân', payload: { filter: { worldTaskInfoId: 1.5 } }, field: 'filter.worldTaskInfoId' },
			{ name: 'ID dạng chuỗi', payload: { filter: { worldTaskInfoId: '1' } }, field: 'filter.worldTaskInfoId' },
			{ name: 'taskName rỗng', payload: { filter: { taskName: '' } }, field: 'filter.taskName' },
			{ name: 'taskType ngoài constant', payload: { filter: { taskType: WORLD_TASK_TEST_INVALID_ENUM } }, field: 'filter.taskType' },
			{ name: 'difficulty ngoài constant', payload: { filter: { difficulty: WORLD_TASK_TEST_INVALID_ENUM } }, field: 'filter.difficulty' },
			{ name: 'repeatType ngoài constant', payload: { filter: { repeatType: WORLD_TASK_TEST_INVALID_ENUM } }, field: 'filter.repeatType' },
			{ name: 'taskStatus ngoài constant', payload: { filter: { taskStatus: WORLD_TASK_TEST_INVALID_ENUM } }, field: 'filter.taskStatus' },
			{ name: 'level dưới MINIMUM', payload: { filter: { requiredLevel: WORLD_TASK_REQUIRED_LEVEL.MINIMUM - 1 } }, field: 'filter.requiredLevel' },
			{ name: 'level vượt MAXIMUM', payload: { filter: { requiredLevel: WORLD_TASK_REQUIRED_LEVEL.MAXIMUM + 1 } }, field: 'filter.requiredLevel' },
			{ name: 'level thập phân', payload: { filter: { requiredLevel: 1.5 } }, field: 'filter.requiredLevel' },
			{ name: 'level dạng chuỗi', payload: { filter: { requiredLevel: '1' } }, field: 'filter.requiredLevel' },
			{ name: 'skip âm', payload: { skip: -1 }, field: 'skip' },
			{ name: 'skip thập phân', payload: { skip: 0.5 }, field: 'skip' },
			{ name: 'skip dạng chuỗi', payload: { skip: '0' }, field: 'skip' },
			{ name: 'skip vượt safe integer', payload: { skip: Number.MAX_SAFE_INTEGER + 1 }, field: 'skip' },
			{ name: 'limit bằng 0', payload: { limit: 0 }, field: 'limit' },
			{ name: 'limit âm', payload: { limit: -1 }, field: 'limit' },
			{ name: 'limit thập phân', payload: { limit: 1.5 }, field: 'limit' },
			{ name: 'limit dạng chuỗi', payload: { limit: '1' }, field: 'limit' },
			{ name: 'limit vượt MAX_LIMIT', payload: { limit: WORLD_TASK_DEFAULT_PAGING.MAX_LIMIT + 1 }, field: 'limit' },
			{ name: 'order thiếu key', payload: { order: { value: WORLD_TASK_SORT_ASCENDING } }, field: 'order.key' },
			{ name: 'order thiếu value', payload: { order: { key: WORLD_TASK_PRIMARY_KEY } }, field: 'order.value' },
			{ name: 'sort field ngoài constant', payload: { order: { key: WORLD_TASK_TEST_INVALID_ENUM, value: WORLD_TASK_SORT_ASCENDING } }, field: 'order.key' },
			{ name: 'sort direction ngoài asc/desc', payload: { order: { key: WORLD_TASK_PRIMARY_KEY, value: WORLD_TASK_TEST_INVALID_ENUM } }, field: 'order.value' },
			{ name: 'filter chứa field không cho phép', payload: { filter: { isDeleted: WORLD_TASK_DELETE_STATUS.DELETED } }, field: 'filter.isDeleted' },
			{ name: 'payload chứa field không cho phép', payload: { AppUserUUID: WORLD_TASK_TEST_USER_UUID }, field: 'AppUserUUID' },
		];

		for (const testCase of listValidationCases) {
			it(`06.LIST - ${testCase.name} trả 400`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, testCase.payload, 400);
				expect(body.error).to.include(testCase.field);
			});
		}

		const detailValidationCases = [
			{ name: 'thiếu ID', payload: {} },
			{ name: 'ID null', payload: { worldTaskInfoId: null } },
			{ name: 'ID bằng 0', payload: { worldTaskInfoId: 0 } },
			{ name: 'ID âm', payload: { worldTaskInfoId: -1 } },
			{ name: 'ID thập phân', payload: { worldTaskInfoId: 1.5 } },
			{ name: 'ID dạng chuỗi', payload: { worldTaskInfoId: '1' } },
			{ name: 'ID vượt safe integer', payload: { worldTaskInfoId: Number.MAX_SAFE_INTEGER + 1 } },
			{ name: 'ID là object', payload: { worldTaskInfoId: {} } },
		];

		for (const testCase of detailValidationCases) {
			it(`06.DETAIL - ${testCase.name} trả 400`, async function () {
				const body = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, testCase.payload, 400);
				expect(body.error).to.include(WORLD_TASK_PRIMARY_KEY);
			});
		}

		it('06.DETAIL - field thừa trong payload trả 400', async function () {
			const body = await _postWorldTask(
				WORLD_TASK_TEST_DETAIL_ROUTE,
				{ worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId, AppUserUUID: WORLD_TASK_TEST_USER_UUID },
				400,
			);
			expect(body.error).to.include('AppUserUUID');
		});
	});

	describe('07. Validation accept: mỗi trường hợp riêng và không tạo file khi bị từ chối', function () {
		beforeEach(async function () {
			await _clearUserTaskFixtures();
		});

		afterEach(async function () {
			await _assertUserTaskFilesMissing();
		});

		const acceptValidationCases = [
			{ name: 'thiếu AppUserUUID', field: 'AppUserUUID', remove: true },
			{ name: 'UUID rỗng', field: 'AppUserUUID', value: '' },
			{ name: 'UUID sai định dạng', field: 'AppUserUUID', value: WORLD_TASK_TEST_INVALID_ENUM },
			{ name: 'UUID chứa path traversal', field: 'AppUserUUID', value: '../WorldTaskInfo' },
			{ name: 'UUID null', field: 'AppUserUUID', value: null },
			{ name: 'thiếu task', field: 'task', remove: true },
			{ name: 'task null', field: 'task', value: null },
			{ name: 'task là array', field: 'task', value: [] },
			{ name: 'thiếu type', field: 'type', remove: true },
			{ name: 'type ngoài WORLD_TASK', field: 'type', value: WORLD_TASK_TEST_INVALID_ENUM },
			{ name: 'thiếu key', field: 'key', remove: true },
			{ name: 'key rỗng', field: 'key', value: '' },
			{ name: 'key chỉ whitespace', field: 'key', value: '   ' },
			{ name: 'key vượt 128 ký tự', field: 'key', value: WORLD_TASK_TEST_KEY_CHARACTER.repeat(129) },
			{ name: 'key không phải string', field: 'key', value: 1 },
			{ name: 'thiếu progress', field: 'progress', remove: true },
			{ name: 'progress null', field: 'progress', value: null },
			{ name: 'thiếu status', field: 'status', remove: true },
			{ name: 'status COMPLETED', field: 'status', value: WORLD_TASK_USER_STATUS.COMPLETED },
			{ name: 'status ngoài constant', field: 'status', value: WORLD_TASK_TEST_INVALID_ENUM },
			{ name: 'thiếu acceptedAt', field: 'acceptedAt', remove: true },
			{ name: 'acceptedAt không ISO', field: 'acceptedAt', value: WORLD_TASK_TEST_INVALID_DATE },
			{ name: 'acceptedAt null', field: 'acceptedAt', value: null },
			{ name: 'thiếu evidence', field: 'evidence', remove: true },
			{ name: 'evidence không phải array', field: 'evidence', value: {} },
			{ name: 'evidence null', field: 'evidence', value: null },
			{ name: 'evidence vượt 100 phần tử', field: 'evidence', value: Array.from({ length: 101 }, () => ({})) },
		];

		for (const testCase of acceptValidationCases) {
			it(`07.ACCEPT - ${testCase.name} trả 400`, async function () {
				const payload = _createAcceptPayload();
				if (testCase.field === 'AppUserUUID' || testCase.field === 'task') {
					if (testCase.remove) {
						delete payload[testCase.field];
					} else {
						payload[testCase.field] = testCase.value;
					}
				} else if (testCase.field === 'type' || testCase.field === 'key' || testCase.field === 'progress') {
					if (testCase.remove) {
						delete payload.task[testCase.field];
					} else {
						payload.task[testCase.field] = testCase.value;
					}
				} else if (testCase.remove) {
					delete payload.task.progress[testCase.field];
				} else {
					payload.task.progress[testCase.field] = testCase.value;
				}
				const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, payload, 400, null);
				expect(body.error).to.include(testCase.field);
			});
		}

		it('07.ACCEPT - field thừa ở payload bị từ chối', async function () {
			const payload = _createAcceptPayload();
			payload.unexpectedField = WORLD_TASK_TEST_FIXTURE_PREFIX;
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, payload, 400, null);
			expect(body.error).to.include('unexpectedField');
		});

		it('07.ACCEPT - completedAt trong progress bị từ chối bởi schema API nhận', async function () {
			const payload = _createAcceptPayload();
			payload.task.progress.completedAt = WORLD_TASK_TEST_COMPLETED_TIME;
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, payload, 400, null);
			expect(body.error).to.include('task.progress.completedAt');
		});
	});

	describe('08. Authentication list/detail: validation header trước verifyToken', function () {
		for (const route of [WORLD_TASK_TEST_LIST_ROUTE, WORLD_TASK_TEST_DETAIL_ROUTE]) {
			it(`08.AUTH.${route} - thiếu Bearer header trả 400`, async function () {
				const payload = route === WORLD_TASK_TEST_LIST_ROUTE ? {} : { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId };
				await _postWorldTask(route, payload, 400, null, WORLD_TASK_TEST_MISSING_AUTH_ERROR);
			});

			it(`08.AUTH.${route} - sai Bearer scheme trả 400`, async function () {
				const payload = route === WORLD_TASK_TEST_LIST_ROUTE ? {} : { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId };
				const body = await _postWorldTask(route, payload, 400, WORLD_TASK_TEST_BASIC_AUTH);
				expect(body.error).to.include('authorization');
			});

			it(`08.AUTH.${route} - token không hợp lệ trả 401`, async function () {
				const payload = route === WORLD_TASK_TEST_LIST_ROUTE ? {} : { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId };
				await _postWorldTask(route, payload, 401, WORLD_TASK_TEST_INVALID_BEARER, WORLD_TASK_TEST_INVALID_AUTH_ERROR);
			});

			it(`08.AUTH.${route} - token hết hạn trả 401`, async function () {
				const payload = route === WORLD_TASK_TEST_LIST_ROUTE ? {} : { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId };
				await _postWorldTask(route, payload, 401, expiredAuthorization, WORLD_TASK_TEST_INVALID_AUTH_ERROR);
			});

			it(`08.AUTH.${route} - chữ ký token sai trả 401`, async function () {
				const payload = route === WORLD_TASK_TEST_LIST_ROUTE ? {} : { worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId };
				await _postWorldTask(route, payload, 401, wrongAuthorization, WORLD_TASK_TEST_INVALID_AUTH_ERROR);
			});
		}
	});

	describe('09. Lỗi lưu trữ: không trả success hoặc làm mất nhiệm vụ', function () {
		beforeEach(async function () {
			await _clearUserTaskFixtures();
		});

		for (const status of Object.values(WORLD_TASK_USER_STATUS)) {
			it(`09.STORAGE.${status} - file JSON hỏng trả WORLD_TASK_STORAGE_FAILED và không bị ghi đè`, async function () {
				await fs.mkdir(WORLD_TASK_TEST_USER_STORAGE_ROOT, { recursive: true });
				const filePath = _userTaskFilePath(WORLD_TASK_TEST_USER_UUID, status);
				await fs.writeFile(filePath, WORLD_TASK_TEST_INVALID_JSON, WORLD_TASK_USER_FILE_ENCODING);
				await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(), 500, null, WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
				expect(await fs.readFile(filePath, WORLD_TASK_USER_FILE_ENCODING)).to.equal(WORLD_TASK_TEST_INVALID_JSON);
				const otherStatus = status === WORLD_TASK_USER_STATUS.ACCEPTED ? WORLD_TASK_USER_STATUS.COMPLETED : WORLD_TASK_USER_STATUS.ACCEPTED;
				expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, otherStatus)).to.deep.equal([]);
			});

			it(`09.STORAGE.${status} - file chứa task sai status enum trả WORLD_TASK_STORAGE_FAILED`, async function () {
				await fs.mkdir(WORLD_TASK_TEST_USER_STORAGE_ROOT, { recursive: true });
				const task = _createAcceptedTask();
				task.progress.status = WORLD_TASK_TEST_INVALID_ENUM;
				const content = JSON.stringify([task]);
				const filePath = _userTaskFilePath(WORLD_TASK_TEST_USER_UUID, status);
				await fs.writeFile(filePath, content, WORLD_TASK_USER_FILE_ENCODING);
				await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(), 500, null, WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
				expect(await fs.readFile(filePath, WORLD_TASK_USER_FILE_ENCODING)).to.equal(content);
			});

			it(`09.STORAGE.${status} - file có hai task trùng key trả WORLD_TASK_STORAGE_FAILED`, async function () {
				await fs.mkdir(WORLD_TASK_TEST_USER_STORAGE_ROOT, { recursive: true });
				const task = _createAcceptedTask();
				task.progress.status = status;
				const content = JSON.stringify([task, task]);
				const filePath = _userTaskFilePath(WORLD_TASK_TEST_USER_UUID, status);
				await fs.writeFile(filePath, content, WORLD_TASK_USER_FILE_ENCODING);
				await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(), 500, null, WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
				expect(await fs.readFile(filePath, WORLD_TASK_USER_FILE_ENCODING)).to.equal(content);
			});
		}

		it('09.01 - file không phải array trả WORLD_TASK_STORAGE_FAILED', async function () {
			await fs.mkdir(WORLD_TASK_TEST_USER_STORAGE_ROOT, { recursive: true });
			const filePath = _userTaskFilePath(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED);
			const content = JSON.stringify({});
			await fs.writeFile(filePath, content, WORLD_TASK_USER_FILE_ENCODING);
			await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(), 500, null, WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
			expect(await fs.readFile(filePath, WORLD_TASK_USER_FILE_ENCODING)).to.equal(content);
		});

		it('09.02 - request sau khi sửa file hỏng vẫn thành công, queue không bị kẹt', async function () {
			await fs.mkdir(WORLD_TASK_TEST_USER_STORAGE_ROOT, { recursive: true });
			const filePath = _userTaskFilePath(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED);
			await fs.writeFile(filePath, WORLD_TASK_TEST_INVALID_JSON, WORLD_TASK_USER_FILE_ENCODING);
			await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(), 500, null, WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
			await fs.writeFile(filePath, JSON.stringify([]), WORLD_TASK_USER_FILE_ENCODING);
			const task = _createAcceptedTask();
			const body = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(task));
			expect(body).to.deep.equal({ data: [task], total: 1, totalNextPage: 0 });
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([task]);
		});

		it('09.03 - lỗi đọc danh sách definition trả WORLD_TASK_STORAGE_FAILED', async function () {
			const originalFind = WorldTaskInfoLocalStorage.find;
			WorldTaskInfoLocalStorage.find = async function () {
				throw WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED;
			};
			try {
				await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, {}, 500, authorization, WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED);
			} finally {
				WorldTaskInfoLocalStorage.find = originalFind;
			}
		});

		it('09.04 - lỗi đọc chi tiết definition trả WORLD_TASK_STORAGE_FAILED', async function () {
			const originalFindById = WorldTaskInfoLocalStorage.findById;
			WorldTaskInfoLocalStorage.findById = async function () {
				throw WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED;
			};
			try {
				await _postWorldTask(
					WORLD_TASK_TEST_DETAIL_ROUTE,
					{ worldTaskInfoId: fixtures.lifecycle.worldTaskInfoId },
					500,
					authorization,
					WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED,
				);
			} finally {
				WorldTaskInfoLocalStorage.findById = originalFindById;
			}
		});
	});

	describe('10. Chuyển trạng thái definition sau khi user nhận nhiệm vụ', function () {
		let definition;
		let acceptedTask;

		before(async function () {
			await _clearUserTaskFixtures();
			definition = await _insertTaskFixture('state_transition', { taskStatus: WORLD_TASK_STATUS.DRAFT });
		});

		it('10.01 - DRAFT chưa hiển thị cho user', async function () {
			const list = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { worldTaskInfoId: definition.worldTaskInfoId } });
			expect(list).to.deep.equal({ data: [], total: 0, totalNextPage: 0 });
			await _postWorldTask(
				WORLD_TASK_TEST_DETAIL_ROUTE,
				{ worldTaskInfoId: definition.worldTaskInfoId },
				404,
				authorization,
				WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND,
			);
		});

		it('10.02 - DRAFT -> ACTIVE thì user xem và nhận được', async function () {
			const updated = await WorldTaskInfoManager.updateWorldTaskById({ worldTaskInfoId: definition.worldTaskInfoId, taskStatus: WORLD_TASK_STATUS.ACTIVE });
			definition = updated.data;
			const list = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { worldTaskInfoId: definition.worldTaskInfoId } });
			expect(list.data).to.deep.equal([definition]);
			const detail = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: definition.worldTaskInfoId });
			expect(detail.data).to.deep.equal(definition);
			acceptedTask = _createAcceptedTask(definition);
			const accepted = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(acceptedTask));
			expect(accepted).to.deep.equal({ data: [acceptedTask], total: 1, totalNextPage: 0 });
		});

		it('10.03 - ACTIVE -> INACTIVE ẩn definition nhưng không xóa nhiệm vụ đã nhận', async function () {
			await WorldTaskInfoManager.updateWorldTaskById({ worldTaskInfoId: definition.worldTaskInfoId, taskStatus: WORLD_TASK_STATUS.INACTIVE });
			const list = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { worldTaskInfoId: definition.worldTaskInfoId } });
			expect(list).to.deep.equal({ data: [], total: 0, totalNextPage: 0 });
			await _postWorldTask(
				WORLD_TASK_TEST_DETAIL_ROUTE,
				{ worldTaskInfoId: definition.worldTaskInfoId },
				404,
				authorization,
				WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND,
			);
			const accepted = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(acceptedTask));
			expect(accepted.data).to.deep.equal([acceptedTask]);
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([acceptedTask]);
		});

		it('10.04 - INACTIVE -> ACTIVE không reset progress hoặc nhân đôi nhiệm vụ đã nhận', async function () {
			const updated = await WorldTaskInfoManager.updateWorldTaskById({ worldTaskInfoId: definition.worldTaskInfoId, taskStatus: WORLD_TASK_STATUS.ACTIVE });
			const detail = await _postWorldTask(WORLD_TASK_TEST_DETAIL_ROUTE, { worldTaskInfoId: definition.worldTaskInfoId });
			expect(detail.data).to.deep.equal(updated.data);
			const accepted = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(_createAcceptedTask(updated.data)));
			expect(accepted).to.deep.equal({ data: [acceptedTask], total: 1, totalNextPage: 0 });
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([acceptedTask]);
		});

		it('10.05 - soft-delete definition không làm mất snapshot nhiệm vụ đã nhận', async function () {
			await WorldTaskInfoManager.deleteWorldTaskById({ worldTaskInfoId: definition.worldTaskInfoId });
			const list = await _postWorldTask(WORLD_TASK_TEST_LIST_ROUTE, { filter: { worldTaskInfoId: definition.worldTaskInfoId } });
			expect(list).to.deep.equal({ data: [], total: 0, totalNextPage: 0 });
			await _postWorldTask(
				WORLD_TASK_TEST_DETAIL_ROUTE,
				{ worldTaskInfoId: definition.worldTaskInfoId },
				404,
				authorization,
				WORLD_TASK_ERROR.WORLD_TASK_NOT_FOUND,
			);
			const accepted = await _postWorldTask(WORLD_TASK_TEST_ACCEPT_ROUTE, _createAcceptPayload(acceptedTask));
			expect(accepted).to.deep.equal({ data: [acceptedTask], total: 1, totalNextPage: 0 });
			expect(await _readUserTasks(WORLD_TASK_TEST_USER_UUID, WORLD_TASK_USER_STATUS.ACCEPTED)).to.deep.equal([acceptedTask]);
		});
	});
});
