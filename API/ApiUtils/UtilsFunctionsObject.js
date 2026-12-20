'use strict';

const ENUM_DESCRIPTION_ITEM_SEPARATOR = ', ';

// Sinh mô tả enum dạng "giá trị: KEY" từ chính constant, dùng cho Joi .description() ở route config.
function getEnumDescription(constantObject) {
  return Object.entries(constantObject)
    .map(function (enumEntry) {
      return `${enumEntry[1]}: ${enumEntry[0]}`;
    })
    .join(ENUM_DESCRIPTION_ITEM_SEPARATOR);
}

module.exports = {
  getEnumDescription,
};
