'use strict';

const DefaultTaskDataFactory = require('./ZWorldAdventureDefaultTaskDataFactory');

const MAGE_TASK_DATA_PACKAGE = DefaultTaskDataFactory.createClassTaskDataPackage({
  classCode: 'mage',
  className: { en: 'Mage', vi: 'Pháp Sư' },
  difficulty: 'HARD',
  requiredLevel: 12,
  levelStep: 3,
  experienceMultiplier: 3,
  surveyCycleCount: 2,
  surveyRowsPerCycle: 3,
});

module.exports = MAGE_TASK_DATA_PACKAGE;