'use strict';

{
	const CHARACTER_STATS_SAVE_KEY = 'CHIBI_RPG_SAVE';
	const CHARACTER_STATS_UPDATED_EVENT = 'zworld-adventure-player-updated';
	const CHARACTER_STATS_API_URL = '/ZWorldUser/user/updateCharacterStats';
	const CHARACTER_STATS_UUID_KEY = 'AppUserUUID';
	const CHARACTER_STATS_FAIRY_KEY = 'ZWORLD_FAIRY_STATE';
	const CHARACTER_STATS_API_TIMEOUT = 15000;
	const CHARACTER_STATS_SYNC_ERROR = 'Không thể đồng bộ trạng thái Fairy với máy chủ.';
	const CHARACTER_STATS_ACCEPT_TASK_URL = '/WorldTaskInfo/user/acceptUserWorldTask';
	const CHARACTER_STATS_ACCEPT_TASK_FAILED_MESSAGE = 'Không thể đồng bộ nhiệm vụ với máy chủ.';
	const CHARACTER_STATS_FAIRY_TEXT = {
		summon: 'Triệu hồi Fairy',
		summoning: 'Đang triệu hồi Fairy…',
		enable: 'Đánh thức Fairy',
		disable: 'Cho Fairy nghỉ',
		waiting: 'Triệu hồi tiên hỗ trợ để mở Auto-Battle.',
		pending: 'Đang gửi trạng thái Fairy lên máy chủ…',
		ready: 'Fairy đã sẵn sàng — đánh thức để bật AI hỗ trợ.',
		active: 'Fairy đang hỗ trợ.',
		failed: 'Triệu hồi chưa thành công. Hãy kiểm tra kết nối và thử lại.',
		live: 'Auto-Battle Live · Fairy',
		paused: 'Auto-Battle · Fairy đang nghỉ',
	};
	let fairyState;
	let fairyRequestController = null;
	let fairyStatusMessage = '';

	function readSavedGame() {
		const savedGame = JSON.parse(globalThis.localStorage.getItem(CHARACTER_STATS_SAVE_KEY));
		if (savedGame === null || typeof savedGame !== 'object' || Array.isArray(savedGame)) {
			return {};
		}
		return savedGame;
	}

	function saveUserTasks(tasks) {
		const savedGame = readSavedGame();
		savedGame.worldData = { ...savedGame.worldData, tasks: tasks };
		globalThis.localStorage.setItem(CHARACTER_STATS_SAVE_KEY, JSON.stringify(savedGame));
	}

	async function acceptWorldTask(task) {
		const result = await globalThis.ZWorldAdventure.SystemCommonFunc.callSystemApi(CHARACTER_STATS_ACCEPT_TASK_URL, { task: task }, undefined, getAppUserUUID());
		if (!Array.isArray(result.data)) {
			throw new Error(CHARACTER_STATS_ACCEPT_TASK_FAILED_MESSAGE);
		}
		saveUserTasks(result.data);
		return result.data;
	}

	function getFairyState() {
		if (!fairyState) {
			let saved = null;
			try {
				saved = JSON.parse(globalThis.localStorage.getItem(CHARACTER_STATS_FAIRY_KEY));
			} catch (error) {
				console.warn(CHARACTER_STATS_SYNC_ERROR, error);
			}
			const summoned = saved !== null && typeof saved === 'object' && saved.summoned === true;
			fairyState = { summoned: summoned, enabled: summoned && saved.enabled === true };
		}
		return { ...fairyState };
	}

	function isFairyEnabled() {
		return getFairyState().enabled;
	}

	function saveFairyState(state) {
		globalThis.localStorage.setItem(CHARACTER_STATS_FAIRY_KEY, JSON.stringify(state));
		fairyState = { ...state };
	}

	function getAppUserUUID() {
		let appUserUUID = globalThis.localStorage.getItem(CHARACTER_STATS_UUID_KEY);
		if (!appUserUUID) {
			const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
			bytes[6] = (bytes[6] & 15) | 64;
			bytes[8] = (bytes[8] & 63) | 128;
			const hex = Array.from(bytes, function (byte) {
				return byte.toString(16).padStart(2, '0');
			}).join('');
			appUserUUID = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
			globalThis.localStorage.setItem(CHARACTER_STATS_UUID_KEY, appUserUUID);
		}
		return appUserUUID;
	}

	async function sendFairyState(state, signal) {
		const controller = new AbortController();
		function abortRequest() {
			controller.abort();
		}
		if (signal) {
			signal.throwIfAborted();
			signal.addEventListener('abort', abortRequest, { once: true });
		}
		const timeout = setTimeout(abortRequest, CHARACTER_STATS_API_TIMEOUT);
		try {
			const result = await globalThis.ZWorldAdventure.SystemCommonFunc.callSystemApi(
				CHARACTER_STATS_API_URL,
				{ CharacterStats: { fairy: state } },
				controller.signal,
				getAppUserUUID(),
			);
			if (!result.data || result.error) {
				throw new Error(CHARACTER_STATS_SYNC_ERROR);
			}
		} finally {
			clearTimeout(timeout);
			if (signal) {
				signal.removeEventListener('abort', abortRequest);
			}
		}
	}

	function renderFairyControls() {
		if (typeof document === 'undefined') return;
		const button = document.getElementById('btn-fairy-main');
		if (!button) return;
		const state = getFairyState();
		const summoning = fairyRequestController !== null;
		button.disabled = summoning;
		button.setAttribute('aria-busy', String(summoning));
		if (state.summoned) button.setAttribute('aria-pressed', String(state.enabled));
		else button.removeAttribute('aria-pressed');
		document.getElementById('btn-fairy-text').textContent = summoning ? CHARACTER_STATS_FAIRY_TEXT.summoning
			: !state.summoned ? CHARACTER_STATS_FAIRY_TEXT.summon
				: state.enabled ? CHARACTER_STATS_FAIRY_TEXT.disable : CHARACTER_STATS_FAIRY_TEXT.enable;
		document.getElementById('btn-fairy-cancel').hidden = !summoning;
		document.getElementById('fairy-status').textContent = summoning ? CHARACTER_STATS_FAIRY_TEXT.pending
			: fairyStatusMessage || (!state.summoned ? CHARACTER_STATS_FAIRY_TEXT.waiting
				: state.enabled ? CHARACTER_STATS_FAIRY_TEXT.active : CHARACTER_STATS_FAIRY_TEXT.ready);
		document.getElementById('fairy-battle-label').textContent = state.enabled ? CHARACTER_STATS_FAIRY_TEXT.live : CHARACTER_STATS_FAIRY_TEXT.paused;
		document.getElementById('fairy-battle-indicator').classList.toggle('animate-ping', state.enabled);
		document.getElementById('fairy-battle-indicator').classList.toggle('opacity-30', !state.enabled);
	}

	async function updateFairyState(nextState, signal) {
		await sendFairyState(nextState, signal);
		saveFairyState(nextState);
		renderFairyControls();
	}

	async function handleFairyButton() {
		if (fairyRequestController) return;
		fairyStatusMessage = '';
		const currentState = getFairyState();
		const nextState = currentState.summoned
			? { summoned: true, enabled: !currentState.enabled }
			: { summoned: true, enabled: false };
		const controller = new AbortController();
		fairyRequestController = controller;
		renderFairyControls();
		try {
			await updateFairyState(nextState, controller.signal);
		} catch (error) {
			if (!controller.signal.aborted) {
				console.warn(CHARACTER_STATS_SYNC_ERROR, error);
				fairyStatusMessage = CHARACTER_STATS_FAIRY_TEXT.failed;
			}
		} finally {
			if (fairyRequestController === controller) {
				fairyRequestController = null;
				renderFairyControls();
			}
		}
	}

	function cancelFairyRequest() {
		if (!fairyRequestController) return;
		fairyRequestController.abort();
		fairyRequestController = null;
		renderFairyControls();
	}

	function saveGameState(state, syncToServer) {
		const savedGame = JSON.parse(globalThis.localStorage.getItem(CHARACTER_STATS_SAVE_KEY) || '{}');
		globalThis.localStorage.setItem(CHARACTER_STATS_SAVE_KEY, JSON.stringify({
			...savedGame,
			gold: state.gold,
			gems: state.gems,
			selectedHeroId: state.selectedHeroId,
			heroes: state.heroes,
			worldData: state.worldData,
		}));
		if (syncToServer) {
			sendFairyState(getFairyState()).catch(function (error) {
				console.warn(CHARACTER_STATS_SYNC_ERROR, error);
			});
		}
	}

	function initializeFairyControls() {
		document.getElementById('btn-fairy-main').addEventListener('click', handleFairyButton);
		document.getElementById('btn-fairy-cancel').addEventListener('click', cancelFairyRequest);
		getAppUserUUID();
		renderFairyControls();
	}

	globalThis.ZWorldAdventure.CharacterStats = {
		CHARACTER_STATS_UPDATED_EVENT: CHARACTER_STATS_UPDATED_EVENT,
		acceptWorldTask: acceptWorldTask,
		saveGameState: saveGameState,
		initializeFairyControls: initializeFairyControls,
		isFairyEnabled: isFairyEnabled,
	};
}
