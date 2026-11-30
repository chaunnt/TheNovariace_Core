'use strict';

{
	const CHARACTER_SKILLS_SAVE_KEY = 'CHIBI_RPG_SAVE';

	function getWorldTaskDefinitionType() {
		return typeof module !== 'undefined' && module.exports
			? require('../../../API/ZWorldMeta/data/ZWorldAdventureWorldMetaDefinitions').WORLD_TASK_DEFINITION_TYPE
			: globalThis.ZWorldAdventure.WorldMetaDefinitions.WORLD_TASK_DEFINITION_TYPE;
	}

	function getUserSkills() {
		try {
			const worldTaskDefinitionType = getWorldTaskDefinitionType();
			const savedGame = globalThis.localStorage.getItem(CHARACTER_SKILLS_SAVE_KEY);
			const parsedGame = JSON.parse(savedGame);
			const savedSkills = parsedGame && parsedGame.worldData && parsedGame.worldData.skills;

			if (!Array.isArray(savedSkills)) {
				return [];
			}

			return savedSkills.filter(function (skill) {
				return (
					skill &&
					skill.type === worldTaskDefinitionType.CHARACTER_SKILL &&
					typeof skill.key === 'string' &&
					skill.key.length > 0 &&
					skill.data &&
					Number.isInteger(skill.data.level) &&
					skill.data.level > 0
				);
			});
		} catch (error) {
			return [];
		}
	}

	if (typeof module !== 'undefined' && module.exports) {
		module.exports = { getUserSkills: getUserSkills };
	} else {
		globalThis.ZWorldAdventure.CharacterSkills = { getUserSkills: getUserSkills };
	}
}