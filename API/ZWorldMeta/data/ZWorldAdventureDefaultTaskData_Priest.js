'use strict';

const DefaultTaskDataFactory = require('./ZWorldAdventureDefaultTaskDataFactory');

const PRIEST_TASK_DATA_PACKAGE = DefaultTaskDataFactory.createClassTaskDataPackage({
  classCode: 'priest',
  className: { en: 'Priest', vi: 'Tu Sĩ' },
  difficulty: 'LEGENDARY',
  requiredLevel: 30,
  levelStep: 1,
  experienceMultiplier: 6,
  surveyCycleCount: 5,
  surveyRowsPerCycle: 6,
});

module.exports = PRIEST_TASK_DATA_PACKAGE;