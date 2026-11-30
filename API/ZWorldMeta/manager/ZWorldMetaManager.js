'use strict';

const WORLD_META_DEFINITIONS = require('../data/ZWorldAdventureWorldMetaDefinitions');
const CHARACTER_CLASS_DEFINITIONS = require('../data/ZWorldAdventureCharacterClassDefinitions');
const CHARACTER_SKILLS_DEFINITIONS = require('../data/ZWorldAdventureCharacterSkillsDefinitions');
const INVENTORY_ITEM_DEFINITIONS = require('../data/ZWorldAdventureInventoryItemDefinitions');
const NEWBIE_TASK_DATA_PACKAGE = require('../data/ZWorldAdventureDefaultTaskData_Newbie');
const WARRIOR_TASK_DATA_PACKAGE = require('../data/ZWorldAdventureDefaultTaskData_Warrior');
const MAGE_TASK_DATA_PACKAGE = require('../data/ZWorldAdventureDefaultTaskData_Mage');
const ARCHER_TASK_DATA_PACKAGE = require('../data/ZWorldAdventureDefaultTaskData_Archer');
const ASSASSIN_TASK_DATA_PACKAGE = require('../data/ZWorldAdventureDefaultTaskData_Assassin');
const PRIEST_TASK_DATA_PACKAGE = require('../data/ZWorldAdventureDefaultTaskData_Priest');

function getMetaData() {
  return {
    data: {
      worldMetaDefinitions: WORLD_META_DEFINITIONS,
      characterClassDefinitions: CHARACTER_CLASS_DEFINITIONS,
      characterSkillsDefinitions: CHARACTER_SKILLS_DEFINITIONS,
      inventoryItemDefinitions: INVENTORY_ITEM_DEFINITIONS,
      taskDataByClass: {
        newbie: NEWBIE_TASK_DATA_PACKAGE,
        warrior: WARRIOR_TASK_DATA_PACKAGE,
        mage: MAGE_TASK_DATA_PACKAGE,
        archer: ARCHER_TASK_DATA_PACKAGE,
        assassin: ASSASSIN_TASK_DATA_PACKAGE,
        priest: PRIEST_TASK_DATA_PACKAGE,
      },
    },
    total: 1,
    totalNextPage: 0,
  };
}

module.exports = {
  getMetaData: getMetaData,
};
