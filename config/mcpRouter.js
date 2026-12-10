/**
 * Express router cho MCP server (stateless, JSON response). Cấu hình tại config/mcp.js.
 * Được gắn trong config/route.js TRƯỚC các middleware nghiệp vụ (MCP tự kiểm tra key/IP).
 */
'use strict';

const crypto = require('crypto');
const express = require('express');
const MCPConfig = require('./mcp');
const MCPFunctions = require('./mcpFunctions');

const MCP_KEY_MISSING_MESSAGE = 'MCP chưa cấu hình MCP_API_KEY';
const MCP_KEY_SHARED_MESSAGE = 'MCP_API_KEY phải khác SYSTEM_API_KEY';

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

function _checkAccess(req) {
  const { apiKey, apiKeyHeaders, apiKeyQueries, allowedIps } = MCPConfig.security;

  if (allowedIps.length > 0) {
    const clientIp = _getClientIp(req);
    if (allowedIps.indexOf(clientIp) < 0) {
      return { code: 403, message: `IP ${clientIp} không được phép truy cập MCP` };
    }
  }

  if (!apiKey) {
    return { code: 403, message: MCP_KEY_MISSING_MESSAGE };
  }
  if (_safeEqual(apiKey, MCPConfig.api.systemApiKey)) {
    return { code: 403, message: MCP_KEY_SHARED_MESSAGE };
  }
  const headerKey = apiKeyHeaders.map(name => req.headers[name]).find(value => value);
  const queryKey = apiKeyQueries.map(name => req.query && req.query[name]).find(value => typeof value === 'string' && value);
  if (!_safeEqual(headerKey || queryKey, apiKey)) {
    // Dùng 403 thay vì 401: 401 khiến client MCP (Claude) tự chuyển sang luồng OAuth.
    return { code: 403, message: 'MCP api key không hợp lệ. Thêm ?apiKey=<key> vào URL MCP hoặc gửi header x-mcp-api-key' };
  }
  return null;
}

async function handlePost(req, res) {
  const denied = _checkAccess(req);
  if (denied) {
    return res.status(denied.code).json(MCPFunctions.rpcError(null, MCPFunctions.JSONRPC_ERRORS.INVALID_REQUEST, denied.message));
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

  const context = { localPort: req.socket && req.socket.localPort, headers: req.headers || {} };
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
  router.delete(MCPConfig.path, function (req, res) {
    const denied = _checkAccess(req);
    if (denied) {
      return res.status(denied.code).json({ error: denied.message });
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
