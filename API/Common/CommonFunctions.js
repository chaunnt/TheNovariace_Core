/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

/**
 * Created by A on 7/18/17.
 */
'use strict';
const requestIP = require('request-ip');
const nodeCache = require('node-cache');
const isIp = require('is-ip');
require('dotenv').config();

let RedisInstance;
if (process.env.REDIS_ENABLE * 1 === 1) {
  RedisInstance = require('../../ThirdParty/Redis/RedisInstance');
}

const token = require('../ApiUtils/token');
const AppUsersResourceAccess = require('../AppUsers/resourceAccess/AppUsersResourceAccess');
const StaffResourceAccess = require('../Staff/resourceAccess/StaffResourceAccess');
const AppUserRoleResourceAccess = require('../AppUserRole/resourceAccess/AppUserRoleResourceAccess');
const AppUserLockIpResourceAccess = require('../AppUsers/resourceAccess/AppUserLockIpResourceAccess');

const { getListLockIp } = require('../AppUsers/data/lockIpAddress');
const { NORMAL_USER_ROLE, STATION_ADMIN_ROLE } = require('../AppUserRole/AppUserRoleConstant');
const errorCodes = require('./route/response').errorCodes;
const { APIKEY_ERROR } = require('../SystemApiKey/SystemApiKeyConstants');

const BusinessAPITrackingFunctions = require('../BusinessAPITracking/BusinessAPITrackingFunctions');
const ApiQuotaConfigFunction = require('../ApiQuotaConfig/ApiQuotaConfigFunction');
const SystemApiKeyFunction = require('../SystemApiKey/SystemApiKeyFunction');
const {
  reportToTelegram,
  reportInfoToTelegram,
  reportWarningToTelegram,
  reportErrorToTelegram,
} = require('../../ThirdParty/TelegramBot/TelegramBotFunctions');
const { isInvalidStringValue, isNotEmptyStringValue, tryStringify, tryJsonParse } = require('../ApiUtils/utilFunctions');
const SystemStatus = require('../Maintain/MaintainFunctions').systemStatus;

const TIME_FRAME_IN_S = 10;
const TIME_FRAME_IN_MS = TIME_FRAME_IN_S * 1000;
const MS_TO_S = 1 / 1000;
const RPS_LIMIT = 20;
let BLACKLIST_IP = [];

function pickHeaders(headers = {}) {
  const forwardedFor = headers['x-forwarded-for'];

  const picked = {
    ...(headers['content-type'] && { 'content-type': headers['content-type'] }),
    ...(headers['authorization'] && { 'authorization': headers['authorization'] }),
    ...(headers['x-real-ip'] && { 'x-real-ip': headers['x-real-ip'] }),
    ...(headers['x-request-id'] && { 'x-request-id': headers['x-request-id'] }),
    ...(headers['x-api-key'] && { 'x-api-key': headers['x-api-key'] }),
    ...(headers['user-agent'] && { 'user-agent': headers['user-agent'] }),
    ...(headers['origin'] && { 'origin': headers['origin'] }),
    ...(forwardedFor && { 'x-forwarded-for': forwardedFor.split(',')[0].trim() }),
  };

  return Object.keys(picked).length ? JSON.stringify(picked) : null;
}

async function isIpBlocked(ip) {

  try {
    const redisKey = 'BLOCK_IP_LIST';

    // Nếu bật Redis cache
    if (process.env.REDIS_ENABLE * 1 === 1) {
      // Lấy dữ liệu cache
      const cacheData = await RedisInstance.getJson(redisKey);

      if (cacheData && Array.isArray(cacheData)) {
        BLACKLIST_IP = cacheData;
      } else {
        // Lấy mới từ DB
        const blockIPs = await AppUserLockIpResourceAccess.find({ isDeleted: 0 });

        // Lưu vào Redis không hết hạn (expire = 1 tuần)
        await RedisInstance.setWithExpire(redisKey, tryStringify(blockIPs), 3600 * 24 * 7);

        BLACKLIST_IP = blockIPs;
      }
    } else {
      // Nếu Redis tắt thì lấy trực tiếp từ DB
      BLACKLIST_IP = await AppUserLockIpResourceAccess.find({ isDeleted: 0 });
    }

    // Kiểm tra IP có nằm trong danh sách blacklist hay không
    return BLACKLIST_IP.some(item => item.ipAddress === ip && !item.isHidden && !item.isDeleted);

  } catch (err) {
    return false; // Trả về false nếu có lỗi
  }
}

