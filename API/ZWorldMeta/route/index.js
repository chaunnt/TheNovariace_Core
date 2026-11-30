'use strict';

const ZWorldMetaRoute = require('./ZWorldMetaRoute');

module.exports = [
  { method: 'POST', path: '/user/getMetaData', config: ZWorldMetaRoute.userGetMetaDataRouteConfig },
];
