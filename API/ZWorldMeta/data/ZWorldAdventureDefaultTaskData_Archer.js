'use strict';

const DefaultTaskDataFactory = require('./ZWorldAdventureDefaultTaskDataFactory');

const ARCHER_TASK_DATA_PACKAGE = DefaultTaskDataFactory.createClassTaskDataPackage({
  classCode: 'archer',
  className: { en: 'Archer', vi: 'Cung Thủ' },
  difficulty: 'HARD',
  requiredLevel: 20,
  levelStep: 3,
  experienceMultiplier: 4,
  surveyCycleCount: 3,
  surveyRowsPerCycle: 4,
});

module.exports = ARCHER_TASK_DATA_PACKAGE;