const IPCache = new nodeCache({ stdTTL: TIME_FRAME_IN_S, deleteOnExpire: false, checkperiod: TIME_FRAME_IN_S });
const updateCacheIP = (ip, ttl = (IPCache.getTtl(ip) - Date.now()) * MS_TO_S || TIME_FRAME_IN_S) => {
  let IPArray = IPCache.get(ip) || [];
  IPArray.push(new Date());
  IPCache.set(ip, IPArray, ttl);
};

const apiKeyList = {
  ZALO_MINI_APP: '7f46fd43-5ebd-47eb-b368-c583313d12ef',
  KGO_MINI_APP: 'da78df6c-b7ce-4408-af8b-7e0183a2e75d',
  VUCAR_MINI_APP: 'd6cc772f-2113-4580-aef8-df24d36c1f45',
  ANVUI_MINI_APP: '36f7a6d9-a3a7-4e7d-bc18-e2a314ba55a4',
  VTGO_MINI_APP: '06641c91-d30d-4934-bb5d-80cd2ae71b21',
  MOMO_MINI_APP: '2898a2a7-bdde-414a-8ef8-272328be6c82',
  MCI_MINI_APP: '8badb9c3-dcd5-4a09-a9f0-7b7800c42a4c',
  VNPAY_MINI_APP: '375437ea-5ce4-4ef8-b2e8-ce3b03f04679',
  VIETTEL_PAY_MINI_APP: 'efd960c6-dd40-433f-9841-fc8e2b52f0d5',
  BUTL_MINI_APP: '869e5f91-85ff-442a-9bdd-47895334199b',
};

