/**
 * Sinh catalog API (tương đương swagger) từ Joi route config trong moduleRegistry.
 * Dùng cho các tool MCP search_api / get_api_schema / call_api.
 */
'use strict';

const Joi = require('joi');
const { buildModuleRoutePath } = require('./routePathBuilder');

const MAX_DEPTH = 8;

function _rule(description, name) {
  return (description.rules || []).find(rule => rule.name === name);
}

/** Chuyển Joi describe() sang JSON schema (đủ dùng để AI hiểu field, kiểu, ràng buộc) */
function joiDescriptionToJsonSchema(description, depth = 0) {
  if (!description || depth > MAX_DEPTH) {
    return {};
  }
  const flags = description.flags || {};
  const schema = {};
  const type = description.type;

  if (type === 'object') {
    schema.type = 'object';
    schema.properties = {};
    const required = [];
    Object.keys(description.keys || {}).forEach(key => {
      const child = description.keys[key];
      const childFlags = child.flags || {};
      if (childFlags.presence === 'forbidden') return;
      schema.properties[key] = joiDescriptionToJsonSchema(child, depth + 1);
      if (childFlags.presence === 'required') required.push(key);
    });
    if (required.length > 0) schema.required = required;
    schema.additionalProperties = flags.unknown === true || !description.keys;
  } else if (type === 'array') {
    schema.type = 'array';
    if (description.items && description.items.length > 0) {
      schema.items = joiDescriptionToJsonSchema(description.items[0], depth + 1);
    }
    const min = _rule(description, 'min');
    const max = _rule(description, 'max');
    if (min) schema.minItems = min.args.limit;
    if (max) schema.maxItems = max.args.limit;
  } else if (type === 'number') {
    schema.type = _rule(description, 'integer') ? 'integer' : 'number';
    const min = _rule(description, 'min');
    const max = _rule(description, 'max');
    if (min) schema.minimum = min.args.limit;
    if (max) schema.maximum = max.args.limit;
  } else if (type === 'string') {
    schema.type = 'string';
    const min = _rule(description, 'min');
    const max = _rule(description, 'max');
    const pattern = _rule(description, 'pattern');
    if (min) schema.minLength = min.args.limit;
    if (max) schema.maxLength = max.args.limit;
    if (pattern && pattern.args && pattern.args.regex) schema.pattern = `${pattern.args.regex}`.replace(/^\/|\/[a-z]*$/g, '');
  } else if (type === 'boolean') {
    schema.type = 'boolean';
  } else if (type === 'date') {
    schema.type = 'string';
    schema.format = 'date-time';
  }

  const allowed = (description.allow || []).filter(value => value === null || typeof value !== 'object');
  if (flags.only && allowed.length > 0) {
    schema.enum = allowed;
  } else if (allowed.length > 0) {
    schema.allowValues = allowed;
  }
  if (flags.description) schema.description = flags.description;
  if (flags.default !== undefined && typeof flags.default !== 'function') schema.default = flags.default;
  if (Array.isArray(description.examples) && description.examples.length > 0) schema.example = description.examples[0];
  return schema;
}

function _buildExample(schema, depth = 0) {
  if (!schema || depth > MAX_DEPTH) return undefined;
  if (schema.example !== undefined) return schema.example;
  if (schema.default !== undefined) return schema.default;
  if (schema.enum && schema.enum.length > 0) return schema.enum[0];
  switch (schema.type) {
    case 'object': {
      const example = {};
      Object.keys(schema.properties || {}).forEach(key => {
        const value = _buildExample(schema.properties[key], depth + 1);
        if (value !== undefined) example[key] = value;
      });
      return example;
    }
    case 'array':
      return schema.items ? [_buildExample(schema.items, depth + 1)] : [];
    case 'integer':
    case 'number':
      return 0;
    case 'boolean':
      return true;
    case 'string':
      return 'string';
    default:
      return undefined;
  }
}

function _describe(schema) {
  return schema && Joi.isSchema(schema) ? schema.describe() : undefined;
}

let _cachedOperations;

/** Danh sách operation của toàn hệ thống: { method, path, module, summary, tags, validate } */
function listOperations(moduleRegistry) {
  if (_cachedOperations) return _cachedOperations;
  const registry = moduleRegistry || require('./moduleRegistry');
  const operations = [];
  registry.forEach(moduleEntry => {
    (moduleEntry.routes || []).forEach(route => {
      const config = route.config || {};
      if (config.mcp === false) return;
      operations.push({
        method: route.method.toUpperCase(),
        path: buildModuleRoutePath(moduleEntry.moduleName, route.path),
        module: moduleEntry.moduleName,
        summary: config.description || '',
        tags: config.tags || [moduleEntry.moduleName],
        validate: config.validate || {},
        credentialHeaders: config.credentialHeaders || null,
        // Header credential forward theo module (khai báo tại config module, vd AgentETrafficMcpConfig.js)
        forwardedHeaders: moduleEntry.forwardedHeaders || [],
      });
    });
  });
  _cachedOperations = operations;
  return operations;
}

function findOperation(method, path) {
  const normalizedMethod = `${method || ''}`.toUpperCase();
  const normalizedPath = `${path || ''}`.split('?')[0].replace(/\/+$/, '').toLowerCase();
  return listOperations().find(op => op.method === normalizedMethod && op.path.toLowerCase() === normalizedPath);
}

/** Schema chi tiết của 1 operation (body / query / params / header + ví dụ) */
function buildOperationSchema(operation) {
  const result = {
    method: operation.method,
    path: operation.path,
    module: operation.module,
    summary: operation.summary,
    tags: operation.tags,
  };
  const payloadDescription = _describe(operation.validate.payload);
  if (payloadDescription) {
    const bodySchema = joiDescriptionToJsonSchema(payloadDescription);
    result.body = {
      contentType: 'application/json',
      requiredFields: bodySchema.required || [],
      example: _buildExample(bodySchema),
      schema: bodySchema,
    };
  } else {
    result.body = null;
  }
  ['query', 'params'].forEach(section => {
    const description = _describe(operation.validate[section]);
    if (description) {
      result[`${section}Schema`] = joiDescriptionToJsonSchema(description);
    }
  });
  if (operation.credentialHeaders) {
    // Credential có thể truyền qua header (ưu tiên hơn body). Dev cấu hình sẵn trong MCP client để tránh lộ trên chat.
    result.headerCredentials = {
      note: 'Có thể đặt credential vào request header thay cho body (header ưu tiên). Thường do dev cấu hình sẵn trong MCP client.',
      headers: Object.keys(operation.credentialHeaders).map(headerName => ({
        header: headerName,
        field: operation.credentialHeaders[headerName],
      })),
    };
  }
  result.responseExample = { success: true, data: {} };
  result.errorExample = { success: false, error: 'ERROR_CODE' };
  return result;
}

module.exports = {
  joiDescriptionToJsonSchema,
  listOperations,
  findOperation,
  buildOperationSchema,
};
