// middleware.js
const { isNotEmptyStringValue } = require('../API/ApiUtils/utilFunctions');
const { reportToTelegram } = require('../ThirdParty/TelegramBot/TelegramBotFunctions');
const jwt = require('jsonwebtoken'); // nếu dùng JWT, cần cài
const Joi = require('joi');
const ZWorldUserManager = require('../API/ZWorldUser/manager/ZWorldUserManager');
const {
  ZWORLD_USER_NOT_REGISTERED_ERROR,
  ZWORLD_USER_NOT_REGISTERED_GUIDELINE,
  ZWORLD_USER_APP_USER_UUID_HEADER_NAME,
  ZWORLD_USER_APP_USER_UUID_QUERY_NAME,
  ZWORLD_USER_LOG_PREFIX,
} = require('../API/ZWorldUser/ZWorldUserConstants');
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

// Xác thực người chơi ZWorld: AppUserUUID (header hoặc query) phải có hồ sơ đã đăng ký.
/**
 * Tên field AppUserUUID khi gửi trong body (payload).
 * Agent gọi qua MCP chỉ truyền được arguments (= payload), KHÔNG set được header hay query,
 * nên các API /user phải chấp nhận AppUserUUID trong payload.
 */
const ZWORLD_USER_APP_USER_UUID_PAYLOAD_NAME = 'AppUserUUID';

/**
 * Bổ sung field AppUserUUID (optional) vào Joi payload schema của route /user.
 * - Bắt buộc dùng cho mọi route có `pre: [CommonMiddlewares.verifyAppUserUUID]`,
 *   nếu không Joi sẽ trả 400 vì field lạ khi agent gửi AppUserUUID trong payload.
 * - Đồng thời giúp MCP/tài liệu API hiển thị field này cho agent biết cần truyền.
 * - Không truyền schema (route không có payload riêng) => tạo object chỉ chứa AppUserUUID.
 * @param {Joi.ObjectSchema} [payloadSchema] Joi object schema gốc của payload
 * @returns {Joi.ObjectSchema}
 */
function withAppUserUUIDPayload(payloadSchema = Joi.object()) {
  return payloadSchema.keys({
    [ZWORLD_USER_APP_USER_UUID_PAYLOAD_NAME]: Joi.string()
      .guid()
      .optional()
      .description('AppUserUUID; dành cho Agent/MCP không gửi được header hoặc query'),
  });
}

/**
 * Xác thực người chơi theo AppUserUUID.
 * Thứ tự ưu tiên lấy AppUserUUID: header `appuseruuid` > query `AppUserUUID` > payload `AppUserUUID`.
 * Sau khi xác thực, AppUserUUID được gắn vào `req.AppUserUUID` và bị xoá khỏi `req.body`
 * để handler/manager không vô tình lưu field xác thực vào dữ liệu nghiệp vụ.
 */
async function verifyAppUserUUID(req, res, next) {
  const appUserUUID =
    req.headers[ZWORLD_USER_APP_USER_UUID_HEADER_NAME] ||
    req.query[ZWORLD_USER_APP_USER_UUID_QUERY_NAME] ||
    (req.body && req.body[ZWORLD_USER_APP_USER_UUID_PAYLOAD_NAME]);
  // Loại AppUserUUID khỏi body ngay, kể cả khi xác thực thất bại
  if (req.body && typeof req.body === 'object') {
    delete req.body[ZWORLD_USER_APP_USER_UUID_PAYLOAD_NAME];
  }
  const notRegisteredResponse = {
    success: false,
    error: ZWORLD_USER_NOT_REGISTERED_ERROR,
    guideline: ZWORLD_USER_NOT_REGISTERED_GUIDELINE,
  };
  if (Joi.string().guid().required().validate(appUserUUID).error) {
    return res.status(401).json(notRegisteredResponse);
  }
  try {
    const userProfile = await ZWorldUserManager.getUserDetailByAppUserUUID(appUserUUID);
    if (!userProfile) {
      return res.status(401).json(notRegisteredResponse);
    }
    req.zworldUser = userProfile;
    req.AppUserUUID = userProfile.AppUserUUID;
    return next();
  } catch (error) {
    console.error(ZWORLD_USER_LOG_PREFIX, error);
    return res.status(401).json(notRegisteredResponse);
  }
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
      const prefix = ipPattern.slice(0, -2);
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

module.exports = {
  ipWhitelistMiddleware,
  responseMiddleware,
  checkSystemApiKey,
  verifyAppUserUUID,
  withAppUserUUIDPayload,
  verifyToken,
  verifyStaffToken,
  verifyApiKeyOrAdvanceUserToken
};