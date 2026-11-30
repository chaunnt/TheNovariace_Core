/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

'use strict';

const SampleModuleRoute = require('../route/SampleModuleRoute');

const routes = [
  { method: 'POST', path: '/SampleModule/insert', config: SampleModuleRoute.insertSampleRouteConfig },
  { method: 'POST', path: '/SampleModule/getList', config: SampleModuleRoute.getSampleListRouteConfig },
  { method: 'POST', path: '/SampleModule/getDetailById', config: SampleModuleRoute.getSampleDetailByIdRouteConfig },
  { method: 'POST', path: '/SampleModule/updateById', config: SampleModuleRoute.updateSampleByIdRouteConfig },
  { method: 'POST', path: '/SampleModule/deleteById', config: SampleModuleRoute.deleteSampleByIdRouteConfig },
];

module.exports = routes;
