'use strict';

const { expect } = require('chai');
const moduleRegistry = require('../config/moduleRegistry');
const { listOperations } = require('../config/mcpCatalog');

const UNREGISTERED_SAMPLE_MODULE_NAME = 'SampleModule';
const SAMPLE_MODULE_ROUTE_PREFIX = '/SampleModule/';

describe('NV-SEC-002 R2: SampleModule không được đăng ký route (F2)', function () {
  it('moduleRegistry không chứa SampleModule', function () {
    const moduleNames = moduleRegistry.map(function (moduleEntry) {
      return moduleEntry.moduleName;
    });
    expect(moduleNames).to.not.include(UNREGISTERED_SAMPLE_MODULE_NAME);
  });

  it('không module nào đăng ký path /SampleModule/*', function () {
    const samplePaths = [];
    moduleRegistry.forEach(function (moduleEntry) {
      moduleEntry.routes.forEach(function (routeConfig) {
        if (routeConfig.path.indexOf(SAMPLE_MODULE_ROUTE_PREFIX) === 0) {
          samplePaths.push(routeConfig.path);
        }
      });
    });
    expect(samplePaths).to.deep.equal([]);
  });

  it('catalog MCP (search_api / call_api) không có operation nào của SampleModule', function () {
    const sampleOperations = listOperations(moduleRegistry).filter(function (operation) {
      return operation.module === UNREGISTERED_SAMPLE_MODULE_NAME || operation.path.indexOf(SAMPLE_MODULE_ROUTE_PREFIX) === 0;
    });
    expect(sampleOperations).to.deep.equal([]);
  });
});