async function verifyPartnerApiKey(request, reply) {
  return new Promise(async function (resolve) {
    let _apiKeyHeaders = request?.headers?.apikey || request?.headers?.apiKey;
    let _apiKeyParam = request?.query?.apikey || request?.query?.apiKey;
    const fullUrl = request?.url?.href;

    let _apiKey = '';
    if (_apiKeyHeaders) {
      _apiKey = _apiKeyHeaders;
    } else if (_apiKeyParam) {
      _apiKey = _apiKeyParam;
    }

    // !!FEATURE 20230221 Tracking hacker IPs
    //store IP & last login
    const requestIp = require('request-ip');
    const clientIp = requestIp.getClientIp(request);

    // Chặn IP
    const isBlockIP = await isIpBlocked(clientIp);
    if (isBlockIP) {
      reportWarningToTelegram(`!! Block IP ${clientIp} using wrong apikey ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    // Kiểm tra apikey hợp lệ
    let validApikey = await SystemApiKeyFunction.checkValidApiKey(_apiKey);

    if (!validApikey.isValid) {
      reportWarningToTelegram(`Someone ${clientIp} using wrong apikey ${validApikey?.apiKey?.apiKeyName} ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[429]).code(429).takeover();
      return;
    }

    // Kiểm tra quota hợp lệ
    const validQuota = await ApiQuotaConfigFunction.validateQuotaApi({
      apiKey: _apiKey,
      stationsId: validApikey.apiKey.stationsId,
      requestUrl: fullUrl,
      requestHost: `${request.headers['x-forwarded-proto']}://${request.headers.host}`
    });

    if (!validQuota.isValidConfig) {
      reportWarningToTelegram(`Someone ${clientIp}  using wrong apikey quota exceeded ${validApikey.apiKey.apiKeyName} ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[429]).code(429).takeover();
      return;
    }

    if (getListLockIp().includes(clientIp)) {
      reportWarningToTelegram(`Blocked ip ${clientIp} try to request !`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    //append current user to request
    let currentPartner = {
      ...validApikey.apiKey,
      partnerName: validApikey.apiKey.apiKeyName,
    };
    request.currentPartner = currentPartner;

    resolve('ok');
  }).then(function () {
    reply('pre-handler done');
  });
}

async function verifyApiKeyOrAdvanceUserToken(request, reply) {
  return new Promise(async (resolve) => {
    const requestIp = require('request-ip');
    const clientIp = requestIp.getClientIp(request);
    const fullUrl = `${request.headers['x-forwarded-proto'] || request.server?.info?.protocol}://${request.info?.host || request.headers.host}${request.url.pathname}${request.url.search || ''}`;
    // Chặn IP
    const isBlockIP = await isIpBlocked(clientIp);
    if (isBlockIP) {
      reportWarningToTelegram(`Block IP ${clientIp} using wrong apikey ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    const _apiKey = request?.headers?.apikey || request?.headers?.apiKey || request?.query?.apikey || request?.query?.apiKey;
    const requestToken = request.headers.authorization;
    let partnerOk = false;
    let userOk = false;

    // Hệ thống bảo trì
    if (SystemStatus.all === false) {
      console.error(`❌ System under maintenance`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    // ❌ Block IP
    if (getListLockIp().includes(clientIp)) {
      reportWarningToTelegram(`Blocked IP ${clientIp} tried to access ${fullUrl}`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    // ✅ Check API Key
    if (_apiKey) {
      const validApikey = await SystemApiKeyFunction.checkValidApiKey(_apiKey);
      let isNoFee = true;

      if (validApikey.isValid) { // api key hợp lệ
        // Kiểm tra quota hợp lệ
        const validQuota = await ApiQuotaConfigFunction.validateQuotaApi({
          apiKey: _apiKey,
          stationsId: validApikey.apiKey.stationsId,
          requestUrl: request?.url?.href,
          requestHost: `${request.headers['x-forwarded-proto']}://${request.headers.host}`
        });
        if (!validQuota.isValidConfig) {
          reportWarningToTelegram(`Someone ${clientIp} using wrong apikey quota exceeded ${validApikey.apiKey.apiKeyName} ${_apiKey} with url ${fullUrl}!`);
          reply.response(errorCodes[429]).code(429).takeover();
          return;
        }

        // Gán trạng thái tính phí của api
        isNoFee = validQuota.isNoFee;

        // Đính kèm thông tin cho req
        const partnerData = {
          ...validApikey.apiKey,
          partnerName: validApikey.apiKey.apiKeyName,
          stationId: validApikey.apiKey.stationsId,
        };
        request.currentPartner = partnerData;
        request.currentUser = partnerData;
        partnerOk = true;
      }

      // api key không hợp lệ
      if (!validApikey?.isValid) {
        const { errorCode, message, apiKey } = validApikey;

        const apiKeyErrorCode = validApikey.errorCode === APIKEY_ERROR.APIKEY_QUOTA_EXCEEDED ? 429 : 401;
        const shouldReport =
          !isNoFee || // Có tính phí
          ['APIKEY_IS_EMPTY', 'APIKEY_NOT_EXISTED'].includes(errorCode); // Lỗi apikey nghiêm trọng

        if (shouldReport) {
          reportWarningToTelegram(`Wrong API key >> ${message} >> ${apiKey?.apiKeyName || 'UNKNOWN'} >> "${_apiKey}" from ${clientIp} at ${fullUrl}`);
          reply.response(errorCodes[apiKeyErrorCode]).code(apiKeyErrorCode).takeover();
          return;
        }
      }
    }

    // ✅ Check Token
    if (requestToken) {
      const result = token.decodeToken(requestToken);

      // Gán thông tin cần thiết cho req
      if (result) {

        // Tạo config api
        await ApiQuotaConfigFunction.validateQuotaApi({
          stationsId: result?.stationsId,
          requestUrl: request?.url?.href,
          requestHost: `${request.headers['x-forwarded-proto']}://${request.headers.host}`
        });

        // Trường hợp appUser
        if (result.appUserId) {
          const currentUser = await AppUsersResourceAccess.findById(result.appUserId);
          if (currentUser && currentUser?.active) {
            request.currentUser = currentUser;
            userOk = true;

            if (
              isInvalidStringValue(currentUser.userIpAddress) ||
              currentUser.userIpAddress !== clientIp
            ) {
              await AppUsersResourceAccess.updateById(result.appUserId, {
                userIpAddress: clientIp,
              });
            }

            // Giới hạn tần suất với user bình thường
            if (
              process.env.NODE_ENV === 'production' &&
              currentUser.appUserRoleId === NORMAL_USER_ROLE
            ) {
              const _info = `${currentUser.appUserId}-${currentUser.phoneNumber || ''}`;

              updateCacheIP(clientIp);
              const IPArray = IPCache.get(clientIp);
              if (IPArray.length > 1) {
                const rps = IPArray.length / ((IPArray[IPArray.length - 1] - IPArray[0]) * MS_TO_S);
                if (rps > RPS_LIMIT) {
                  reportWarningToTelegram(`Client IP ${clientIp} ${_info} hitting RPS_LIMIT`);
                  reply.response(errorCodes[505]).code(505).takeover();
                  return;
                }
              }

              updateCacheIP(`HOUR_${clientIp}`, 3600);
              const hourly = IPCache.get(`HOUR_${clientIp}`);
              if (hourly?.length > 3600) {
                reportWarningToTelegram(`Client IP ${clientIp} ${_info} hitting HOURLY_LIMIT`);
                reply.response(errorCodes[505]).code(505).takeover();
                return;
              }

              updateCacheIP(`DAY_${clientIp}`, 3600 * 5);
              const daily = IPCache.get(`DAY_${clientIp}`);
              if (daily?.length > 18000) {
                reportWarningToTelegram(`Client IP ${clientIp} ${_info} hitting DAILY_LIMIT`);
                reply.response(errorCodes[505]).code(505).takeover();
                return;
              }
            }
          }
        }

        // Trường hợp staff
        else if (result.staffId) {
          const currentStaff = await StaffResourceAccess.findById(result.staffId);
          if (currentStaff && currentStaff.active) {
            await StaffResourceAccess.updateById(result.staffId, {
              ipAddress: clientIp,
            });

            request.currentUser = currentStaff;
            userOk = true;
          }
        }
      } else {
        reportWarningToTelegram(`Invalid token from ${clientIp}: ${requestToken}`);
      }

      // Người dùng không hợp lệ 
      if (!request?.currentUser?.appUserId || request?.currentUser?.appUserId < 1) {
        console.error('❌ Invalid appUserId for staff');
        reply.response(errorCodes[505]).code(505).takeover();
        return;
      }

      // Không phải role nhân viên trạm
      if (!request?.currentUser?.appUserRoleId || request?.currentUser?.appUserRoleId < STATION_ADMIN_ROLE) {
        console.error('❌ Invalid staff role');
        reply.response(errorCodes[505]).code(505).takeover();
        return;
      }
    }

    // ❌ Nếu không có cả partner lẫn user hợp lệ
    if (!partnerOk && !userOk) {
      console.error(`❌ Authentication failed from ${clientIp}`);
      reply.response(errorCodes[401]).code(401).takeover();
      return;
    }

    // 🟢 Insert tracking log
    const isProd = process.env.NODE_ENV === 'production';
    if (isProd) {
      const trackingId = await BusinessAPITrackingFunctions.insertTracking({
        url: fullUrl,
        cleanUrl: ApiQuotaConfigFunction.getCleanUrl(request?.url?.href),
        headers: tryStringify(pickHeaders(request.headers)) || null,
        body: tryStringify(request.payload) || null,
        query: tryStringify(request.query) || null,
        apiKey: _apiKey || null,
        stationsId: request.currentPartner?.stationsId ?? request.currentUser?.stationsId ?? null,
      });

      // 🟢 Gắn tracking ID vào request
      request.trackingRequestId = trackingId;
    }

    resolve('ok');
  }).then(() => {
    reply('pre-handler done');
  });
}

