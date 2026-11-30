'use strict';

const WorldTaskInfoRoute = require('./ZWorldTaskInfoRoute');
const WorldTaskInfoUserRoute = require('./ZWorldTaskInfoUserRoute');

const routes = [
  { method: 'POST', path: '/admin/insertWorldTask', config: WorldTaskInfoRoute.adminInsertWorldTaskRouteConfig },
  { method: 'POST', path: '/admin/getWorldTaskList', config: WorldTaskInfoRoute.adminGetWorldTaskListRouteConfig },
  { method: 'POST', path: '/admin/getWorldTaskDetailById', config: WorldTaskInfoRoute.adminGetWorldTaskDetailByIdRouteConfig },
  { method: 'POST', path: '/admin/updateWorldTaskById', config: WorldTaskInfoRoute.adminUpdateWorldTaskByIdRouteConfig },
  { method: 'POST', path: '/admin/deleteWorldTaskById', config: WorldTaskInfoRoute.adminDeleteWorldTaskByIdRouteConfig },
  { method: 'POST', path: '/user/getUserWorldTaskList', config: WorldTaskInfoUserRoute.userGetUserWorldTaskListRouteConfig },
  { method: 'POST', path: '/user/getUserWorldTaskDetailById', config: WorldTaskInfoUserRoute.userGetUserWorldTaskDetailByIdRouteConfig },
  { method: 'POST', path: '/user/acceptUserWorldTask', config: WorldTaskInfoUserRoute.userAcceptUserWorldTaskRouteConfig },
  { method: 'POST', path: '/user/updateUserWorldTaskStatus', config: WorldTaskInfoUserRoute.userUpdateUserWorldTaskStatusRouteConfig },
  { method: 'POST', path: '/user/startUserWorldTask', config: WorldTaskInfoUserRoute.userStartWorldTaskRouteConfig },
  { method: 'POST', path: '/user/updateUserWorldTaskInfo', config: WorldTaskInfoUserRoute.userUpdateWorldTaskInfoRouteConfig },
  { method: 'POST', path: '/user/completeUserWorldTask', config: WorldTaskInfoUserRoute.userCompleteWorldTaskRouteConfig },
  { method: 'POST', path: '/user/cancelUserWorldTask', config: WorldTaskInfoUserRoute.userCancelWorldTaskRouteConfig },
];

module.exports = routes;