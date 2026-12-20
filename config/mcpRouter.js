/**
 * Express router cho MCP server (stateless, JSON response). Cấu hình tại config/mcp.js.
 * Được gắn trong config/route.js TRƯỚC các middleware nghiệp vụ (MCP tự kiểm tra key/IP).
 */
'use strict';

const crypto = require('crypto');
const express = require('express');
const MCPConfig = require('./mcp');
const MCPFunctions = require('./mcpFunctions');
const { verifyPartnerApiKey } = require('./middleware');

function _getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (forwarded ? `${forwarded}`.split(',')[0].trim() : req.socket && req.socket.remoteAddress) || '';
  return ip.replace('::ffff:', '');
}

function _safeEqual(a, b) {
  const left = Buffer.from(`${a || ''}`);
  const right = Buffer.from(`${b || ''}`);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function _getConnectorApiKey(req) {
  const { apiKeyHeaders, apiKeyQueries } = MCPConfig.security;
  const headerKey = apiKeyHeaders.map(name => req.headers[name]).find(value => typeof value === 'string' && value);
  const queryKey = apiKeyQueries.map(name => req.query && req.query[name]).find(value => typeof value === 'string' && value);
  return headerKey || queryKey || '';
}

function _checkIpAccess(req) {
  const { allowedIps } = MCPConfig.security;
  if (allowedIps.length > 0) {
    const clientIp = _getClientIp(req);
    if (allowedIps.indexOf(clientIp) < 0) {
      return { code: 403, message: `IP ${clientIp} không được phép truy cập MCP` };
    }
  }
  return null;
}

// Xác thực connector giống repo Dịch vụ công:
// - key hệ thống (MCP_API_KEY / SYSTEM_API_KEY): giữ như cũ, call_api gắn SYSTEM_API_KEY.
// - partner key: kiểm qua TTDK (verifyPartnerApiKey), call_api chuyển tiếp chính partner key đó,
//   nên API nghiệp vụ tự kiểm quyền theo key của connector (API admin dùng SYSTEM_API_KEY sẽ từ chối).
// Trả về context xác thực, hoặc undefined nếu đã trả lỗi cho client.
async function _authorizeConnector(req, res) {
  const ipDenied = _checkIpAccess(req);
  if (ipDenied) {
    res.status(ipDenied.code).json(MCPFunctions.rpcError(null, MCPFunctions.JSONRPC_ERRORS.INVALID_REQUEST, ipDenied.message));
    return undefined;
  }
  const connectorApiKey = _getConnectorApiKey(req);
  const systemAccessKey = MCPConfig.security.apiKey;
  if (systemAccessKey && _safeEqual(connectorApiKey, systemAccessKey)) {
    return { forwardedApiKey: MCPConfig.api.systemApiKey };
  }
  if (!connectorApiKey) {
    // Dùng 403 thay vì 401: 401 khiến client MCP (Claude) tự chuyển sang luồng OAuth.
    res
      .status(403)
      .json(
        MCPFunctions.rpcError(
          null,
          MCPFunctions.JSONRPC_ERRORS.INVALID_REQUEST,
          'MCP api key không hợp lệ. Thêm ?apiKey=<key> vào URL MCP hoặc gửi header apikey',
        ),
      );
    return undefined;
  }
  // verifyPartnerApiKey đọc header apikey: đưa key từ header khác / query về header apikey.
  req.headers.apikey = connectorApiKey;
  let isPartnerKeyValid = false;
  await verifyPartnerApiKey(req, res, function () {
    isPartnerKeyValid = true;
  });
  if (!isPartnerKeyValid) {
    return undefined;
  }
  return { forwardedApiKey: connectorApiKey };
}

async function handlePost(req, res) {
  const connectorAuth = await _authorizeConnector(req, res);
  if (!connectorAuth) {
    return undefined;
  }

  const body = req.body;
  if (body === undefined || body === null || typeof body !== 'object') {
    return res.status(400).json(MCPFunctions.rpcError(null, MCPFunctions.JSONRPC_ERRORS.PARSE_ERROR, 'Parse error'));
  }
  const isBatch = Array.isArray(body);
  const messages = isBatch ? body : [body];
  if (messages.length === 0) {
    return res.status(400).json(MCPFunctions.rpcError(null, MCPFunctions.JSONRPC_ERRORS.INVALID_REQUEST, 'Empty batch'));
  }

  const context = { localPort: req.socket && req.socket.localPort, headers: req.headers || {}, forwardedApiKey: connectorAuth.forwardedApiKey };
  try {
    const responses = [];
    for (const message of messages) {
      const response = await MCPFunctions.handleRpcMessage(message, context);
      if (response) {
        responses.push(response);
      }
    }
    // Chỉ có notification / response -> 202 Accepted, không body
    if (responses.length === 0) {
      return res.status(202).end();
    }
    return res.status(200).json(isBatch ? responses : responses[0]);
  } catch (error) {
    console.error('MCP server error', error);
    return res.status(500).json(MCPFunctions.rpcError(null, MCPFunctions.JSONRPC_ERRORS.INTERNAL_ERROR, error.message || 'Internal error'));
  }
}

function createMcpRouter() {
  const router = express.Router();
  if (!MCPConfig.enable) {
    return router;
  }

  // Lỗi parse JSON của express.json() -> trả JSON-RPC parse error thay vì HTML
  router.use(MCPConfig.path, function (err, req, res, next) {
    return res.status(400).json(MCPFunctions.rpcError(null, MCPFunctions.JSONRPC_ERRORS.PARSE_ERROR, 'Parse error'));
  });
  router.post(MCPConfig.path, handlePost);
  // Server không mở SSE stream, stateless nên DELETE session luôn thành công
  router.get(MCPConfig.path, function (req, res) {
    res.set('Allow', 'POST, DELETE');
    return res.status(405).json({ error: 'MCP server này không hỗ trợ SSE stream, dùng POST' });
  });
  router.delete(MCPConfig.path, async function (req, res) {
    const connectorAuth = await _authorizeConnector(req, res);
    if (!connectorAuth) {
      return undefined;
    }
    return res.status(204).end();
  });
  // Claude dò OAuth metadata tại /.well-known/oauth-*: trả 404 rõ ràng (không dùng OAuth)
  router.get('/.well-known/{*path}', function (req, res) {
    return res.status(404).json({ error: 'OAuth is not supported. Use apiKey' });
  });
  return router;
}

module.exports = { createMcpRouter };