async function verifySystemApiKey(request, reply) {
  return new Promise(async function (resolve) {
    let _apiKeyHeaders = request.headers.apikey;
    let _apiKeyParam = request.query.apikey;
    const fullUrl = request?.url?.href;
    console.log(_apiKeyHeaders)
    console.log(_apiKeyParam)
    let _apiKey = '';
    if (_apiKeyHeaders) {
      _apiKey = _apiKeyHeaders;
    } else if (_apiKeyParam) {
      _apiKey = _apiKeyParam;
    }

    // !!FEATURE 20230221 Tracking hacker IPs
    //store IP & last login
    const requestIp = require('request-ip');
    const clientIp = requestIp.getClientIp(request);

    // Chặn IP
    const isBlockIP = await isIpBlocked(clientIp);
    if (isBlockIP) {
      reportWarningToTelegram(`Block IP ${clientIp} using wrong apikey ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    // Kiểm tra apikey hợp lệ
    let validApikey = isNotEmptyStringValue(process.env.SYSTEM_API_KEY) && _apiKey === process.env.SYSTEM_API_KEY;

    if (!validApikey) {
      reportWarningToTelegram(`Someone ${clientIp}  using wrong apikey ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (getListLockIp().includes(clientIp)) {
      reportWarningToTelegram(`Blocked ip ${clientIp} try to request api criminal VR !`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    resolve('ok');
  }).then(function () {
    reply('pre-handler done');
  });
}

async function verifyToken(request, reply) {
  return new Promise(async function (resolve) {
    let requestToken = request.headers.authorization;

    if (!requestToken) {
      console.error(`token is empty`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    // !!FEATURE 20230221 Tracking hacker IPs
    //store IP & last login
    const requestIp = require('request-ip');
    const clientIp = requestIp.getClientIp(request);

    // Chặn IP
    const isBlockIP = await isIpBlocked(clientIp);
    if (isBlockIP) {
      reportWarningToTelegram(`Block IP ${clientIp} using wrong apikey ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    let result = token.decodeToken(requestToken);

    if (getListLockIp().includes(clientIp)) {
      reportWarningToTelegram(`Blocked ip ${clientIp} try to request !`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    //invalid token
    if (result === undefined) {
      console.error(`invalid token`);
      reportWarningToTelegram(`Someone using invalid token from ${clientIp} : ${requestToken}`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    //append current user to request
    request.currentUser = result;

    //khoa lai IP, gioi han rate limit tren moi truong production
    //khong khoa IP doi voi nhan vien trung tam
    console.info(`verifyToken ${clientIp} - ${request.currentUser.appUserId}`);
    if (process.env.NODE_ENV === 'production' && request.currentUser.appUserRoleId === NORMAL_USER_ROLE) {
      const _currentUserInfo = `${request.currentUser.appUserId ? request.currentUser.appUserId : ''} - ${request.currentUser.phoneNumber ? request.currentUser.phoneNumber : ''
        }`;
      if (process.env.ENABLE_TRACK && process.env.ENABLE_TRACK * 1 === 1) {
        console.info(`111${clientIp} - ${request.currentUser.appUserId}`);
      }
      updateCacheIP(clientIp);
      const IPArray = IPCache.get(clientIp);
      if (IPArray.length > 1) {
        const rps = IPArray.length / ((IPArray[IPArray.length - 1] - IPArray[0]) * MS_TO_S);
        if (rps > RPS_LIMIT) {
          console.warn(`${clientIp} ${_currentUserInfo} hitting RPS_LIMIT`);
          reportWarningToTelegram(`Client IP ${clientIp} ${_currentUserInfo} hitting RPS_LIMIT`);
          return reply.response(errorCodes[505]).code(505).takeover();
        }
      }

      updateCacheIP(`HOUR_${clientIp}`, 3600);
      const IPHourArray = IPCache.get(`HOUR_${clientIp}`);
      const REQUEST_LIMIT_PER_HOUR = 3600;
      if (IPHourArray && IPHourArray.length > REQUEST_LIMIT_PER_HOUR) {
        console.warn(`${clientIp} ${_currentUserInfo} hitting REQUEST_LIMIT_PER_HOUR`);
        reportWarningToTelegram(`Client IP ${clientIp} ${_currentUserInfo} hitting REQUEST_LIMIT_PER_HOUR`);
        return reply.response(errorCodes[505]).code(505).takeover();
      }

      updateCacheIP(`DAY_${clientIp}`, 3600 * 5);
      const REQUEST_LIMIT_PER_DAY = 3600 * 5;
      const IPDayArray = IPCache.get(`DAY_${clientIp}`);
      if (IPDayArray && IPDayArray.length > REQUEST_LIMIT_PER_DAY) {
        console.warn(`${clientIp} ${_currentUserInfo} hitting REQUEST_LIMIT_PER_DAY`);
        reportWarningToTelegram(`Client IP ${clientIp} ${_currentUserInfo} hitting REQUEST_LIMIT_PER_DAY`);
        return reply.response(errorCodes[505]).code(505).takeover();
      }
    }

    if (result === undefined || (result.appUserId && SystemStatus.all === false)) {
      console.error(`currentUser invalid || SystemStatus maintain`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (result.appUserId) {
      let currentUser = await AppUsersResourceAccess.findById(result.appUserId);

      // !!FEATURE 20230221 Tracking hacker IPs
      //store IP & last login
      if (currentUser && (isInvalidStringValue(currentUser.userIpAddress) || currentUser.userIpAddress !== clientIp)) {
        //TODO check performance later
        if (currentUser.username === '0343902960') {
          await AppUsersResourceAccess.updateById(result.appUserId, {
            userIpAddress: clientIp,
          });
        }
      }

      if (currentUser && currentUser.active) {
        request.currentUser = currentUser;
        resolve('ok');
      } else {
        console.error(`currentUser invalid || currentUser inactive`);
        reply.response(errorCodes[505]).code(505).takeover();
        return;
      }
    } else if (result.staffId) {
      let currentStaff = await StaffResourceAccess.findById(result.staffId);

      requestToken = requestToken.replace('Bearer ', '');

      // Tạm thời bỏ kiểm tra đăng nhập staff trên nhiều thiết bị
      // if (currentStaff && currentStaff.token && currentStaff.token !== requestToken) {
      //   console.error(`Duplicated staff login`);
      //   console.error(`currentStaff.token ${currentStaff.token}`);
      //   console.error(`requestToken ${requestToken}`);
      //   reply.response(errorCodes[505]).code(505).takeover();
      //   return;
      // }

      // !!FEATURE 20230221 Tracking hacker IPs
      //store IP & last login
      await StaffResourceAccess.updateById(result.staffId, {
        ipAddress: clientIp,
      });

      if (currentStaff && currentStaff.active) {
        request.currentUser = currentStaff;
        resolve('ok');
      } else {
        console.error(`currentStaff invalid || currentStaff inactive`);
        reply.response(errorCodes[505]).code(505).takeover();
        return;
      }
    }
    resolve('ok');
  }).then(function () {
    reply('pre-handler done');
  });
}

async function verifyTokenOrAllowEmpty(request, reply) {
  return new Promise(async function (resolve) {

    // !!FEATURE 20230221 Tracking hacker IPs
    //store IP & last login
    const requestIp = require('request-ip');
    const clientIp = requestIp.getClientIp(request);

    // Chặn IP
    const isBlockIP = await isIpBlocked(clientIp);
    if (isBlockIP) {
      reportWarningToTelegram(`Block IP ${clientIp} using wrong apikey ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    const auth = request?.headers?.authorization?.trim();
    if (auth && auth !== 'Bearer' && auth !== 'Bearer undefined' && auth !== 'Bearer null') {

      let result = token.decodeToken(request.headers.authorization);

      if (result === undefined || (result.appUserId && SystemStatus.all === false)) {
        reply.response(errorCodes[505]).code(505).takeover();
        return;
      }

      //append current user to request
      request.currentUser = result;

      if (result.appUserId) {
        let currentUser = await AppUsersResourceAccess.findById(result.appUserId);

        if (currentUser && currentUser.active) {
          request.currentUser = currentUser;
          resolve('ok');
        } else {
          console.error(`currentUser invalid || currentUser inactive`);
          reply.response(errorCodes[505]).code(505).takeover();
          return;
        }
      } else if (result.staffId) {
        let currentStaff = await StaffResourceAccess.findById(result.staffId);

        if (currentStaff && currentStaff.active) {
          request.currentUser = currentStaff;
          resolve('ok');
        } else {
          console.error(`currentStaff invalid || currentStaff inactive`);
          reply.response(errorCodes[505]).code(505).takeover();
          return;
        }
      }
    }

    resolve('ok');
  }).then(function () {
    reply('pre-handler done');
  });
}

async function verifyStaffToken(request, reply) {
  return new Promise(function (resolve) {
    let currentUser = request.currentUser;

    if (!currentUser || !currentUser.staffId || currentUser.staffId < 1) {
      console.error('do not have staffId or staff id is invalid');
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (!currentUser || !currentUser.roleId || currentUser.roleId < 1) {
      console.error('staff do not have suitable role');
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (!(currentUser.active * 1)) {
      console.error(`currentUser inactive`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    resolve('ok');
  }).then(function () {
    reply('pre-handler done');
  });
}

async function verifyAdvanceUserToken(request, reply) {
  return new Promise(function (resolve) {
    let currentUser = request.currentUser;

    if (!currentUser) {
      console.error('user data is invalid');
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (!currentUser.appUserId || currentUser.appUserId < 1) {
      console.error('do not have appUserId or appUserId is invalid');
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (!currentUser.appUserRoleId || currentUser.appUserRoleId < STATION_ADMIN_ROLE) {
      console.error('User have invalid role');
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    resolve('ok');
  }).then(function () {
    reply('pre-handler done');
  });
}
async function verifyAdminToken(request, reply) {
  return new Promise(function (resolve) {
    let currentUser = request.currentUser;

    if (!currentUser.staffId || currentUser.staffId < 1) {
      console.error('do not have staffId or staff id is invalid');
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (!currentUser.roleId || currentUser.roleId < 1) {
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    const ADMIN_ROLE = 1;
    if (currentUser.roleId !== ADMIN_ROLE) {
      //if it is agent, reject user
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (currentUser.roleId != 1) {
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }
    resolve('ok');
  }).then(function () {
    reply('pre-handler done');
  });
}
//verify token is belong to user or not
//to make sure they can not get info or update other user
async function verifyOwnerToken(request, reply) {
  return new Promise(function (resolve) {
    let currentUser = request.currentUser;
    let userId = request.payload.id;

    if (userId && currentUser.appUserId && userId !== currentUser.appUserId) {
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    resolve('ok');
  }).then(function () {
    reply('pre-handler done');
  });
}

async function verifyStationToken(request, reply) {
  new Promise(function (resolve) {
    let result = token.decodeToken(request.headers.authorization);
    //append current user to request
    request.currentUser = result;

    if (request.payload.stationsId === undefined || request.payload.stationsId !== result.stationsId) {
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }
    if (result === undefined || (result.appUserId && SystemStatus.all === false)) {
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    resolve('ok');
  }).then(function () {
    reply('pre-handler done');
  });
}

async function verifyPermission(permissionList, appUserRoleId) {
  if (appUserRoleId) {
    const userRole = await AppUserRoleResourceAccess.findById(appUserRoleId);
    if (userRole) {
      const userPermissions = userRole.permissions;
      const isHavePermission = permissionList.some(permission => userPermissions.includes(permission));
      return isHavePermission;
    }
  }
  return false;
}

// Kiểm ra quyền sử dụng các api VR
async function verifyApiKeyVR(request, reply) {
  return new Promise(async function (resolve) {
    const apikeyVR = process.env.SYSTEM_API_KEY;

    let _apiKeyHeaders = request.headers.apikey;
    let _apiKeyParam = request.query.apikey;
    const fullUrl = request?.url?.href;

    let _apiKey = '';
    if (_apiKeyHeaders) {
      _apiKey = _apiKeyHeaders;
    } else if (_apiKeyParam) {
      _apiKey = _apiKeyParam;
    }

    const requestIp = require('request-ip');
    const clientIp = requestIp.getClientIp(request);

    // Chặn IP
    const isBlockIP = await isIpBlocked(clientIp);
    if (isBlockIP) {
      reportWarningToTelegram(`Block IP ${clientIp} using wrong apikey ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (!isNotEmptyStringValue(_apiKey)) {
      reportWarningToTelegram(`Someone ${clientIp}  using wrong apikey criminal VR ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (_apiKey !== apikeyVR) {
      reportWarningToTelegram(`Someone ${clientIp}  using wrong apikey criminal VR ${_apiKey} with url ${fullUrl}!`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    if (getListLockIp().includes(clientIp)) {
      reportWarningToTelegram(`Blocked ip ${clientIp} try to request api criminal VR !`);
      reply.response(errorCodes[505]).code(505).takeover();
      return;
    }

    resolve('ok');
  }).then(function () {
    reply('pre-handler done');
  });
}

module.exports = {
  verifyToken,
  verifyAdvanceUserToken,
  verifyStaffToken,
  verifyOwnerToken,
  verifyStationToken,
  verifyTokenOrAllowEmpty,
  verifyAdminToken,
  verifyPermission,
  verifyPartnerApiKey,
  verifySystemApiKey,
  verifyApiKeyVR,
  verifyApiKeyOrAdvanceUserToken,
};
