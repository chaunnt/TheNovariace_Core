// middleware.js
const { isNotEmptyStringValue } = require('../API/ApiUtils/utilFunctions');
const { reportToTelegram } = require('../ThirdParty/TelegramBot/TelegramBotFunctions');
const jwt = require('jsonwebtoken'); // nếu dùng JWT, cần cài
const crypto = require('crypto');
const axios = require('axios');
require('dotenv').config();

// --- Hàm hiện có ---
function responseMiddleware(req, res, next) {
  const originalJson = res.json;
  res.json = function (data) {
    if (data && data.error) {
      res.status(500);
      originalJson.call(this, { success: false, error: data.error });
    } else {
      res.status(200);
      originalJson.call(this, { success: true, data: data });
    }
  };
  next();
}

function checkSystemApiKey(req, res, next) {
  const _apiKeyHeader = req.headers['apikey'];
  const _apiKeyQuery = req.query['apikey'];
  const _apikey = _apiKeyHeader || _apiKeyQuery;
  if (!_apikey || _apikey !== process.env.SYSTEM_API_KEY) {
    return res.status(403).json({ success: false, error: 'Invalid system-api-key' });
  }
  next();
}

function ipWhitelistMiddleware(req, res, next) {
  if (process.env.NODE_ENV !== 'production') {
    return next(); // Bỏ qua kiểm tra IP trong môi trường dev
  }
  const whitelist = isNotEmptyStringValue(process.env.WHITELIST_IPS) ? process.env.WHITELIST_IPS : '124.158.12.*';
  const whitelistArr = whitelist.split(';').map(ip => ip.trim());
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.connection.remoteAddress;

  const isAllowed = whitelistArr.some(ipPattern => {
    if (ipPattern.endsWith('.*')) {
      // Khớp theo ranh giới octet: '124.158.12.*' không được khớp '124.158.120.5'
      const prefix = ipPattern.slice(0, -1);
      return clientIp.startsWith(prefix);
    }
    return clientIp === ipPattern;
  });

  if (!isAllowed) {
    const msg = [
      `DANGER!!! Someone from ${clientIp} is not in whitelist`,
      `  Method: ${req.method}`,
      `  URL: ${req.originalUrl || req.url}`,
      `  User-Agent: ${req.headers['user-agent'] || 'unknown'}`,
      `  Referer: ${req.headers['referer'] || 'none'}`,
      `  Time: ${new Date().toISOString()}`,
    ].join('\n');
    reportToTelegram(msg);
    console.error(`IP ${clientIp} is not in whitelist`);
    return res.status(403).json({ success: false, error: 'IP not allowed' });
  }
  next();
}

// --- Hàm xác thực mới ---

