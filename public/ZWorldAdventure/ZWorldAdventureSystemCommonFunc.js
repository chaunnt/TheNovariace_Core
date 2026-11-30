'use strict';

{
	const SYSTEM_API_METHOD = 'POST';
	const SYSTEM_API_HEADERS = { 'Content-Type': 'application/json' };
	const SYSTEM_API_FAILED_MESSAGE = 'Gọi API thất bại.';

	// All game API calls go through here so they share ENV.API_URL.
	async function callSystemApi(apiPath, payload, signal, appUserUUID) {
		const headers = appUserUUID ? { ...SYSTEM_API_HEADERS, AppUserUUID: appUserUUID } : SYSTEM_API_HEADERS;
		const response = await globalThis.fetch(`${globalThis.ENV.API_URL}${apiPath}`, {
			method: SYSTEM_API_METHOD,
			headers: headers,
			body: JSON.stringify(payload),
			signal: signal,
		});
		if (!response.ok) {
			throw new Error(`${SYSTEM_API_FAILED_MESSAGE} (${response.status})`);
		}
		return await response.json();
	}

	globalThis.ZWorldAdventure = globalThis.ZWorldAdventure || {};
	globalThis.ZWorldAdventure.SystemCommonFunc = { callSystemApi: callSystemApi };
}