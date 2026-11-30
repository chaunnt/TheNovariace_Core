/* Copyright (c) 2022-2023 TORITECH LIMITED 2022
 * Created by A on 7/18/17.
 */
'use strict';
const moment = require('moment');

const { DATE_DISPLAY_FORMAT } = require('../Common/CommonConstant');

function convertToUrlParamsFormat(jsonData) {
  const { URLSearchParams } = require('url');
  return new URLSearchParams(jsonData).toString();
}

// Mapping BSX với tỉnh
function getProvinceFromBSX(vehicleIdentity) {
  const provinceMap = {
    "11": "Cao Bằng",
    "12": "Lạng Sơn",
    "14": "Quảng Ninh",
    "15": "Hải Phòng",
    "16": "Hải Phòng",
    "17": "Thái Bình",
    "18": "Nam Định",
    "19": "Phú Thọ",
    "20": "Thái Nguyên",
    "21": "Yên Bái",
    "22": "Tuyên Quang",
    "23": "Hà Giang",
    "24": "Lào Cai",
    "25": "Lai Châu",
    "26": "Sơn La",
    "27": "Điện Biên",
    "28": "Hòa Bình",
    "29": "Hà Nội",
    "30": "Hà Nội",
    "31": "Hà Nội",
    "32": "Hà Nội",
    "33": "Hà Nội",
    "34": "Hải Dương",
    "35": "Ninh Bình",
    "36": "Thanh Hóa",
    "37": "Nghệ An",
    "38": "Hà Tĩnh",
    "43": "Đà Nẵng",
    "47": "Đắk Lắk",
    "48": "Đắk Nông",
    "49": "Lâm Đồng",
    "50": "Hồ Chí Minh",
    "51": "Hồ Chí Minh",
    "52": "Hồ Chí Minh",
    "53": "Hồ Chí Minh",
    "54": "Hồ Chí Minh",
    "55": "Hồ Chí Minh",
    "56": "Hồ Chí Minh",
    "57": "Hồ Chí Minh",
    "58": "Hồ Chí Minh",
    "59": "Hồ Chí Minh",
    "60": "Đồng Nai",
    "61": "Bình Dương",
    "62": "Long An",
    "63": "Tiền Giang",
    "64": "Vĩnh Long",
    "65": "Cần Thơ",
    "66": "Đồng Tháp",
    "67": "An Giang",
    "68": "Kiên Giang",
    "69": "Cà Mau",
    "70": "Tây Ninh",
    "71": "Bến Tre",
    "72": "Bà Rịa Vũng Tàu",
    "73": "Quảng Bình",
    "74": "Quảng Trị",
    "75": "Thừa Thiên - Huế",
    "76": "Quảng Ngãi",
    "77": "Bình Định",
    "78": "Phú Yên",
    "79": "Khánh Hòa",
    "80": "Hồ Chí Minh",
    "81": "Gia Lai",
    "82": "Kon Tum",
    "83": "Sóc Trăng",
    "84": "Trà Vinh",
    "85": "Ninh Thuận",
    "86": "Bình Thuận",
    "87": "Vĩnh Phúc",
    "88": "Hưng Yên",
    "89": "Hà Nam",
    "90": "Quảng Nam",
    "92": "Quảng Nam",
    "93": "Bình Phước",
    "94": "Bạc Liêu",
    "95": "Hậu Giang",
    "97": "Bắc Kạn",
    "98": "Bắc Giang",
    "99": "Bắc Ninh"
  };

  // Lấy 2 ký tự đầu từ biển số xe
  const provinceCode = vehicleIdentity.substring(0, 2);

  // Trả về tên tỉnh nếu có trong danh sách, ngược lại trả về "Không xác định"
  return provinceMap[provinceCode] || '';
}

