'use strict';

/**
 * Tra cứu & chuẩn hoá phần thưởng nhiệm vụ từ định nghĩa ZWorldMeta (taskDataByClass).
 * taskKey của user task = taskCode trong định nghĩa (vd NEWBIE_001_CREATE_PROFILE, WARRIOR_002_CREATE_POST).
 * taskKey không có trong định nghĩa => nhiệm vụ tự do, hoàn thành không có thưởng.
 */
const { getMetaData } = require('../ZWorldMeta/manager/ZWorldMetaManager');
const { WORLD_TASK_ERROR } = require('./ZWorldTaskInfoConstants');

// dataSource của itemRewards: dữ liệu vật phẩm lấy từ itemData agent gửi lên khi hoàn thành nhiệm vụ
const WORLD_TASK_ITEM_DATA_SOURCE_AI_RESULT = 'aiResult.itemData';

function _buildDefinitionIndex() {
  const metaData = getMetaData().data;
  const tasksByCode = new Map();
  Object.values(metaData.taskDataByClass).forEach(function (taskDataPackage) {
    taskDataPackage.tasks.forEach(function (task) {
      tasksByCode.set(task.taskCode, task);
    });
  });
  const itemsByCode = new Map(
    metaData.inventoryItemDefinitions.map(function (item) {
      return [item.itemCode, item];
    }),
  );
  const skillsByCode = new Map();
  Object.values(metaData.characterSkillsDefinitions).forEach(function (skills) {
    skills.forEach(function (skill) {
      if (skill.skillCode) {
        skillsByCode.set(skill.skillCode, skill);
      }
    });
  });
  return { tasksByCode, itemsByCode, skillsByCode };
}

// Định nghĩa là dữ liệu tĩnh trong code => build index 1 lần khi cần
let definitionIndex;
function _getDefinitionIndex() {
  if (!definitionIndex) {
    definitionIndex = _buildDefinitionIndex();
  }
  return definitionIndex;
}

function _isFilledValue(value) {
  return value !== undefined && value !== null && value !== '';
}

/**
 * Lấy dữ liệu vật phẩm từ itemData: chỉ giữ các field có trong template data của định nghĩa
 * hoặc trong requiredFields (bỏ field lạ), và bắt buộc đủ requiredFields.
 * @throws WORLD_TASK_ITEM_DATA_INVALID nếu thiếu field bắt buộc
 */
function _buildItemData(itemDefinition, itemData) {
  const template = itemDefinition.data || {};
  const requiredFields = (itemDefinition.guidelineForAIAgent && itemDefinition.guidelineForAIAgent.requiredFields) || [];
  const source = itemData && typeof itemData === 'object' && !Array.isArray(itemData) ? itemData : {};
  const missingFields = requiredFields.filter(function (field) {
    return !_isFilledValue(source[field]);
  });
  if (missingFields.length > 0) {
    const error = WORLD_TASK_ERROR.WORLD_TASK_ITEM_DATA_INVALID;
    console.error('[WorldTaskInfo] missing itemData fields', itemDefinition.itemCode, missingFields);
    throw error;
  }
  const allowedFields = new Set([...Object.keys(template), ...requiredFields]);
  const data = { ...template };
  allowedFields.forEach(function (field) {
    if (Object.hasOwn(source, field)) {
      data[field] = source[field];
    }
  });
  return data;
}

/**
 * Chuẩn hoá phần thưởng của nhiệm vụ để gửi sang ZWorldUserManager.grantTaskRewards.
 * Gọi TRƯỚC khi đánh dấu COMPLETED để báo lỗi itemData sớm (task vẫn giữ trạng thái đang làm).
 * @param {string} taskKey
 * @param {object} [itemData] dữ liệu vật phẩm agent thu thập được (vd profileUrl, displayName...)
 * @returns {object|undefined} grant { taskKey, experienceRewards, items, skills } hoặc undefined nếu task không có định nghĩa
 */
function buildTaskRewardGrant(taskKey, itemData) {
  const { tasksByCode, itemsByCode, skillsByCode } = _getDefinitionIndex();
  const taskDefinition = tasksByCode.get(taskKey);
  if (!taskDefinition) {
    return undefined;
  }
  const taskData = taskDefinition.data || {};
  const items = (taskData.itemRewards || []).map(function (reward) {
    const itemDefinition = itemsByCode.get(reward.itemCode);
    if (!itemDefinition) {
      throw WORLD_TASK_ERROR.WORLD_TASK_STORAGE_FAILED;
    }
    return {
      itemCode: itemDefinition.itemCode,
      inventoryKey: itemDefinition.inventoryKey,
      name: itemDefinition.display && itemDefinition.display.name,
      stackable: itemDefinition.stackable === true,
      quantity: reward.quantity || 1,
      data:
        reward.dataSource === WORLD_TASK_ITEM_DATA_SOURCE_AI_RESULT
          ? _buildItemData(itemDefinition, itemData)
          : { ...(itemDefinition.data || {}) },
    };
  });
  const skills = (taskData.skillRewards || []).map(function (reward) {
    const skillDefinition = skillsByCode.get(reward.skillCode);
    return {
      skillCode: reward.skillCode,
      level: reward.level || 1,
      name: skillDefinition && skillDefinition.display ? skillDefinition.display.name : undefined,
    };
  });
  return {
    taskKey: taskKey,
    experienceRewards: (taskData.experienceRewards || []).map(function (reward) {
      return { experienceType: reward.experienceType, amount: reward.amount };
    }),
    items: items,
    skills: skills,
  };
}

/**
 * Danh sách field bắt buộc của itemData theo từng vật phẩm thưởng của nhiệm vụ (dùng cho thông báo lỗi/guideline).
 * @returns {Array<{itemCode: string, requiredFields: string[]}>}
 */
function getTaskItemDataRequirements(taskKey) {
  const { tasksByCode, itemsByCode } = _getDefinitionIndex();
  const taskDefinition = tasksByCode.get(taskKey);
  const itemRewards = (taskDefinition && taskDefinition.data && taskDefinition.data.itemRewards) || [];
  return itemRewards
    .filter(function (reward) {
      return reward.dataSource === WORLD_TASK_ITEM_DATA_SOURCE_AI_RESULT && itemsByCode.has(reward.itemCode);
    })
    .map(function (reward) {
      const itemDefinition = itemsByCode.get(reward.itemCode);
      return {
        itemCode: reward.itemCode,
        requiredFields: (itemDefinition.guidelineForAIAgent && itemDefinition.guidelineForAIAgent.requiredFields) || [],
      };
    });
}

module.exports = {
  buildTaskRewardGrant,
  getTaskItemDataRequirements,
};