// Xác thực JWT token (giả định dùng Bearer token)
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ success: false, error: 'No authorization header' });
  }
  const token = authHeader.split(' ')[1]; // "Bearer <token>"
  if (!token) {
    return res.status(401).json({ success: false, error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // gắn thông tin user vào request
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }
}

// Xác thực token và kiểm tra quyền staff
function verifyStaffToken(req, res, next) {
  verifyToken(req, res, (err) => {
    if (err) return next(err); // sẽ không chạy vì verifyToken đã trả về lỗi
    // Giả sử role được lưu trong req.user.role
    if (req.user && req.user.role === 'staff') {
      next();
    } else {
      res.status(403).json({ success: false, error: 'Staff role required' });
    }
  });
}

// Xác thực bằng API Key hoặc token của advance user
function verifyApiKeyOrAdvanceUserToken(req, res, next) {
  const _apiKeyHeader = req.headers['apikey'];
  const _apiKeyQuery = req.query['apikey'];
  const _apikey = _apiKeyHeader || _apiKeyQuery;
  if (_apikey && _apikey === process.env.ADVANCE_API_KEY) {
    return next();
  }
  // Nếu không có API key hợp lệ, thử token
  verifyToken(req, res, (err) => {
    if (err) {
      // Nếu verifyToken thất bại, trả lỗi 401
      return res.status(401).json({ success: false, error: 'Invalid token or apiKey' });
    }
    // Kiểm tra role advance user
    if (req.user && req.user.role === 'advance') {
      next();
    } else {
      res.status(403).json({ success: false, error: 'Advance user required' });
    }
  });
}

// Mang từ repo DichVuCong_GPTAgent_Backend (config/middleware.js), giữ nguyên logic.
// Xác thực partner API key qua TTDK (trung tâm quản lý key - mô hình KMS).
// Kết quả hợp lệ được cache ngắn để không gọi TTDK ở mọi request; TTDK lỗi thì chặn (fail closed).
const PARTNER_KEY_CHECK_PATH = '/SystemApiKey/partner/checkApiKey';
const PARTNER_KEY_HOST_ENV = 'TTDK_KMS_API_HOST';
const PARTNER_KEY_VALID_CACHE_MS = 5 * 60 * 1000;
const PARTNER_KEY_INVALID_CACHE_MS = 30 * 1000;
const PARTNER_KEY_CHECK_TIMEOUT_MS = 10000;
const PARTNER_KEY_MAX_LENGTH = 2048;
const PARTNER_KEY_CACHE_MAX_SIZE = 5000;
const PARTNER_KEY_SUCCESS_STATUS = 200;
const PARTNER_KEY_ERRORS = {
  INVALID_PARTNER_API_KEY: 'INVALID_PARTNER_API_KEY',
  PARTNER_KEY_SERVICE_UNAVAILABLE: 'PARTNER_KEY_SERVICE_UNAVAILABLE',
};
const partnerKeyCache = new Map();

function _partnerKeyCacheId(apikey) {
  return crypto.createHash('sha256').update(apikey).digest('hex');
}

function _getCachedPartnerKey(cacheId) {
  const cached = partnerKeyCache.get(cacheId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached;
  }
  partnerKeyCache.delete(cacheId);
  return null;
}

function _setCachedPartnerKey(cacheId, isValid, partner) {
  if (partnerKeyCache.size >= PARTNER_KEY_CACHE_MAX_SIZE) {
    partnerKeyCache.delete(partnerKeyCache.keys().next().value);
  }
  const ttl = isValid ? PARTNER_KEY_VALID_CACHE_MS : PARTNER_KEY_INVALID_CACHE_MS;
  partnerKeyCache.set(cacheId, { isValid: isValid, partner: partner, expiresAt: Date.now() + ttl });
}

async function _checkPartnerKeyWithTTDK(apikey) {
  const response = await axios.post(`${process.env[PARTNER_KEY_HOST_ENV].replace(/\/+$/, '')}${PARTNER_KEY_CHECK_PATH}`, {}, {
    headers: { apikey: apikey },
    timeout: PARTNER_KEY_CHECK_TIMEOUT_MS,
    maxRedirects: 0,
    validateStatus: function () {
      return true;
    },
  });
  if (response.status >= 500) {
    throw new Error(PARTNER_KEY_ERRORS.PARTNER_KEY_SERVICE_UNAVAILABLE);
  }
  const isValid = response.status === PARTNER_KEY_SUCCESS_STATUS && response.data?.statusCode === PARTNER_KEY_SUCCESS_STATUS;
  return { isValid: isValid, partner: isValid ? response.data.data : undefined };
}

async function verifyPartnerApiKey(req, res, next) {
  const _apikey = req.headers['apikey'] || req.query['apikey'];
  if (typeof _apikey !== 'string' || _apikey.length === 0 || _apikey.length > PARTNER_KEY_MAX_LENGTH) {
    return res.status(403).json({ success: false, error: PARTNER_KEY_ERRORS.INVALID_PARTNER_API_KEY });
  }
  if (!isNotEmptyStringValue(process.env[PARTNER_KEY_HOST_ENV])) {
    console.error(`[verifyPartnerApiKey] Missing env ${PARTNER_KEY_HOST_ENV}`);
    return res.status(503).json({ success: false, error: PARTNER_KEY_ERRORS.PARTNER_KEY_SERVICE_UNAVAILABLE });
  }
  const cacheId = _partnerKeyCacheId(_apikey);
  let result = _getCachedPartnerKey(cacheId);
  if (!result) {
    try {
      result = await _checkPartnerKeyWithTTDK(_apikey);
    } catch (error) {
      console.error(`[verifyPartnerApiKey] TTDK check failed: ${error.message}`);
      return res.status(503).json({ success: false, error: PARTNER_KEY_ERRORS.PARTNER_KEY_SERVICE_UNAVAILABLE });
    }
    _setCachedPartnerKey(cacheId, result.isValid, result.partner);
  }
  if (!result.isValid) {
    return res.status(403).json({ success: false, error: PARTNER_KEY_ERRORS.INVALID_PARTNER_API_KEY });
  }
  req.currentPartner = result.partner;
  return next();
}

module.exports = {
  ipWhitelistMiddleware,
  verifyPartnerApiKey,
  responseMiddleware,
  checkSystemApiKey,
  verifyToken,
  verifyStaffToken,
  verifyApiKeyOrAdvanceUserToken
};