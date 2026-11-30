'use strict';

{
	const GAME_META_DATA_STORAGE_KEY = 'ZWORLD_ADVENTURE_META_DATA';
	const GAME_META_DATA_API_PATH = '/ZWorldMeta/user/getMetaData';
	const GAME_META_DATA_CLASS_IDS = ['newbie', 'warrior', 'mage', 'archer', 'assassin', 'priest'];
	const GAME_META_DATA_REQUIRED_FIELDS = [
		'worldMetaDefinitions',
		'characterClassDefinitions',
		'characterSkillsDefinitions',
		'inventoryItemDefinitions',
		'taskDataByClass',
	];
	const GAME_META_DATA_REQUEST_FAILED_MESSAGE = 'Không thể tải dữ liệu trò chơi từ máy chủ.';
	const GAME_META_DATA_INVALID_RESPONSE_MESSAGE = 'Dữ liệu metadata trò chơi từ máy chủ không hợp lệ.';

	function isValidGameMetaData(gameMetaData) {
		if (!gameMetaData || typeof gameMetaData !== 'object' || Array.isArray(gameMetaData)) {
			return false;
		}

		const hasRequiredFields = GAME_META_DATA_REQUIRED_FIELDS.every(function (field) {
			return gameMetaData[field] && typeof gameMetaData[field] === 'object';
		});
		if (!hasRequiredFields) {
			return false;
		}

		if (
			Array.isArray(gameMetaData.worldMetaDefinitions) ||
			Array.isArray(gameMetaData.characterClassDefinitions) ||
			Array.isArray(gameMetaData.characterSkillsDefinitions) ||
			Array.isArray(gameMetaData.taskDataByClass) ||
			!Array.isArray(gameMetaData.inventoryItemDefinitions)
		) {
			return false;
		}

		return GAME_META_DATA_CLASS_IDS.every(function (classId) {
			const classTaskData = gameMetaData.taskDataByClass[classId];
			return gameMetaData.characterClassDefinitions[classId] && classTaskData && Array.isArray(classTaskData.tasks);
		});
	}

	function readCachedGameMetaData() {
		const cachedGameMetaData = globalThis.localStorage.getItem(GAME_META_DATA_STORAGE_KEY);
		if (!cachedGameMetaData) {
			return null;
		}

		let parsedGameMetaData;
		try {
			parsedGameMetaData = JSON.parse(cachedGameMetaData);
		} catch (error) {
			globalThis.localStorage.removeItem(GAME_META_DATA_STORAGE_KEY);
			return null;
		}

		if (!isValidGameMetaData(parsedGameMetaData)) {
			globalThis.localStorage.removeItem(GAME_META_DATA_STORAGE_KEY);
			return null;
		}

		return parsedGameMetaData;
	}

	async function getMetaData() {
		try {
			const response = await globalThis.ZWorldAdventure.SystemCommonFunc.callSystemApi(GAME_META_DATA_API_PATH, {});
			if (!response || !isValidGameMetaData(response.data)) {
				throw new Error(GAME_META_DATA_INVALID_RESPONSE_MESSAGE);
			}

			globalThis.localStorage.setItem(GAME_META_DATA_STORAGE_KEY, JSON.stringify(response.data));
			return response.data;
		} catch (error) {
			const cachedGameMetaData = readCachedGameMetaData();
			if (cachedGameMetaData) {
				console.warn(GAME_META_DATA_REQUEST_FAILED_MESSAGE, error);
				return cachedGameMetaData;
			}

			throw error;
		}
	}

	globalThis.ZWorldAdventure = globalThis.ZWorldAdventure || {};
	globalThis.ZWorldAdventure.GameFunctions = {
		getMetaData: getMetaData,
	};
}