function getCityFromBSX(vehicleIdentity) {
  const cityMap = {
    "29": "Hà Nội", "30": "Hà Nội", "31": "Hà Nội", "32": "Hà Nội", "33": "Hà Nội",
    "50": "Hồ Chí Minh", "51": "Hồ Chí Minh", "52": "Hồ Chí Minh", "53": "Hồ Chí Minh",
    "54": "Hồ Chí Minh", "55": "Hồ Chí Minh", "56": "Hồ Chí Minh", "57": "Hồ Chí Minh",
    "58": "Hồ Chí Minh", "59": "Hồ Chí Minh", "80": "Hồ Chí Minh",
    "15": "Hải Phòng", "16": "Hải Phòng",
    "43": "Đà Nẵng",
    "65": "Cần Thơ"
  };

  if (!vehicleIdentity || typeof vehicleIdentity !== 'string') return '';

  const cleaned = vehicleIdentity.replace(/[^A-Z0-9]/gi, '').toUpperCase();
  const provinceCode = cleaned.substring(0, 2);

  return cityMap[provinceCode] || '';
}

function nonAccentVietnamese(str) {
  if (!str) {
    return str;
  }

  //     We can also use this instead of from line 11 to line 17
  //     str = str.replace(/\u00E0|\u00E1|\u1EA1|\u1EA3|\u00E3|\u00E2|\u1EA7|\u1EA5|\u1EAD|\u1EA9|\u1EAB|\u0103|\u1EB1|\u1EAF|\u1EB7|\u1EB3|\u1EB5/g, "a");
  //     str = str.replace(/\u00E8|\u00E9|\u1EB9|\u1EBB|\u1EBD|\u00EA|\u1EC1|\u1EBF|\u1EC7|\u1EC3|\u1EC5/g, "e");
  //     str = str.replace(/\u00EC|\u00ED|\u1ECB|\u1EC9|\u0129/g, "i");
  //     str = str.replace(/\u00F2|\u00F3|\u1ECD|\u1ECF|\u00F5|\u00F4|\u1ED3|\u1ED1|\u1ED9|\u1ED5|\u1ED7|\u01A1|\u1EDD|\u1EDB|\u1EE3|\u1EDF|\u1EE1/g, "o");
  //     str = str.replace(/\u00F9|\u00FA|\u1EE5|\u1EE7|\u0169|\u01B0|\u1EEB|\u1EE9|\u1EF1|\u1EED|\u1EEF/g, "u");
  //     str = str.replace(/\u1EF3|\u00FD|\u1EF5|\u1EF7|\u1EF9/g, "y");
  //     str = str.replace(/\u0111/g, "d");
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');

  //upper cases
  // Chữ hoa
  str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, 'A');
  str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, 'E');
  str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, 'I');
  str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, 'O');
  str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, 'U');
  str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, 'Y');
  str = str.replace(/Đ/g, 'D');

  // Some system encode vietnamese combining accent as individual utf-8 characters
  str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, ''); // Huyền sắc hỏi ngã nặng
  str = str.replace(/\u02C6|\u0306|\u031B/g, ''); // Â, Ê, Ă, Ơ, Ư

  return str;
}

function replaceAll(str, find, replace) {
  return str.replace(new RegExp(find, 'g'), replace);
}

function removeSpecialChars(str) {
  // Loại bỏ tất cả các ký tự đặc biệt, trừ chữ số và chữ cái (hoa và thường)
  let outString = str.replace(/[^a-zA-Z0-9]/g, '');
  return outString;
}

function convertToURIFormat(str) {
  let outString = removeSpecialChars(str);
  return encodeURI(replaceAll(outString, ' ', '-'));
}

function convertToURLFormat(str) {
  return '/' + convertToURIFormat(str);
}

function randomInt(min, max) {
  // min and max included
  return Math.floor(Math.random() * (max - min + 1) + min);
}

async function chunkArray(arrData, chunkSize) {
  var arrayResult = [];
  for (var i = 0; i < arrData.length; i += chunkSize) {
    arrayResult.push(arrData.slice(i, i + chunkSize));
  }
  return arrayResult;
}

function FormatDate(date) {
  var newDate = moment(date, 'DD/MM/YYYY');
  var newDateFormat = newDate.format('YYYY-MM-DD');
  return newDateFormat;
}

