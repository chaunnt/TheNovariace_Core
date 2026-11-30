const SWAGGER_UI_CSS_URL = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css';
const SWAGGER_UI_BUNDLE_URL = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js';
const SWAGGER_UI_PRESET_URL = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-standalone-preset.js';
const DEFAULT_SWAGGER_API_TAG = 'api';
const { buildModuleRoutePath } = require('./routePathBuilder');

function isValidString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function escapeHtml(value) {
  if (!isValidString(value)) {
    return '';
  }

  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonForHtml(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function getModuleDisplayName(moduleName) {
  if (!isValidString(moduleName)) {
    return 'Module';
  }

  return moduleName;
}

function getModuleSlug(moduleName) {
  if (!isValidString(moduleName)) {
    return '';
  }

  return moduleName.trim();
}

function getRouteDocumentationTags(routeTags, moduleName) {
  const documentationTags = Array.isArray(routeTags)
    ? routeTags.filter(function (routeTag) {
        return isValidString(routeTag) && routeTag !== DEFAULT_SWAGGER_API_TAG;
      })
    : [];

  if (documentationTags.length > 0) {
    return documentationTags;
  }

  return [moduleName];
}

function isRequiredJoiDescription(description) {
  return Boolean(description && description.flags && description.flags.presence === 'required');
}

function getJoiFlags(description) {
  if (!description || !description.flags) {
    return {};
  }

  return description.flags;
}

function getJoiRules(description) {
  if (!description || !Array.isArray(description.rules)) {
    return [];
  }

  return description.rules;
}

function buildExampleFromJoiDescription(description) {
  if (!description) {
    return {};
  }

  if (Array.isArray(description.allow) && description.allow.length > 0) {
    const allowedValue = description.allow.find(function (value) {
      return value !== null && value !== undefined && value !== '';
    });

    if (allowedValue !== undefined) {
      return allowedValue;
    }
  }

  if (description.type === 'object') {
    const objectExample = {};
    const objectKeys = description.keys || {};

    Object.keys(objectKeys).forEach(function (key) {
      objectExample[key] = buildExampleFromJoiDescription(objectKeys[key]);
    });

    return objectExample;
  }

  if (description.type === 'array') {
    if (Array.isArray(description.items) && description.items.length > 0) {
      return [buildExampleFromJoiDescription(description.items[0])];
    }

    return [];
  }

  if (description.type === 'string') {
    if (getJoiFlags(description).format === 'date') {
      return new Date().toISOString();
    }

    return 'string';
  }

  if (description.type === 'number' || description.type === 'integer') {
    return 1;
  }

  if (description.type === 'boolean') {
    return true;
  }

  if (description.type === 'date') {
    return new Date().toISOString();
  }

  if (description.type === 'alternatives' && Array.isArray(description.matches) && description.matches.length > 0) {
    const firstMatch = description.matches[0];

    if (firstMatch && firstMatch.schema) {
      return buildExampleFromJoiDescription(firstMatch.schema);
    }

    if (firstMatch && firstMatch.then) {
      return buildExampleFromJoiDescription(firstMatch.then);
    }
  }

  return {};
}

function applyStringRules(schema, description) {
  const rules = getJoiRules(description);

  rules.forEach(function (rule) {
    if (rule.args && (rule.args.encoding || (rule.args.limit !== undefined && typeof rule.args.limit !== 'number'))) {
      return;
    }
    if (rule.name === 'min' && rule.args && rule.args.limit !== undefined) {
      schema.minLength = rule.args.limit;
    }

    if (rule.name === 'max' && rule.args && rule.args.limit !== undefined) {
      schema.maxLength = rule.args.limit;
    }

    if (rule.name === 'length' && rule.args && rule.args.limit !== undefined) {
      schema.minLength = rule.args.limit;
      schema.maxLength = rule.args.limit;
    }

    if (rule.name === 'email') {
      schema.format = 'email';
    }

    if (rule.name === 'uri') {
      schema.format = 'uri';
    }
  });

  return schema;
}

function applyNumberRules(schema, description) {
  const rules = getJoiRules(description);

  rules.forEach(function (rule) {
    if (rule.args && rule.args.limit !== undefined && typeof rule.args.limit !== 'number') {
      return;
    }
    if (rule.name === 'min' && rule.args && rule.args.limit !== undefined) {
      schema.minimum = rule.args.limit;
    }

    if (rule.name === 'max' && rule.args && rule.args.limit !== undefined) {
      schema.maximum = rule.args.limit;
    }

    if (rule.name === 'greater' && rule.args && rule.args.limit !== undefined) {
      schema.exclusiveMinimum = rule.args.limit;
    }

    if (rule.name === 'less' && rule.args && rule.args.limit !== undefined) {
      schema.exclusiveMaximum = rule.args.limit;
    }
  });

  return schema;
}

function applyArrayRules(schema, description) {
  const rules = getJoiRules(description);

  rules.forEach(function (rule) {
    if (rule.args && rule.args.limit !== undefined && typeof rule.args.limit !== 'number') {
      return;
    }
    if (rule.name === 'min' && rule.args && rule.args.limit !== undefined) {
      schema.minItems = rule.args.limit;
    }

    if (rule.name === 'max' && rule.args && rule.args.limit !== undefined) {
      schema.maxItems = rule.args.limit;
    }
  });

  return schema;
}

function convertJoiDescriptionToSchema(description, useJsonSchema) {
  if (!description) {
    return {};
  }
  const flags = getJoiFlags(description);
  if (flags.presence === 'forbidden') {
    return useJsonSchema ? false : { not: {} };
  }
  const allowedValues = Array.isArray(description.allow) ? description.allow : [];
  const hasUnresolvedValues = allowedValues.some(function (value) {
    return value !== null && typeof value === 'object';
  });
  if (hasUnresolvedValues) {
    // Joi references cannot be resolved without the complete input; Joi remains authoritative.
    return {};
  }
  if (flags.only && allowedValues.length > 0) {
    const schema = { enum: allowedValues };
    if (!useJsonSchema && allowedValues.includes(null)) {
      const nonNullValue = allowedValues.find(function (value) {
        return value !== null;
      });
      schema.type = nonNullValue === undefined ? 'string' : typeof nonNullValue;
      schema.nullable = true;
    }
    return schema;
  }
  const schema = buildSchemaFromJoiDescription(description, useJsonSchema);
  if (allowedValues.length > 0) {
    if (useJsonSchema) {
      return { anyOf: [schema, { enum: allowedValues }] };
    }
    const nonNullValues = allowedValues.filter(function (value) {
      return value !== null;
    });
    if (allowedValues.includes(null)) {
      if (schema.type) {
        schema.nullable = true;
      } else {
        return { anyOf: [schema, { type: 'string', nullable: true, enum: [null] }] };
      }
    }
    return nonNullValues.length > 0 ? { anyOf: [schema, { enum: nonNullValues }] } : schema;
  }
  return schema;
}

function buildSchemaFromJoiDescription(description, useJsonSchema) {
  if (!description) {
    return { type: 'object' };
  }

  if (description.type === 'object') {
    const schema = {
      type: 'object',
      properties: {},
    };
    const requiredFields = [];
    const objectKeys = description.keys || {};

    Object.keys(objectKeys).forEach(function (key) {
      if (getJoiFlags(objectKeys[key]).presence === 'forbidden') {
        return;
      }
      schema.properties[key] = convertJoiDescriptionToSchema(objectKeys[key], useJsonSchema);

      if (isRequiredJoiDescription(objectKeys[key])) {
        requiredFields.push(key);
      }
    });

    if (requiredFields.length > 0) {
      schema.required = requiredFields;
    }

    if ((description.flags && description.flags.unknown === true) || (description.patterns && description.patterns.length > 0)) {
      schema.additionalProperties = true;
    } else if (Object.keys(objectKeys).length === 0) {
      schema.additionalProperties = true;
    } else {
      schema.additionalProperties = false;
    }

    return schema;
  }

  if (description.type === 'array') {
    const schema = {
      type: 'array',
      items: {},
    };

    if (Array.isArray(description.items) && description.items.length > 0) {
      const itemSchemas = description.items
        .filter(function (item) {
          return getJoiFlags(item).presence !== 'forbidden';
        })
        .map(function (item) {
          return convertJoiDescriptionToSchema(item, useJsonSchema);
        });
      if (itemSchemas.length === 1) {
        schema.items = itemSchemas[0];
      } else if (itemSchemas.length > 1) {
        schema.items = { anyOf: itemSchemas };
      }
    }

    return applyArrayRules(schema, description);
  }

  if (description.type === 'string') {
    const schema = {
      type: 'string',
    };

    return applyStringRules(schema, description);
  }

  if (description.type === 'number' || description.type === 'integer') {
    const schema = {
      type: getJoiRules(description).some(function (rule) {
        return rule.name === 'integer';
      })
        ? 'integer'
        : description.type,
    };

    return applyNumberRules(schema, description);
  }

  if (description.type === 'boolean') {
    return { type: 'boolean' };
  }

  if (description.type === 'date') {
    return useJsonSchema ? { anyOf: [{ type: 'string' }, { type: 'number' }] } : { type: 'string', format: 'date-time' };
  }

  if (description.type === 'alternatives' && Array.isArray(description.matches) && description.matches.length > 0) {
    if (
      description.matches.every(function (match) {
        return Boolean(match.schema);
      })
    ) {
      return {
        anyOf: description.matches.map(function (match) {
          return convertJoiDescriptionToSchema(match.schema, useJsonSchema);
        }),
      };
    }
    return {};
  }

  return {};
}

function buildParameterListFromJoiSchema(description, location) {
  if (!description || description.type !== 'object') {
    return [];
  }

  const objectKeys = description.keys || {};
  const parameters = [];

  Object.keys(objectKeys).forEach(function (key) {
    const fieldDescription = objectKeys[key];

    if (location === 'header' && key.toLowerCase() === 'apikey') {
      return;
    }

    parameters.push({
      name: key,
      in: location,
      required: isRequiredJoiDescription(fieldDescription),
      description: fieldDescription && fieldDescription.flags && isValidString(fieldDescription.flags.description)
        ? fieldDescription.flags.description
        : undefined,
      schema: convertJoiDescriptionToSchema(fieldDescription),
      example: buildExampleFromJoiDescription(fieldDescription),
    });
  });

  return parameters;
}

function buildSuccessResponseExample(moduleName, routePath) {
  return {
    success: true,
    data: {
      module: moduleName,
      path: routePath,
      message: 'Mẫu phản hồi từ Swagger',
    },
  };
}

function buildRouteOperation(moduleName, route, serverUrl, effectiveRoutePath) {
  const routeConfig = route.config || {};
  const validateConfig = routeConfig.validate || {};
  const requestBodyDescription = validateConfig.payload && typeof validateConfig.payload.describe === 'function'
    ? validateConfig.payload.describe()
    : null;
  const headerDescription = validateConfig.headers && typeof validateConfig.headers.describe === 'function'
    ? validateConfig.headers.describe()
    : null;
  const queryDescription = validateConfig.query && typeof validateConfig.query.describe === 'function'
    ? validateConfig.query.describe()
    : null;
  const paramsDescription = validateConfig.params && typeof validateConfig.params.describe === 'function'
    ? validateConfig.params.describe()
    : null;
  const operation = {
    tags: getRouteDocumentationTags(routeConfig.tags, moduleName),
    summary: isValidString(routeConfig.description) ? routeConfig.description : effectiveRoutePath,
    description: [
      isValidString(routeConfig.description) ? routeConfig.description : effectiveRoutePath,
      '',
      'Ghi chú: route này được bảo vệ bởi header apikey và middleware whitelist của hệ thống.',
    ].join('\n'),
    operationId: isValidString(routeConfig.handler)
      ? routeConfig.handler
      : `${route.method.toLowerCase()}_${effectiveRoutePath.replace(/[^a-zA-Z0-9]+/g, '_')}`,
    parameters: [],
    responses: {
      200: {
        description: 'Request thành công',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                success: { type: 'boolean', example: true },
                data: { type: 'object' },
              },
            },
            example: buildSuccessResponseExample(moduleName, effectiveRoutePath),
          },
        },
      },
      400: {
        description: 'Dữ liệu đầu vào không hợp lệ',
      },
      403: {
        description: 'Thiếu API key hệ thống hoặc không đúng whitelist',
      },
      500: {
        description: 'Lỗi máy chủ',
      },
    },
    security: [{ SystemApiKey: [] }],
  };

  if (headerDescription) {
    operation.parameters = operation.parameters.concat(buildParameterListFromJoiSchema(headerDescription, 'header'));
  }

  if (queryDescription) {
    operation.parameters = operation.parameters.concat(buildParameterListFromJoiSchema(queryDescription, 'query'));
  }

  if (paramsDescription) {
    operation.parameters = operation.parameters.concat(buildParameterListFromJoiSchema(paramsDescription, 'path'));
  }

  if (requestBodyDescription) {
    operation.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: convertJoiDescriptionToSchema(requestBodyDescription),
          example: buildExampleFromJoiDescription(requestBodyDescription),
        },
      },
    };
  }

  return operation;
}

