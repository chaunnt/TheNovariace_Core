// middleware.js
const { isNotEmptyStringValue } = require('../API/ApiUtils/utilFunctions');
const { reportToTelegram } = require('../ThirdParty/TelegramBot/TelegramBotFunctions');
const jwt = require('jsonwebtoken'); // nếu dùng JWT, cần cài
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

// TaskBoard: API của lính đánh thuê (agent) dùng TASKBOARD_MERCENARY_API_KEY; SYSTEM_API_KEY (điều phối viên, MCP call_api) cũng được chấp nhận.
function checkTaskBoardMercenaryApiKey(req, res, next) {
  const _apiKeyHeader = req.headers['apikey'];
  const _apiKeyQuery = req.query['apikey'];
  const _apikey = _apiKeyHeader || _apiKeyQuery;
  const _mercenaryApiKey = process.env.TASKBOARD_MERCENARY_API_KEY;
  if (_apikey && ((_mercenaryApiKey && _apikey === _mercenaryApiKey) || _apikey === process.env.SYSTEM_API_KEY)) {
    return next();
  }
  return res.status(403).json({ success: false, error: 'Invalid taskboard-mercenary-api-key' });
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
  checkTaskBoardMercenaryApiKey,
  verifyToken,
  verifyStaffToken,
  verifyApiKeyOrAdvanceUserToken
};