function padLeadingZeros(num, size, char = '0') {
  var s = num + '';
  while (s.length < size) s = char + s;
  return s;
}

function randomInt(max) {
  return Math.floor(Math.random() * max);
}

function randomIntByMinMax(min, max) {
  // min and max included
  return Math.floor(Math.random() * (max - min + 1) + min);
}

function convertStringToHex(inputText) {
  const bufferText = Buffer.from(inputText, 'utf8'); // or Buffer.from('hello world')
  return bufferText.toString('hex');
}

function isNotValidValue(value) {
  if (!value) {
    return true;
  }
  if (value === null) {
    return true;
  }
  return false;
}

function isValidValue(value) {
  return !isNotValidValue(value);
}
function isNotEmptyStringValue(stringValue) {
  if (isNotValidValue(stringValue)) {
    return false;
  }
  if ((stringValue + '').trim() === '') {
    return false;
  }
  if (stringValue.length === 0) {
    return false;
  }
  return true;
}

function isInvalidStringValue(stringValue) {
  const Joi = require('joi');
  return Joi.string().min(1).validate(stringValue) === null ? true : false;
}

function makeHashFromData(data) {
  const crypto = require('crypto');
  // Đảm bảo rằng thứ tự các thuộc tính của data luôn nhất quán khi chuyển đổi sang chuỗi JSON.
  if (typeof value === 'object') {
    data = JSON.stringify(data, Object.keys(data).sort());
  }

  // Đảm bảo luôn là chuỗi để hash
  data = tryStringify(data);

  // Xử lý hash
  const hashData = crypto
    .createHmac('sha256', 'ThisIsSecretKey')
    .update(data + '')
    .digest('hex');

  return hashData;
}

function checkingValidPlateNumber(plateNumber) {
  return !/[^A-Z0-9]/g.test(plateNumber);
}

function tryJsonParse(data) {
  if (typeof data !== 'string') {
    return data;
  }
  if (data) {
    try {
      return JSON.parse(data);
    } catch (error) {
      return data;
    }
  }
}

function tryStringify(data) {
  if (typeof data === 'string') {
    return data;
  }
  try {
    return JSON.stringify(data);
  } catch {
    return String(data);
  }
}

function getValidValueArray(constantData) {
  return Object.values(constantData);
}

async function executeBatchPromise(promiseList, batchSize = 30) {
  let _executingPromiseList = chunkArray(promiseList, batchSize);
  for (let i = 0; i < _executingPromiseList.length; i++) {
    await Promise.all(_executingPromiseList[i]);
  }
}

function getGeoInfoFromClientIP(clientIp) {
  const geoip = require('geoip-lite');
  const geoInfo = geoip.lookup(clientIp);
  return geoInfo;
}

function mapRegionToArea(region) {
  switch (region) {
    case 'HN':
      return 'Hà Nội';
    case 'DN':
      return 'Đà Nẵng';
    case 'SG':
      return 'Hồ Chí Minh';
    case '57':
      return 'Bình Dương';
    case '26':
      return 'Thừa Thiên - Huế';
    default:
      return null;
  }
}

function shuffleArrayRandom(array) {
  let currentIndex = array.length,
    randomIndex;

  // While there remain elements to shuffle.
  while (currentIndex != 0) {
    // Pick a remaining element.
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }

  return array;
}

function replaceCharactersToHide(str, charLength = 1) {
  if (!str || str.length <= 2) {
    return str;
  }
  const firstChar = str.slice(0, charLength);
  const lastChar = str.slice(str.length - charLength, str.length);
  const middleChars = str.slice(charLength, str.length - charLength);
  const replacedChars = middleChars.replace(/./g, '*');
  return firstChar + replacedChars + lastChar;
}

function convertStringToNumber(input) {
  // Kiểm tra và thay thế dấu phẩy bằng dấu chấm nếu input là chuỗi
  if (typeof input === 'string') {
    input = input.trim();
    input = input.replace(',', '.');
  }

  // Chuyển đổi input thành số
  let number = Number(input);

  return number;
}

