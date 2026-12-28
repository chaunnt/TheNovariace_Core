// route.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const router = express.Router();
const API_CALL_LOG_PREFIX = '[API CALL]';
const {
  responseMiddleware,
  checkSystemApiKey,
  ipWhitelistMiddleware,
} = require('./middleware');
const { registerRoutes } = require('./routeLoader');
const { createDocumentationRouter } = require('./docsRouter');
const { createMcpRouter } = require('./mcpRouter');
const { createPublicRouter } = require('./publicRouter');
const moduleRegistry = require('./moduleRegistry');

router.use(function logApiRequest(req, res, next) {
  console.info(`${API_CALL_LOG_PREFIX} ${req.method} ${req.path}`);
  next();
});

// NOVARIACE public welcome page; serve one explicit file, not the repository/public tree.
router.get('/', function (req, res) {
  return res.sendFile('novariace-welcome.html', {
    root: path.resolve(__dirname, '../public'),
    dotfiles: 'deny',
    headers: { 'X-Content-Type-Options': 'nosniff' },
  }, function (error) {
    if (error && !res.headersSent) return res.sendStatus(404);
    if (error) return res.destroy();
  });
});

moduleRegistry.forEach(function (moduleEntry) {
  if (moduleEntry.ratelimit) {
    router.use(moduleEntry.ratelimit);
  }
});

// Docs stay public; MCP applies its own auth before the business response wrapper.
router.use(createDocumentationRouter());
router.use(createMcpRouter());
router.use('/public', createPublicRouter());

// Capability URLs tự xác thực token trong manager, để end-user mở tab mới không cần API key/IP đối tác.
moduleRegistry.forEach(function (moduleEntry) {
  registerRoutes(router, moduleEntry.routes, moduleEntry.handlers, moduleEntry.moduleName);
});

// Global middlewares (áp dụng cho tất cả route nghiệp vụ)
router.use(ipWhitelistMiddleware);
router.use(responseMiddleware);

moduleRegistry.forEach(function (moduleEntry) {
  registerRoutes(
    router,
    moduleEntry.routes,
    moduleEntry.handlers,
    moduleEntry.moduleName
  );
});

// HealthCheck (không cần middleware đặc biệt)
router.get('/HealthCheck', async (req, res) => {
  return res.json({ statusCode: 200, data: 'OK' });
});

module.exports = router;
