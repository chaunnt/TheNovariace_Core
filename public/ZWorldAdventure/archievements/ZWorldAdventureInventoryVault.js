'use strict';

{
	const INVENTORY_VAULT_SAVE_KEY = 'CHIBI_RPG_SAVE';
	const INVENTORY_VAULT_UPDATED_EVENT = 'zworld-adventure-inventory-updated';
	const INVENTORY_VAULT_STRING_TYPE = 'string';
	const INVENTORY_VAULT_OBJECT_TYPE = 'object';
	const INVENTORY_VAULT_FUNCTION_TYPE = 'function';
	const INVENTORY_VAULT_DATA_FIELD = 'data';
	const INVENTORY_VAULT_IDENTITY_FIELDS = ['instanceId', 'key', 'type', 'itemCode'];
	const INVENTORY_VAULT_INVALID_SAVE_MESSAGE = 'Invalid inventory save data.';
	const INVENTORY_VAULT_INVALID_UPDATE_MESSAGE = 'Inventory updates and data must be JSON objects.';
	const INVENTORY_VAULT_INVALID_ID_MESSAGE = 'Inventory item ID must be a non-empty string.';
	const INVENTORY_VAULT_IDENTITY_UPDATE_MESSAGE = 'Inventory item identity cannot be changed.';
	function getWorldTaskDefinitionType() {
		return typeof module !== 'undefined' && module.exports
			? require('../../../API/ZWorldMeta/data/ZWorldAdventureWorldMetaDefinitions').WORLD_TASK_DEFINITION_TYPE
			: globalThis.ZWorldAdventure.WorldMetaDefinitions.WORLD_TASK_DEFINITION_TYPE;
	}

	function isInventoryObject(value) {
		return value !== null && typeof value === INVENTORY_VAULT_OBJECT_TYPE && !Array.isArray(value);
	}

	function readInventorySave() {
		const savedGame = globalThis.localStorage.getItem(INVENTORY_VAULT_SAVE_KEY);
		if (savedGame === null) {
			return {};
		}

		const parsedGame = JSON.parse(savedGame);
		if (!isInventoryObject(parsedGame)) {
			throw new Error(INVENTORY_VAULT_INVALID_SAVE_MESSAGE);
		}
		return parsedGame;
	}

	function isInventoryItem(item) {
		const worldTaskDefinitionType = getWorldTaskDefinitionType();
		return (
			isInventoryObject(item) &&
			item.type === worldTaskDefinitionType.INVENTORY_ITEM &&
			typeof item.key === INVENTORY_VAULT_STRING_TYPE &&
			item.key.trim().length > 0
		);
	}

	function matchesInventoryItem(item, itemId) {
		if (!isInventoryItem(item)) {
			return false;
		}

		// Legacy records without instanceId are identified by their definition key.
		const identity = typeof item.instanceId === INVENTORY_VAULT_STRING_TYPE && item.instanceId.length > 0 ? item.instanceId : item.key;
		return identity === itemId;
	}

	function getUserInventory() {
		try {
			const savedGame = readInventorySave();
			const inventory = savedGame.worldData && savedGame.worldData.inventory;
			return Array.isArray(inventory)
				? inventory.filter(function (item) {
						return isInventoryItem(item);
					})
				: [];
		} catch (error) {
			return [];
		}
	}

	function getInventoryItem(itemId) {
		if (typeof itemId !== INVENTORY_VAULT_STRING_TYPE || itemId.trim().length === 0) {
			return null;
		}

		return (
			getUserInventory().find(function (item) {
				return matchesInventoryItem(item, itemId);
			}) || null
		);
	}

	function updateInventoryItem(itemId, updates) {
		if (typeof itemId !== INVENTORY_VAULT_STRING_TYPE || itemId.trim().length === 0) {
			throw new TypeError(INVENTORY_VAULT_INVALID_ID_MESSAGE);
		}
		if (!isInventoryObject(updates) || (Object.hasOwn(updates, INVENTORY_VAULT_DATA_FIELD) && !isInventoryObject(updates.data))) {
			throw new TypeError(INVENTORY_VAULT_INVALID_UPDATE_MESSAGE);
		}

		// Do not recover a corrupt save during writes: that could erase other game data.
		const savedGame = readInventorySave();
		const inventory = savedGame.worldData && savedGame.worldData.inventory;
		if (!Array.isArray(inventory)) {
			return null;
		}

		const itemIndex = inventory.findIndex(function (item) {
			return matchesInventoryItem(item, itemId);
		});
		if (itemIndex < 0) {
			return null;
		}

		const currentItem = inventory[itemIndex];
		for (const field of INVENTORY_VAULT_IDENTITY_FIELDS) {
			if (Object.hasOwn(updates, field) && updates[field] !== currentItem[field]) {
				throw new TypeError(INVENTORY_VAULT_IDENTITY_UPDATE_MESSAGE);
			}
		}

		const updatedItem = { ...currentItem, ...updates };
		if (Object.hasOwn(updates, INVENTORY_VAULT_DATA_FIELD)) {
			updatedItem.data = { ...currentItem.data, ...updates.data };
		}
		inventory[itemIndex] = updatedItem;

		const serializedGame = JSON.stringify(savedGame);
		globalThis.localStorage.setItem(INVENTORY_VAULT_SAVE_KEY, serializedGame);
		if (typeof globalThis.dispatchEvent === INVENTORY_VAULT_FUNCTION_TYPE && typeof globalThis.CustomEvent === INVENTORY_VAULT_FUNCTION_TYPE) {
			globalThis.dispatchEvent(new globalThis.CustomEvent(INVENTORY_VAULT_UPDATED_EVENT));
		}
		return JSON.parse(serializedGame).worldData.inventory[itemIndex];
	}

	if (typeof module !== 'undefined' && module.exports) {
		module.exports = {
			INVENTORY_VAULT_UPDATED_EVENT: INVENTORY_VAULT_UPDATED_EVENT,
			getUserInventory: getUserInventory,
			getInventoryItem: getInventoryItem,
			updateInventoryItem: updateInventoryItem,
		};
	} else {
		globalThis.ZWorldAdventure.InventoryVault = {
			INVENTORY_VAULT_UPDATED_EVENT: INVENTORY_VAULT_UPDATED_EVENT,
			getUserInventory: getUserInventory,
			getInventoryItem: getInventoryItem,
			updateInventoryItem: updateInventoryItem,
		};
	}
}