function hideEmail(email) {
  if (!isNotEmptyStringValue(email)) {
    return '';
  }
  const [name, domain] = email.split('@');
  const hiddenName = name.slice(0, -3).replace(/./g, '*') + name.slice(-3);
  return `${hiddenName}@${domain}`;
}

function hidePhoneNumber(phoneNumber) {
  if (!isNotEmptyStringValue(phoneNumber)) {
    return '';
  }
  return phoneNumber.slice(0, -3).replace(/./g, '*') + phoneNumber.slice(-3);
}

async function sleepWaitForSeconds(numberOfSeconds) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      return resolve(1);
    }, 1000 * numberOfSeconds);
  });
}

function randomIntByMinMax(min, max) {
  // min and max included
  return Math.floor(Math.random() * (max - min + 1) + min);
}

function normalizePhoneNumber(phone) {
  if (!isNotEmptyStringValue(phone)) return null;

  // Loại bỏ tất cả ký tự không phải số
  let cleaned = phone.replace(/[^0-9]/g, '');

  // Nếu số bắt đầu bằng 84, thay thế bằng 0
  if (cleaned.startsWith('84')) {
    cleaned = '0' + cleaned.slice(2);
  }

  // Kiểm tra độ dài hợp lệ (10 hoặc 11 chữ số, với đầu số cố định có thể có 11 số)
  if (cleaned.length === 10 || cleaned.length === 11) {
    return cleaned;
  }

  return null; // Trả về null nếu không hợp lệ
}

function convertPlateColorNumberToText(plateColorNumber) {
  switch (plateColorNumber) {
    case LICENSE_PLATE_COLOR.WHITE:
      return VEHICLE_PLATE_TYPE.WHITE;
    case LICENSE_PLATE_COLOR.RED:
      return VEHICLE_PLATE_TYPE.RED;
    case LICENSE_PLATE_COLOR.BLUE:
      return VEHICLE_PLATE_TYPE.BLUE;
    case LICENSE_PLATE_COLOR.YELLOW:
      return VEHICLE_PLATE_TYPE.YELLOW;
    default:
      return VEHICLE_PLATE_TYPE.WHITE;
  }
}

// templateData = removeCharactersFromFields(object, ['.'], ['vehiclePlateNumber', 'customerPlateNumber']);
function removeCharactersFromFields(obj, charactersToRemove, specificKeys = null) {
  const result = { ...obj };
  const pattern = new RegExp(`[${charactersToRemove.join('').replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}]`, 'g');

  for (const key in result) {
    if (
      result.hasOwnProperty(key) &&
      typeof result[key] === 'string' &&
      (specificKeys === null || specificKeys.includes(key))
    ) {
      result[key] = result[key].replace(pattern, '');
    }
  }

  return result;
}

// Bỏ xuống dòng của đoạn văn
function removeLineBreaks(text) {
  return text
    .replace(/[\n\r]+/g, ' ')       // Xóa xuống dòng
    .replace(/\s{2,}/g, ' ')        // Gộp khoảng trắng thừa
    .replace(/>\s+</g, '><')        // Xóa khoảng trắng giữa các thẻ
    .trim();
}

function formatNoteLines(lines) {
  return Array.isArray(lines)
    ? lines
      .map(line => (typeof line === 'string' ? line.trim() : ''))
      .filter(Boolean)
      .join('\n')
    : '';
}

const normalizeToDateDisplayFormat = (input) => {
  const DATE_FORMATS = [
    'DD/MM/YYYY',
    'YYYY/MM/DD',
    'MM/DD/YYYY',
    'YYYYMMDD',
    'DD-MM-YYYY',
    'YYYY-MM-DD',
    'MM-DD-YYYY',
    'DD.MM.YYYY',
    'YYYY.MM.DD',
    'MM.DD.YYYY',
    'DDMMYYYY',
    'MMDDYYYY',
    'YYYYDDMM',
  ];
  if (typeof input !== 'string') return null;

  const cleanedInput = input.trim();
  if (!cleanedInput) return null;

  const momentObj = DATE_FORMATS
    .map(format => moment(cleanedInput, format, true))
    .find(m => m.isValid());

  return momentObj ? momentObj.format(DATE_DISPLAY_FORMAT) : null;
};

