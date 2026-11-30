'use strict';

const DefaultTaskDataFactory = require('./ZWorldAdventureDefaultTaskDataFactory');

const WARRIOR_TASK_DATA_PACKAGE = DefaultTaskDataFactory.createClassTaskDataPackage({
  classCode: 'warrior',
  className: { en: 'Warrior', vi: 'Hiệp Sĩ' },
  difficulty: 'NORMAL',
  requiredLevel: 5,
  levelStep: 2,
  experienceMultiplier: 2,
  surveyCycleCount: 1,
  surveyRowsPerCycle: 2,
});

module.exports = WARRIOR_TASK_DATA_PACKAGE;