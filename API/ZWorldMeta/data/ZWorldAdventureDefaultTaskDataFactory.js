'use strict';

const BASE_NEWBIE_TASK_DATA_PACKAGE = require('./ZWorldAdventureDefaultTaskData_Newbie');

function cloneTaskDataPackage(taskDataPackage) {
  return JSON.parse(JSON.stringify(taskDataPackage));
}

function createClassTaskDataPackage(classConfig) {
  const classTaskDataPackage = cloneTaskDataPackage(BASE_NEWBIE_TASK_DATA_PACKAGE);
  const classTaskCodePrefix = classConfig.classCode.toUpperCase();
  const classTaskCodeMap = {};
  const baseSurveyTasks = BASE_NEWBIE_TASK_DATA_PACKAGE.tasks.slice(4, 6);

  classTaskDataPackage.chainCode = `${classTaskCodePrefix}_ECHO_AWAKENING`;
  classTaskDataPackage.display.name = {
    en: `${classConfig.className.en}: Echo Awakening`,
    vi: `Thức Tỉnh Vang Vọng — ${classConfig.className.vi}`,
  };
  classTaskDataPackage.display.description = {
    en: `Complete the same echo-realm missions with ${classConfig.className.en} progression and rewards.`,
    vi: `Hoàn thành cùng chuỗi nhiệm vụ miền vang vọng với tiến trình và phần thưởng dành cho ${classConfig.className.vi}.`,
  };

  classTaskDataPackage.tasks.forEach(function (task) {
    classTaskCodeMap[task.taskCode] = `${classTaskCodePrefix}_${task.taskCode.substring('NEWBIE_'.length)}`;
  });

  classTaskDataPackage.tasks.forEach(function (task) {
    task.key = classTaskCodeMap[task.key];
    task.taskCode = classTaskCodeMap[task.taskCode];
    task.data.prerequisiteTaskCodes = task.data.prerequisiteTaskCodes.map(function (taskCode) {
      return classTaskCodeMap[taskCode];
    });
    task.data.difficulty = classConfig.difficulty;
    task.data.requiredLevel = classConfig.requiredLevel;
    task.data.experienceRewards.forEach(function (reward) {
      reward.amount *= classConfig.experienceMultiplier;
    });
  });

  classTaskDataPackage.tasks.slice(4, 6).forEach(function (task, index) {
    const minimumVerifiedRows = classConfig.surveyRowsPerCycle;
    const taskType = index === 0 ? 'địa điểm' : 'dòng nhu cầu';
    task.data.surveyPolicy.minimumVerifiedRows = minimumVerifiedRows;
    task.guidelineForAIAgent.steps.unshift(`Hoàn thành ít nhất ${minimumVerifiedRows} ${taskType} đã xác minh cho vòng khảo sát này.`);
  });

  for (let cycleNumber = 2; cycleNumber <= classConfig.surveyCycleCount + 1; cycleNumber += 1) {
    const previousMarketTaskCode =
      cycleNumber === 2 ? classTaskCodeMap[baseSurveyTasks[1].taskCode] : `${classTaskCodePrefix}_006_SURVEY_MARKET_${cycleNumber - 1}`;
    const workspaceTaskCode = `${classTaskCodePrefix}_005_SURVEY_WORKSPACE_${cycleNumber}`;
    const marketTaskCode = `${classTaskCodePrefix}_006_SURVEY_MARKET_${cycleNumber}`;
    const cycleSurveyTasks = baseSurveyTasks.map(function (taskDefinition) {
      return cloneTaskDataPackage({ task: taskDefinition }).task;
    });
    const workspaceTask = cycleSurveyTasks[0];
    const marketTask = cycleSurveyTasks[1];
    const minimumVerifiedRows = classConfig.surveyRowsPerCycle * cycleNumber;
    const cycleLevel = classConfig.requiredLevel + (cycleNumber - 1) * classConfig.levelStep;

    workspaceTask.key = workspaceTaskCode;
    workspaceTask.taskCode = workspaceTaskCode;
    workspaceTask.data.order = classTaskDataPackage.tasks.length + 1;
    workspaceTask.data.requiredLevel = cycleLevel;
    workspaceTask.data.difficulty = classConfig.difficulty;
    workspaceTask.data.prerequisiteTaskCodes = [previousMarketTaskCode];
    workspaceTask.data.experienceRewards.forEach(function (reward) {
      reward.amount *= classConfig.experienceMultiplier;
    });
    workspaceTask.data.surveyPolicy.minimumVerifiedRows = minimumVerifiedRows;
    workspaceTask.display.name.en = `${workspaceTask.display.name.en} — Survey Cycle ${cycleNumber}`;
    workspaceTask.display.name.vi = `${workspaceTask.display.name.vi} — Vòng Khảo Sát ${cycleNumber}`;
    workspaceTask.guidelineForAIAgent.steps.unshift(`Hoàn thành ít nhất ${minimumVerifiedRows} địa điểm duy nhất đã xác minh cho vòng khảo sát này.`);
    workspaceTask.guidelineForAIAgent.completionConditions[0] =
      `Có ít nhất ${minimumVerifiedRows} địa điểm duy nhất đã xác minh, nằm ngoài các đối tượng inventory bị loại trừ.`;

    marketTask.key = marketTaskCode;
    marketTask.taskCode = marketTaskCode;
    marketTask.data.order = classTaskDataPackage.tasks.length + 2;
    marketTask.data.requiredLevel = cycleLevel;
    marketTask.data.difficulty = classConfig.difficulty;
    marketTask.data.prerequisiteTaskCodes = [workspaceTaskCode];
    marketTask.data.surveyPolicy.minimumVerifiedRows = minimumVerifiedRows;
    marketTask.data.experienceRewards.forEach(function (reward) {
      reward.amount *= classConfig.experienceMultiplier;
    });
    marketTask.display.name.en = `${marketTask.display.name.en} — Survey Cycle ${cycleNumber}`;
    marketTask.display.name.vi = `${marketTask.display.name.vi} — Vòng Khảo Sát ${cycleNumber}`;
    marketTask.guidelineForAIAgent.steps.unshift(`Ghi nhận ít nhất ${minimumVerifiedRows} nhu cầu có bằng chứng trong vòng khảo sát này.`);
    marketTask.guidelineForAIAgent.completionConditions[0] =
      `Có ít nhất ${minimumVerifiedRows} dòng nhu cầu có bằng chứng, liên kết địa điểm hợp lệ ngoài tập loại trừ inventory.`;

    classTaskDataPackage.tasks.push(workspaceTask, marketTask);
  }

  return classTaskDataPackage;
}

module.exports = { createClassTaskDataPackage };