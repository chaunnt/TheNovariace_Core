'use strict';

const SampleModuleWithMCPRoute = require('./SampleModuleWithMCPRoute');

const routes = [
  { method: 'POST', path: '/admin/createSampleRecord', config: SampleModuleWithMCPRoute.adminCreateSampleRecordRouteConfig },
  { method: 'POST', path: '/admin/getSampleRecordList', config: SampleModuleWithMCPRoute.adminGetSampleRecordListRouteConfig },
  { method: 'POST', path: '/admin/getSampleRecordDetailById', config: SampleModuleWithMCPRoute.adminGetSampleRecordDetailByIdRouteConfig },
];

module.exports = routes;