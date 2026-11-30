'use strict';

const { randomUUID } = require('crypto');
const { ZWORLD_USER_PROGRESS_FIELDS } = require('./ZWorldUserConstants');

const ZWORLD_USER_OBJECT_TYPE = 'object';

function isCharacterStatsObject(value) {
  return value !== null && typeof value === ZWORLD_USER_OBJECT_TYPE && !Array.isArray(value);
}

// Merge objects recursively; arrays and explicit null values replace the supplied field only.
function mergeCharacterStats(current, updates) {
  const result = isCharacterStatsObject(current) ? { ...current } : {};
  for (const field of Object.keys(updates)) {
    let value = updates[field];
    if (isCharacterStatsObject(value)) {
      value = mergeCharacterStats(Object.hasOwn(result, field) ? result[field] : undefined, value);
    }
    // Define an own property so arbitrary JSON keys cannot mutate object prototypes.
    Object.defineProperty(result, field, { value: value, enumerable: true, writable: true, configurable: true });
  }
  return result;
}

/**
 * Bỏ các field tiến trình (XP, inventory, skill, rewardedTaskKeys) khỏi dữ liệu client gửi lên.
 * Các field này chỉ được server ghi qua applyTaskRewards khi user hoàn thành nhiệm vụ.
 */
function omitProgressFields(updates) {
  const result = { ...updates };
  Object.values(ZWORLD_USER_PROGRESS_FIELDS).forEach(function (field) {
    delete result[field];
  });
  return result;
}

/**
 * Cộng phần thưởng của 1 nhiệm vụ vào hồ sơ user (hàm thuần, không ghi file).
 * - Idempotent theo taskKey: task đã nằm trong rewardedTaskKeys thì trả về hồ sơ cũ, alreadyRewarded = true.
 * - experience: cộng dồn theo experienceType (CHARACTER_XP, CRAFTING_XP...).
 * - inventoryItems: item không stackable => mỗi đơn vị là 1 instance riêng (instanceId) để task sau tham chiếu
 *   (vd sourceProfileInstanceId); item stackable => cộng quantity vào instance cùng itemCode.
 * - characterSkills: học skill mới, hoặc nâng level nếu level thưởng cao hơn level hiện có.
 * @param {object} profile hồ sơ user hiện tại
 * @param {{taskKey: string, experienceRewards: Array, items: Array, skills: Array}} grant phần thưởng đã chuẩn hoá
 * @returns {{profile: object, granted: object, alreadyRewarded: boolean}}
 */
