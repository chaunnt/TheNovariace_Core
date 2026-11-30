'use strict';

const ZWorldUserRoute = require('./ZWorldUserRoute');

module.exports = [
  { method: 'POST', path: '/user/healthCheck', config: ZWorldUserRoute.userHealthCheckRouteConfig },
  { method: 'POST', path: '/user/registerByUserName', config: ZWorldUserRoute.userRegisterByUserNameRouteConfig },
  { method: 'POST', path: '/user/getFairyStatus', config: ZWorldUserRoute.userGetFairyStatusRouteConfig },
  { method: 'POST', path: '/user/updateCharacterStats', config: ZWorldUserRoute.userUpdateCharacterStatsRouteConfig },
  { method: 'POST', path: '/user/getUserDetail', config: ZWorldUserRoute.userGetUserDetailRouteConfig },
  { method: 'POST', path: '/user/getInventoryItems', config: ZWorldUserRoute.userGetInventoryItemsRouteConfig },
  { method: 'POST', path: '/user/getCharacterSkills', config: ZWorldUserRoute.userGetCharacterSkillsRouteConfig },
  {
    method: 'POST',
    path: '/user/getInsuranceAgentContractRegistration',
    config: ZWorldUserRoute.userGetInsuranceAgentContractRegistrationRouteConfig,
  },
  {
    method: 'POST',
    path: '/user/checkInsuranceAgentContractStatus',
    config: ZWorldUserRoute.userCheckInsuranceAgentContractStatusRouteConfig,
  },
];