function convertNumberToVietnameseWords(number) {
  const ChuSo = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
  const Tien = ["", "nghìn", "triệu", "tỷ", "nghìn tỷ", "triệu tỷ", "tỷ tỷ"];

  function DocSo3ChuSo(baso) {
    let tram, chuc, donvi;
    let KetQua = "";
    tram = Math.floor(baso / 100);
    chuc = Math.floor((baso % 100) / 10);
    donvi = baso % 10;

    if (tram > 0 || chuc > 0 || donvi > 0) {
      if (tram > 0) {
        KetQua += ChuSo[tram] + " trăm";
        if (chuc === 0 && donvi > 0) KetQua += " linh";
      }

      if (chuc > 0 && chuc !== 1) {
        KetQua += " " + ChuSo[chuc] + " mươi";
        if (donvi === 1) KetQua += " mốt";
      } else if (chuc === 1) {
        KetQua += " mười";
        if (donvi === 1) KetQua += " một";
      }

      if (chuc !== 0 && chuc !== 1 && donvi === 5) {
        KetQua += " lăm";
      } else if (donvi > 0 && !(chuc === 1 && donvi === 1) && !(chuc !== 0 && chuc !== 1 && donvi === 5)) {
        KetQua += " " + ChuSo[donvi];
      }
    }

    return KetQua;
  }

  function DocTienBangChu(SoTien) {
    if (SoTien === 0) return "Không đồng";

    let i = 0;
    let S = "";
    let so = SoTien;
    let tmp = [];

    while (so > 0) {
      tmp.push(so % 1000);
      so = Math.floor(so / 1000);
    }

    for (let j = tmp.length - 1; j >= 0; j--) {
      if (tmp[j] !== 0) {
        S += DocSo3ChuSo(tmp[j]) + " " + Tien[j] + " ";
      }
    }

    S = S.replace(/\s+/g, " ").trim();
    S = S.charAt(0).toUpperCase() + S.slice(1) + " đồng.";
    return S;
  }

  return DocTienBangChu(number);
}

function jsonToQueryString(params) {
  return Object.entries(params)
    .map(([key, val]) => `${encodeURIComponent(key)}=${encodeURIComponent(val)}`)
    .join('&');
}

function normalizePlateNumber(plate) {
  // Loại bỏ tất cả các ký tự đặc biệt, trừ chữ số và chữ cái (hoa và thường) và Đ/đ
  let plateNumber = plate.toUpperCase().replace(/[^A-Z0-9Đ]/g, '').trim();
  return plateNumber;
}

module.exports = {
  jsonToQueryString,
  convertToUrlParamsFormat,
  nonAccentVietnamese,
  replaceCharactersToHide,
  replaceAll,
  removeSpecialChars,
  convertToURLFormat,
  randomInt,
  randomIntByMinMax,
  chunkArray,
  executeBatchPromise,
  FormatDate,
  getValidValueArray,
  padLeadingZeros,
  convertToURIFormat,
  isNotEmptyStringValue,
  isNotValidValue,
  isValidValue,
  isInvalidStringValue,
  makeHashFromData,
  checkingValidPlateNumber,
  tryJsonParse,
  tryStringify,
  getGeoInfoFromClientIP,
  mapRegionToArea,
  shuffleArrayRandom,
  sleepWaitForSeconds,
  convertStringToNumber,
  hideEmail,
  hidePhoneNumber,
  getProvinceFromBSX,
  normalizePhoneNumber,
  convertPlateColorNumberToText,
  removeCharactersFromFields,
  removeLineBreaks,
  formatNoteLines,
  normalizeToDateDisplayFormat,
  getCityFromBSX,
  convertNumberToVietnameseWords,
  normalizePlateNumber,
};