function applyTaskRewards(profile, grant) {
  const rewardedTaskKeys = Array.isArray(profile[ZWORLD_USER_PROGRESS_FIELDS.REWARDED_TASK_KEYS])
    ? [...profile[ZWORLD_USER_PROGRESS_FIELDS.REWARDED_TASK_KEYS]]
    : [];
  if (rewardedTaskKeys.includes(grant.taskKey)) {
    return { profile: profile, granted: { experience: [], items: [], skills: [] }, alreadyRewarded: true };
  }

  const timestamp = new Date().toISOString();
  const experience = isCharacterStatsObject(profile[ZWORLD_USER_PROGRESS_FIELDS.EXPERIENCE])
    ? { ...profile[ZWORLD_USER_PROGRESS_FIELDS.EXPERIENCE] }
    : {};
  const inventoryItems = Array.isArray(profile[ZWORLD_USER_PROGRESS_FIELDS.INVENTORY_ITEMS])
    ? [...profile[ZWORLD_USER_PROGRESS_FIELDS.INVENTORY_ITEMS]]
    : [];
  const characterSkills = Array.isArray(profile[ZWORLD_USER_PROGRESS_FIELDS.CHARACTER_SKILLS])
    ? [...profile[ZWORLD_USER_PROGRESS_FIELDS.CHARACTER_SKILLS]]
    : [];
  const granted = { experience: [], items: [], skills: [] };

  grant.experienceRewards.forEach(function (reward) {
    experience[reward.experienceType] = (Number(experience[reward.experienceType]) || 0) + reward.amount;
    granted.experience.push({ experienceType: reward.experienceType, amount: reward.amount });
  });

  grant.items.forEach(function (item) {
    if (item.stackable) {
      const index = inventoryItems.findIndex(function (ownedItem) {
        return ownedItem.itemCode === item.itemCode;
      });
      if (index >= 0) {
        inventoryItems[index] = { ...inventoryItems[index], quantity: inventoryItems[index].quantity + item.quantity, updatedAt: timestamp };
        granted.items.push(inventoryItems[index]);
        return;
      }
    }
    // Non-stackable: tách thành nhiều instance quantity = 1; stackable mới: 1 instance với quantity đầy đủ.
    const instanceCount = item.stackable ? 1 : item.quantity;
    for (let count = 0; count < instanceCount; count += 1) {
      const ownedItem = {
        instanceId: randomUUID(),
        itemCode: item.itemCode,
        inventoryKey: item.inventoryKey,
        name: item.name,
        quantity: item.stackable ? item.quantity : 1,
        data: item.data,
        sourceTaskKey: grant.taskKey,
        obtainedAt: timestamp,
        updatedAt: timestamp,
      };
      inventoryItems.push(ownedItem);
      granted.items.push(ownedItem);
    }
  });

  grant.skills.forEach(function (skill) {
    const index = characterSkills.findIndex(function (ownedSkill) {
      return ownedSkill.skillCode === skill.skillCode;
    });
    if (index >= 0) {
      if (skill.level > characterSkills[index].level) {
        characterSkills[index] = { ...characterSkills[index], level: skill.level, updatedAt: timestamp };
        granted.skills.push(characterSkills[index]);
      }
      return;
    }
    const ownedSkill = {
      skillCode: skill.skillCode,
      level: skill.level,
      name: skill.name,
      sourceTaskKey: grant.taskKey,
      learnedAt: timestamp,
      updatedAt: timestamp,
    };
    characterSkills.push(ownedSkill);
    granted.skills.push(ownedSkill);
  });

  rewardedTaskKeys.push(grant.taskKey);
  return {
    profile: {
      ...profile,
      [ZWORLD_USER_PROGRESS_FIELDS.EXPERIENCE]: experience,
      [ZWORLD_USER_PROGRESS_FIELDS.INVENTORY_ITEMS]: inventoryItems,
      [ZWORLD_USER_PROGRESS_FIELDS.CHARACTER_SKILLS]: characterSkills,
      [ZWORLD_USER_PROGRESS_FIELDS.REWARDED_TASK_KEYS]: rewardedTaskKeys,
    },
    granted: granted,
    alreadyRewarded: false,
  };
}

/**
 * Xác nhận user đã ký hợp đồng đại lý bảo hiểm phi nhân thọ với đối tác.
 * TODO: implement gọi API đối tác để xác nhận. Tạm thời luôn trả về false.
 * @param {object} profile hồ sơ user
 * @returns {Promise<boolean>}
 */
async function confirmInsuranceAgentContract(profile) {
  return false;
}

/**
 * Thêm hoặc cập nhật 1 vật phẩm duy nhất theo itemCode (vd Saladin Scroll khi liên kết tài khoản đối tác).
 * Không đụng tới rewardedTaskKeys; giữ instanceId/obtainedAt nếu vật phẩm đã tồn tại.
 * @param {object} profile hồ sơ user hiện tại
 * @param {{itemCode: string, inventoryKey: string, name: object, data: object, sourceTaskKey?: string}} item
 * @returns {{profile: object, item: object}}
 */
function upsertUniqueInventoryItem(profile, item) {
  const timestamp = new Date().toISOString();
  const inventoryItems = Array.isArray(profile[ZWORLD_USER_PROGRESS_FIELDS.INVENTORY_ITEMS])
    ? [...profile[ZWORLD_USER_PROGRESS_FIELDS.INVENTORY_ITEMS]]
    : [];
  const index = inventoryItems.findIndex(function (ownedItem) {
    return ownedItem.itemCode === item.itemCode;
  });
  const ownedItem = {
    instanceId: index >= 0 ? inventoryItems[index].instanceId : randomUUID(),
    itemCode: item.itemCode,
    inventoryKey: item.inventoryKey,
    name: item.name,
    quantity: 1,
    data: item.data,
    sourceTaskKey: item.sourceTaskKey || null,
    obtainedAt: index >= 0 ? inventoryItems[index].obtainedAt : timestamp,
    updatedAt: timestamp,
  };
  if (index >= 0) {
    inventoryItems[index] = ownedItem;
  } else {
    inventoryItems.push(ownedItem);
  }
  return {
    profile: { ...profile, [ZWORLD_USER_PROGRESS_FIELDS.INVENTORY_ITEMS]: inventoryItems },
    item: ownedItem,
  };
}

module.exports = {
  confirmInsuranceAgentContract,
  upsertUniqueInventoryItem,
  mergeCharacterStats,
  omitProgressFields,
  applyTaskRewards,
};
