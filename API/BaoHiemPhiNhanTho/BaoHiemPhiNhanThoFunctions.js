'use strict';

const SaladinProFunctions = require('../../ThirdParty/SaladinPro/SaladinProFunctions');
const ZWorldUserManager = require('../ZWorldUser/manager/ZWorldUserManager');
const INVENTORY_ITEM_DEFINITIONS = require('../ZWorldMeta/data/ZWorldAdventureInventoryItemDefinitions');
const { PARTNER_ITEM_CODES } = require('../ZWorldMeta/data/ZWorldAdventureWorldMetaDefinitions');
const { BAO_HIEM_PHI_NHAN_THO_ERROR, BAO_HIEM_PHI_NHAN_THO_SOURCE_KEY, BAO_HIEM_PHI_NHAN_THO_LOG_PREFIX } = require('./BaoHiemPhiNhanThoConstants');

const SALADIN_SCROLL_DEFINITION = INVENTORY_ITEM_DEFINITIONS.find(function (definition) {
  return definition.itemCode === PARTNER_ITEM_CODES.SALADIN_SCROLL;
});

/**
 * Đăng nhập Saladin Pro, thành công thì lưu/ghi đè Saladin Scroll (username, password, accessToken) vào inventory.
 * @returns {Promise<object>} Saladin Scroll đã lưu
 */
async function loginByUsername(appUserUUID, username, password) {
  const loginResult = await SaladinProFunctions.loginByUsername(username, password);
  try {
    return await ZWorldUserManager.saveUniqueInventoryItem(appUserUUID, {
      itemCode: SALADIN_SCROLL_DEFINITION.itemCode,
      inventoryKey: SALADIN_SCROLL_DEFINITION.inventoryKey,
      name: SALADIN_SCROLL_DEFINITION.display.name,
      sourceTaskKey: BAO_HIEM_PHI_NHAN_THO_SOURCE_KEY,
      data: {
        ...SALADIN_SCROLL_DEFINITION.data,
        username: username,
        password: password,
        accessToken: loginResult.accessToken,
        profile: loginResult.profile,
        loggedInAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error(BAO_HIEM_PHI_NHAN_THO_LOG_PREFIX, error);
    throw BAO_HIEM_PHI_NHAN_THO_ERROR.SAVE_INVENTORY_FAILED;
  }
}

module.exports = {
  loginByUsername,
};
