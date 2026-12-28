/**
 * MCP server functions: JSON-RPC 2.0 + 3 tool search_api / get_api_schema / call_api.
 * Port theo ThirdParty/MCPServer của Kiemdinhoto_StationServer, nguồn tài liệu API là Joi route config.
 */
'use strict';

const MCPConfig = require('./mcp');
const { listOperations, findOperation, buildOperationSchema } = require('./mcpCatalog');

const JSONRPC_ERRORS = {
  PARSE_ERROR: -32700,
  INVALID_REQUEST: -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS: -32602,
  INTERNAL_ERROR: -32603,
};

class ToolError extends Error {}

const TOOL_DEFINITIONS = [
  {
    name: 'search_api',
    title: 'Tìm API',
    description:
      'Tìm endpoint theo từ khoá (khớp method, path, mô tả, tag; không phân biệt dấu tiếng Việt). ' +
      'Nhiều từ cách nhau bởi khoảng trắng thì phải khớp tất cả. Để rỗng để xem danh sách module. LUÔN gọi tool này trước.',
    inputSchema: {
      type: 'object',
      properties: {
        keyword: { type: 'string', description: 'Từ khoá, ví dụ "user", "task", "inventory"' },
        limit: { type: 'integer', description: `Số kết quả tối đa (mặc định ${MCPConfig.search.limit})` },
      },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_api_schema',
    title: 'Xem schema API',
    description:
      'Trả về schema đầy đủ của một endpoint: body, field bắt buộc, kiểu dữ liệu, ràng buộc và ví dụ body. ' +
      'Gọi tool này trước call_api, KHÔNG tự đoán field.',
    inputSchema: {
      type: 'object',
      properties: {
        method: { type: 'string', description: 'HTTP method, ví dụ POST' },
        path: { type: 'string', description: 'Path lấy từ search_api, ví dụ /SampleModuleWithMCP/admin/getSampleRecordDetailById' },
      },
      required: ['method', 'path'],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'call_api',
    title: 'Gọi API',
    description:
      'Gọi API thật của hệ thống. Chỉ truyền path (vd /SampleModuleWithMCP/admin/getSampleRecordList), server tự gắn base URL và apikey của connector. ' +
      'Chỉ gọi được các endpoint có trong search_api. Phải hỏi xác nhận người dùng trước khi gọi API đăng nhập / gửi OTP / tra cứu có giới hạn lượt.',
    inputSchema: {
      type: 'object',
      properties: {
        method: { type: 'string', description: 'HTTP method: GET, POST' },
        path: { type: 'string', description: 'Path API bắt đầu bằng "/"' },
        body: { type: 'object', description: 'JSON body đúng theo schema từ get_api_schema' },
        query: { type: 'object', description: 'Query string dạng object (tuỳ chọn)' },
      },
      required: ['method', 'path'],
    },
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
  },
];

// chữ thường + bỏ dấu tiếng Việt để "phat nguoi" khớp "phạt nguội"
function _normalizeText(text) {
  return `${text || ''}`
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

async function toolSearchApi(args) {
  const operations = listOperations();
  const keyword = _normalizeText(args.keyword);
  const limit = Math.max(1, Math.min((args.limit || MCPConfig.search.limit) * 1 || MCPConfig.search.limit, 200));

  if (!keyword) {
    const tagCounts = {};
    operations.forEach(op => {
      op.tags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    return {
      totalEndpoints: operations.length,
      hint: 'Truyền keyword (tên module hoặc hành động) để tìm endpoint cụ thể',
      tags: Object.keys(tagCounts)
        .sort()
        .map(tag => ({ tag: tag, endpoints: tagCounts[tag] })),
    };
  }

  const tokens = keyword.split(/\s+/).filter(token => token);
  const matched = operations
    .map(op => {
      const haystack = _normalizeText([op.method, op.path, op.summary].concat(op.tags).join(' '));
      if (!tokens.every(token => haystack.indexOf(token) >= 0)) {
        return null;
      }
      // ưu tiên khớp path
      const normalizedPath = _normalizeText(op.path);
      const score = tokens.reduce((sum, token) => sum + (normalizedPath.indexOf(token) >= 0 ? 2 : 1), 0);
      return { op, score };
    })
    .filter(item => item)
    .sort((a, b) => b.score - a.score || a.op.path.localeCompare(b.op.path));

  return {
    keyword: args.keyword,
    total: matched.length,
    returned: Math.min(matched.length, limit),
    results: matched.slice(0, limit).map(({ op }) => ({
      method: op.method,
      path: op.path,
      summary: op.summary,
      tags: op.tags,
    })),
  };
}

async function toolGetApiSchema(args) {
  if (!args.method || !args.path) {
    throw new ToolError('Thiếu method hoặc path');
  }
  const operation = findOperation(args.method, args.path);
  if (!operation) {
    throw new ToolError(`Không tìm thấy ${`${args.method}`.toUpperCase()} ${args.path}. Hãy dùng search_api để tìm path chính xác.`);
  }
  return buildOperationSchema(operation);
}

function _buildUrl(context, path, query) {
  const baseUrl = (MCPConfig.api.baseUrl || `http://127.0.0.1:${context.localPort}`).replace(/\/+$/, '');
  const url = new URL(`${baseUrl}${path}`);
  Object.keys(query || {}).forEach(key => {
    const value = query[key];
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, typeof value === 'object' ? JSON.stringify(value) : `${value}`);
    }
  });
  return url.toString();
}

function _truncate(text) {
  const max = MCPConfig.api.maxResponseChars;
  if (text.length <= max) return text;
  return `${text.slice(0, max)}\n...[response bị cắt bớt, tổng ${text.length} ký tự]`;
}

async function toolCallApi(args, context) {
  if (!args.method || !args.path) {
    throw new ToolError('Thiếu method hoặc path');
  }
  const path = `${args.path}`.split('?')[0];
  if (!path.startsWith('/')) {
    throw new ToolError('path phải bắt đầu bằng "/"');
  }
  // Chỉ cho gọi các endpoint đã khai báo trong catalog (không cho AI gọi path tuỳ ý)
  const operation = findOperation(args.method, path);
  if (!operation) {
    throw new ToolError(`Endpoint ${`${args.method}`.toUpperCase()} ${path} không có trong danh sách API. Hãy dùng search_api.`);
  }
  if (!context.localPort && !MCPConfig.api.baseUrl) {
    throw new ToolError('Không xác định được địa chỉ API nội bộ');
  }

  const headers = { 'content-type': 'application/json', accept: 'application/json' };
  // Key của connector đã được mcpRouter xác thực: key hệ thống -> SYSTEM_API_KEY, partner key -> chính partner key đó.
  const forwardedApiKey = context && typeof context.forwardedApiKey === 'string' ? context.forwardedApiKey : MCPConfig.api.systemApiKey;
  if (forwardedApiKey) {
    headers.apikey = forwardedApiKey;
  }
  // Chuyển tiếp header credential (dev cấu hình sẵn trong MCP client) xuống API nội bộ.
  // Global (MCP_FORWARDED_HEADERS) + header riêng của đúng module chứa endpoint này -> không ảnh hưởng module khác.
  const incomingHeaders = (context && context.headers) || {};
  const forwardedHeaders = (MCPConfig.api.forwardedHeaders || []).concat(operation.forwardedHeaders || []);
  forwardedHeaders.forEach(headerName => {
    const value = incomingHeaders[headerName];
    if (typeof value === 'string' && value !== '') {
      headers[headerName] = value;
    }
  });
  const hasBody = operation.method !== 'GET' && operation.method !== 'HEAD';
  const startedAt = Date.now();
  let response;
  try {
    response = await fetch(_buildUrl(context, operation.path, args.query), {
      method: operation.method,
      headers: headers,
      body: hasBody ? JSON.stringify(args.body || {}) : undefined,
      redirect: 'manual',
      signal: AbortSignal.timeout(MCPConfig.api.timeout),
    });
  } catch (error) {
    throw new ToolError(`Gọi API thất bại: ${error.name === 'TimeoutError' ? 'timeout' : error.message}`);
  }
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    data = _truncate(text);
  }
  return {
    httpStatus: response.status,
    durationMs: Date.now() - startedAt,
    response: data,
  };
}

const TOOL_HANDLERS = {
  search_api: toolSearchApi,
  get_api_schema: toolGetApiSchema,
  call_api: toolCallApi,
};

function _toToolResult(data, isError) {
  let text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  text = _truncate(text);
  return { content: [{ type: 'text', text: text }], isError: !!isError };
}

function rpcResult(id, result) {
  return { jsonrpc: '2.0', id: id, result: result };
}

function rpcError(id, code, message, data) {
  const error = { code: code, message: message };
  if (data !== undefined) error.data = data;
  return { jsonrpc: '2.0', id: id === undefined ? null : id, error: error };
}

async function handleRpcMessage(message, context) {
  if (!message || typeof message !== 'object' || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    // response từ client (không có method) -> bỏ qua
    if (message && message.jsonrpc === '2.0' && message.method === undefined && (message.result !== undefined || message.error !== undefined)) {
      return null;
    }
    return rpcError(message && message.id, JSONRPC_ERRORS.INVALID_REQUEST, 'Invalid Request');
  }

  const isNotification = message.id === undefined || message.id === null;
  const params = message.params || {};

  switch (message.method) {
    case 'initialize': {
      const requested = params.protocolVersion;
      const protocolVersion = MCPConfig.supportedProtocolVersions.indexOf(requested) >= 0 ? requested : MCPConfig.supportedProtocolVersions[0];
      return rpcResult(message.id, {
        protocolVersion: protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: MCPConfig.serverInfo,
        instructions: MCPConfig.instructions,
      });
    }
    case 'ping':
      return isNotification ? null : rpcResult(message.id, {});
    case 'tools/list':
      return rpcResult(message.id, { tools: TOOL_DEFINITIONS });
    case 'tools/call': {
      const handler = TOOL_HANDLERS[params.name];
      if (!handler) {
        return rpcError(message.id, JSONRPC_ERRORS.INVALID_PARAMS, `Tool không tồn tại: ${params.name}`);
      }
      try {
        const data = await handler(params.arguments || {}, context);
        return rpcResult(message.id, _toToolResult(data, false));
      } catch (error) {
        const msg = error instanceof ToolError ? error.message : `Lỗi khi chạy tool ${params.name}: ${error.message || error}`;
        return rpcResult(message.id, _toToolResult(msg, true));
      }
    }
    case 'resources/list':
      return rpcResult(message.id, { resources: [] });
    case 'resources/templates/list':
      return rpcResult(message.id, { resourceTemplates: [] });
    case 'prompts/list':
      return rpcResult(message.id, { prompts: [] });
    default:
      if (isNotification || message.method.startsWith('notifications/')) {
        return null;
      }
      return rpcError(message.id, JSONRPC_ERRORS.METHOD_NOT_FOUND, `Method not found: ${message.method}`);
  }
}

module.exports = {
  JSONRPC_ERRORS,
  TOOL_DEFINITIONS,
  handleRpcMessage,
  rpcError,
  rpcResult,
};