function buildOpenApiSpec(moduleEntry, serverUrl) {
  const moduleName = getModuleDisplayName(moduleEntry.moduleName);
  const routes = Array.isArray(moduleEntry.routes) ? moduleEntry.routes : [];
  const spec = {
    openapi: '3.0.3',
    info: {
      title: `${moduleName} API Documentation`,
      description: 'Swagger HTML sinh tự động từ route config của module.',
      version: '1.0.0',
    },
    servers: [
      {
        url: isValidString(serverUrl) ? serverUrl : '/',
      },
    ],
    tags: [
      {
        name: moduleName,
        description: `Các API thuộc module ${moduleName}`,
      },
    ],
    paths: {},
    components: {
      securitySchemes: {
        SystemApiKey: {
          type: 'apiKey',
          in: 'header',
          name: 'apikey',
        },
      },
    },
  };

  routes.forEach(function (route) {
    const routePath = buildModuleRoutePath(moduleEntry.moduleName, route.path);
    const method = String(route.method || 'get').toLowerCase();

    if (!spec.paths[routePath]) {
      spec.paths[routePath] = {};
    }

    spec.paths[routePath][method] = buildRouteOperation(moduleName, route, serverUrl, routePath);
  });

  return spec;
}

function buildDocumentationIndexHtml(moduleEntries, serverUrl) {
  const modules = Array.isArray(moduleEntries) ? moduleEntries : [];
  const cards = modules.map(function (moduleEntry) {
    const moduleName = getModuleDisplayName(moduleEntry.moduleName);
    const routeCount = Array.isArray(moduleEntry.routes) ? moduleEntry.routes.length : 0;
    const modulePath = `/documentation/${encodeURIComponent(getModuleSlug(moduleName))}/`;

    return [
      `<a class="module-card" href="${modulePath}">`,
      `<div class="module-name">${escapeHtml(moduleName)}</div>`,
      `<div class="module-meta">${routeCount} API</div>`,
      '</a>',
    ].join('');
  }).join('');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>API Documentation Index</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #0b1220;
      --panel: rgba(15, 23, 42, 0.92);
      --card: rgba(255, 255, 255, 0.06);
      --border: rgba(148, 163, 184, 0.18);
      --text: #e5eefb;
      --muted: #9fb0c7;
      --accent: #38bdf8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background:
        radial-gradient(circle at top left, rgba(56, 189, 248, 0.18), transparent 32%),
        radial-gradient(circle at top right, rgba(59, 130, 246, 0.16), transparent 24%),
        linear-gradient(180deg, #0b1220 0%, #111827 100%);
      color: var(--text);
      min-height: 100vh;
    }
    .shell {
      max-width: 1100px;
      margin: 0 auto;
      padding: 48px 20px 64px;
    }
    .hero {
      padding: 28px;
      border: 1px solid var(--border);
      border-radius: 24px;
      background: var(--panel);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.28);
      margin-bottom: 24px;
    }
    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 12px;
    }
    h1 {
      margin: 0;
      font-size: clamp(30px, 5vw, 54px);
      line-height: 1.05;
    }
    p {
      color: var(--muted);
      line-height: 1.7;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-top: 24px;
    }
    .module-card {
      display: block;
      text-decoration: none;
      color: inherit;
      padding: 20px;
      border-radius: 20px;
      border: 1px solid var(--border);
      background: var(--card);
      transition: transform 160ms ease, border-color 160ms ease, background 160ms ease;
    }
    .module-card:hover {
      transform: translateY(-3px);
      border-color: rgba(56, 189, 248, 0.5);
      background: rgba(56, 189, 248, 0.08);
    }
    .module-name {
      color: var(--text);
      font-size: 20px;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .module-meta {
      color: var(--muted);
      font-size: 14px;
    }
    .note {
      margin-top: 18px;
      padding: 16px 18px;
      border-left: 3px solid var(--accent);
      background: rgba(56, 189, 248, 0.08);
      border-radius: 14px;
      color: var(--muted);
    }
    .footer {
      margin-top: 22px;
      color: var(--muted);
      font-size: 13px;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 18px;
      padding: 10px 14px;
      border-radius: 999px;
      background: rgba(148, 163, 184, 0.12);
      color: var(--text);
      border: 1px solid var(--border);
      font-size: 13px;
    }
  </style>
</head>
<body>
  <main class="shell">
    <section class="hero">
      <div class="eyebrow">API Documentation</div>
      <h1>Danh sách module Swagger</h1>
      <p>Chọn một module để mở Swagger UI của riêng module đó, xem đầy đủ config route và thử request mẫu trực tiếp trên trang.</p>
      <div class="badge">Base URL hiện tại: ${escapeHtml(serverUrl)}</div>
      <div class="note">Các route docs được sinh từ config route trong code nên sẽ phản ánh mô tả, validation và payload thực tế của module.</div>
      <div class="grid">
        ${cards || '<div class="module-card"><div class="module-name">Chưa có module nào</div><div class="module-meta">Không có route để hiển thị</div></div>'}
      </div>
      <div class="footer">Trang này chỉ liệt kê module. Mỗi module sẽ mở ra một Swagger UI riêng tại đường dẫn /documentation/&lt;module&gt;/.</div>
    </section>
  </main>
</body>
</html>`;
}

function buildDocumentationModuleHtml(moduleEntry, serverUrl) {
  const moduleName = getModuleDisplayName(moduleEntry.moduleName);
  const openApiSpec = buildOpenApiSpec(moduleEntry, serverUrl);
  const serializedSpec = escapeJsonForHtml(openApiSpec);
  const routeCount = Array.isArray(moduleEntry.routes) ? moduleEntry.routes.length : 0;

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(moduleName)} Swagger</title>
  <link rel="stylesheet" href="${SWAGGER_UI_CSS_URL}" />
  <style>
    :root {
      color-scheme: light;
      --bg: #f8fafc;
      --ink: #0f172a;
      --muted: #475569;
      --accent: #0ea5e9;
      --panel: #ffffff;
      --border: rgba(148, 163, 184, 0.3);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: linear-gradient(180deg, #eef6ff 0%, #f8fafc 12%, #f8fafc 100%);
      color: var(--ink);
      font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      backdrop-filter: blur(12px);
      background: rgba(248, 250, 252, 0.82);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1400px;
      margin: 0 auto;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .brand-title {
      font-size: 18px;
      font-weight: 800;
    }
    .brand-subtitle {
      font-size: 13px;
      color: var(--muted);
    }
    .actions {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .pill {
      padding: 8px 12px;
      border-radius: 999px;
      background: rgba(14, 165, 233, 0.1);
      color: #075985;
      font-size: 13px;
      border: 1px solid rgba(14, 165, 233, 0.2);
    }
    .link {
      color: var(--accent);
      text-decoration: none;
      font-weight: 600;
    }
    .content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 20px;
    }
    .notice {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 16px 18px;
      margin-bottom: 18px;
      box-shadow: 0 18px 40px rgba(15, 23, 42, 0.08);
    }
    .notice strong {
      display: block;
      margin-bottom: 8px;
    }
    #swagger-ui {
      background: var(--panel);
      border-radius: 24px;
      overflow: hidden;
      border: 1px solid var(--border);
      box-shadow: 0 24px 64px rgba(15, 23, 42, 0.12);
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <div class="brand-title">${escapeHtml(moduleName)} Swagger</div>
        <div class="brand-subtitle">${routeCount} API, sinh tự động từ config route</div>
      </div>
      <div class="actions">
        <span class="pill">Authorize bằng header apikey</span>
        <a class="link" href="/documentation/index.html">Về trang danh sách module</a>
      </div>
    </div>
  </header>
  <main class="content">
    <div class="notice">
      <strong>Hướng dẫn nhanh</strong>
      <div>Nhấn Authorize để nhập apikey, sau đó dùng Try it out trên từng API để gửi request mẫu trực tiếp.</div>
    </div>
    <div id="swagger-ui"></div>
  </main>
  <script src="${SWAGGER_UI_BUNDLE_URL}"></script>
  <script src="${SWAGGER_UI_PRESET_URL}"></script>
  <script>
    window.onload = function () {
      const spec = ${serializedSpec};

      window.ui = SwaggerUIBundle({
        spec: spec,
        dom_id: '#swagger-ui',
        deepLinking: true,
        displayRequestDuration: true,
        persistAuthorization: true,
        defaultModelsExpandDepth: 1,
        docExpansion: 'list',
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset,
        ],
        layout: 'BaseLayout',
      });
    };
  </script>
</body>
</html>`;
}

module.exports = {
  buildDocumentationIndexHtml,
  buildDocumentationModuleHtml,
  buildOpenApiSpec,
  convertJoiDescriptionToSchema,
};