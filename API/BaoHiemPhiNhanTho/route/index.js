'use strict';

const BaoHiemPhiNhanThoRoute = require('./BaoHiemPhiNhanThoRoute');

module.exports = [
  { method: 'POST', path: '/user/loginByUsername', config: BaoHiemPhiNhanThoRoute.userLoginByUsernameRouteConfig },
];
