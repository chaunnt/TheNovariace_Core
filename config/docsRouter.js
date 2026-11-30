const express = require('express');
const {
  buildDocumentationIndexHtml,
  buildDocumentationModuleHtml,
} = require('./documentationBuilder');
const moduleRegistry = require('./moduleRegistry');

const PRODUCTION_NODE_ENV_VALUE = 'production';
const DOCUMENTATION_BASE_ROUTE_PATH = '/documentation';
const DOCUMENTATION_INDEX_ROUTE_PATH = '/documentation/index.html';
const PRODUCTION_DOCUMENTATION_REDIRECT_URL = 'https://google.com';

function getDocumentationBaseUrl(req) {
  return `${req.protocol}://${req.get('host')}`;
}

function findDocumentationModule(moduleName) {
  const normalizedModuleName = typeof moduleName === 'string' ? moduleName.trim() : '';

  return moduleRegistry.find(function (moduleEntry) {
    return moduleEntry.moduleName === normalizedModuleName;
  });
}

function isProductionEnvironment() {
  return process.env.NODE_ENV === PRODUCTION_NODE_ENV_VALUE;
}

function redirectProductionDocumentation(req, res, next) {
  if (isProductionEnvironment()) {
    return res.redirect(PRODUCTION_DOCUMENTATION_REDIRECT_URL);
  }

  return next();
}

function sendDocumentationIndexPage(req, res) {
  const html = buildDocumentationIndexHtml(moduleRegistry, getDocumentationBaseUrl(req));
  return res.type('html').send(html);
}

function sendDocumentationModulePage(req, res) {
  const moduleName = req.params.module;
  const documentationModule = findDocumentationModule(moduleName);

  if (!documentationModule) {
    return res.status(404).type('html').send('<h1>Module documentation not found</h1>');
  }

  const html = buildDocumentationModuleHtml(documentationModule, getDocumentationBaseUrl(req));
  return res.type('html').send(html);
}

function createDocumentationRouter() {
  const router = express.Router();

  router.use(DOCUMENTATION_BASE_ROUTE_PATH, redirectProductionDocumentation);
  router.get(DOCUMENTATION_INDEX_ROUTE_PATH, sendDocumentationIndexPage);
  router.get(DOCUMENTATION_BASE_ROUTE_PATH, function (req, res) {
    return res.redirect(DOCUMENTATION_INDEX_ROUTE_PATH);
  });
  router.get('/documentation/:module/index.html', sendDocumentationModulePage);
  router.get('/documentation/:module/', sendDocumentationModulePage);

  return router;
}

module.exports = {
  createDocumentationRouter,
};
