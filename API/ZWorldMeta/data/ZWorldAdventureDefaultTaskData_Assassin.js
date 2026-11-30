'use strict';

const DefaultTaskDataFactory = require('./ZWorldAdventureDefaultTaskDataFactory');

const ASSASSIN_TASK_DATA_PACKAGE = DefaultTaskDataFactory.createClassTaskDataPackage({
  classCode: 'assassin',
  className: { en: 'Assassin', vi: 'Sát Thủ' },
  difficulty: 'EPIC',
  requiredLevel: 20,
  levelStep: 2,
  experienceMultiplier: 5,
  surveyCycleCount: 4,
  surveyRowsPerCycle: 5,
});

module.exports = ASSASSIN_TASK_DATA_PACKAGE;