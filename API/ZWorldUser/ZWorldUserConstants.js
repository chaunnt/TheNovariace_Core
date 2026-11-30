'use strict';

const ZWORLD_USER_MODEL_NAME = 'ZWorldUser';
const ZWORLD_USER_STORAGE_DIRECTORY = 'running/ZWorldUser';
const ZWORLD_USER_FILE_ENCODING = 'utf8';
const ZWORLD_USER_MISSING_FILE_CODE = 'ENOENT';
const ZWORLD_USER_FILE_EXISTS_ERROR_CODE = 'EEXIST';
const ZWORLD_USER_LOG_PREFIX = '[ZWorldUser]';
const ZWORLD_USER_STORAGE_ERROR = 'ZWORLD_USER_STORAGE_FAILED';
const ZWORLD_USER_SECRET_MISSING_ERROR = 'ZWORLD_USER_SECRET_NOT_CONFIGURED';
const ZWORLD_USER_SECRET_ENVIRONMENT_VARIABLE = 'ZWORLD_USER_SECRET';
const ZWORLD_USER_USERNAME_MAX_LENGTH = 64;
const ZWORLD_USER_USERNAME_FILE_PATTERN = /^[^/\\\0]+$/;
const ZWORLD_USER_NOT_REGISTERED_ERROR = 'ZWORLD_USER_NOT_REGISTERED';
const ZWORLD_USER_APP_USER_UUID_HEADER_NAME = 'appuseruuid';
const ZWORLD_USER_APP_USER_UUID_QUERY_NAME = 'AppUserUUID';
const ZWORLD_USER_NOT_REGISTERED_GUIDELINE =
  'AppUserUUID is missing, invalid or not registered. Go back to the registration page, register to obtain an AppUserUUID, then send it in the AppUserUUID header, query or payload.';
// Các field tiến trình trong hồ sơ user do server tự quản lý khi hoàn thành nhiệm vụ.
// Client/agent KHÔNG được ghi trực tiếp qua updateCharacterStats (tránh tự cộng XP/vật phẩm/kỹ năng).
const ZWORLD_USER_PROGRESS_FIELDS = {
  EXPERIENCE: 'experience',
  INVENTORY_ITEMS: 'inventoryItems',
  CHARACTER_SKILLS: 'characterSkills',
  REWARDED_TASK_KEYS: 'rewardedTaskKeys',
};
const ZWORLD_USER_DEFAULT_PAGING = { SKIP: 0, LIMIT: 20, MAX_LIMIT: 100 };
const ZWORLD_USER_DETAIL_GUIDELINE =
  'data is the ZWorld user profile: experience holds total XP per experienceType, inventoryItemCount/characterSkillCount summarize owned items and learned skills, rewardedTaskKeys lists tasks whose rewards were already granted. Use user/getInventoryItems and user/getCharacterSkills for full lists. AppUserUUID is the user API key and must be kept private.';
const ZWORLD_USER_INVENTORY_GUIDELINE =
  'data lists inventory items owned by the user. Each item has instanceId (use it as sourceXxxInstanceId in later tasks), itemCode, inventoryKey, data (item content such as profileUrl), sourceTaskKey and obtainedAt. total is the number of matched items; totalNextPage is the number of remaining items.';
const ZWORLD_USER_SKILL_GUIDELINE =
  'data lists character skills learned by the user. Each skill has skillCode, level, name, sourceTaskKey and learnedAt. total is the number of skills.';
const ZWORLD_USER_RESPONSE_GUIDELINE =
  'data contains the ZWorld user profile or operation result; total is the number of returned records; totalNextPage is the number of additional records. AppUserUUID is the user API key and must be kept private.';
const ZWORLD_USER_INSURANCE_AGENT_CONTRACT = {
  PARTNER: 'SALADIN',
  REGISTRATION_URL: 'https://pro.saladin.vn/cong-tac-vien/bao-hiem-vat-chat-xe/?referralAgentCode=0343902960',
  DESCRIPTION:
    'Mở đường dẫn để đăng ký trở thành đại lý (cộng tác viên) bảo hiểm phi nhân thọ của Saladin và ký hợp đồng. Sau khi ký xong, gọi user/checkInsuranceAgentContractStatus để xác nhận và nhận item Hợp đồng đại lý bảo hiểm.',
  SOURCE_KEY: 'INSURANCE_AGENT_CONTRACT',
};
const ZWORLD_USER_INSURANCE_AGENT_CONTRACT_GUIDELINE =
  'data.signed = true when the user owns the non-life insurance agent contract item (data.item). If signed is false, open the registration url from user/getInsuranceAgentContractRegistration, sign the contract, then call this API again.';
const ZWORLD_USER_INSURANCE_AGENT_REGISTRATION_GUIDELINE =
  'data.url is the web page to open for registering as a non-life insurance agent; data.description explains the steps. After signing, call user/checkInsuranceAgentContractStatus.';

module.exports = {
  ZWORLD_USER_INSURANCE_AGENT_CONTRACT,
  ZWORLD_USER_INSURANCE_AGENT_CONTRACT_GUIDELINE,
  ZWORLD_USER_INSURANCE_AGENT_REGISTRATION_GUIDELINE,
  ZWORLD_USER_MODEL_NAME,
  ZWORLD_USER_STORAGE_DIRECTORY,
  ZWORLD_USER_FILE_ENCODING,
  ZWORLD_USER_MISSING_FILE_CODE,
  ZWORLD_USER_FILE_EXISTS_ERROR_CODE,
  ZWORLD_USER_LOG_PREFIX,
  ZWORLD_USER_STORAGE_ERROR,
  ZWORLD_USER_SECRET_MISSING_ERROR,
  ZWORLD_USER_SECRET_ENVIRONMENT_VARIABLE,
  ZWORLD_USER_USERNAME_MAX_LENGTH,
  ZWORLD_USER_USERNAME_FILE_PATTERN,
  ZWORLD_USER_NOT_REGISTERED_ERROR,
  ZWORLD_USER_APP_USER_UUID_HEADER_NAME,
  ZWORLD_USER_APP_USER_UUID_QUERY_NAME,
  ZWORLD_USER_NOT_REGISTERED_GUIDELINE,
  ZWORLD_USER_RESPONSE_GUIDELINE,
  ZWORLD_USER_PROGRESS_FIELDS,
  ZWORLD_USER_DEFAULT_PAGING,
  ZWORLD_USER_DETAIL_GUIDELINE,
  ZWORLD_USER_INVENTORY_GUIDELINE,
  ZWORLD_USER_SKILL_GUIDELINE,
};