'use strict';

const TaskBoardRoute = require('./TaskBoardRoute');

const routes = [
  {
    method: 'POST',
    path: '/robot/submitNewTaskRequestForCoordinatorReview',
    config: TaskBoardRoute.robotSubmitNewTaskRequestForCoordinatorReviewRouteConfig,
  },
  {
    method: 'POST',
    path: '/admin/getTaskRequestListForCoordinatorReview',
    config: TaskBoardRoute.adminGetTaskRequestListForCoordinatorReviewRouteConfig,
  },
  { method: 'POST', path: '/admin/getTaskRequestDetailByRequestId', config: TaskBoardRoute.adminGetTaskRequestDetailByRequestIdRouteConfig },
  { method: 'POST', path: '/admin/classifyTaskRequestIntoGithubIssue', config: TaskBoardRoute.adminClassifyTaskRequestIntoGithubIssueRouteConfig },
  {
    method: 'POST',
    path: '/admin/rejectTaskRequestWithCoordinatorReason',
    config: TaskBoardRoute.adminRejectTaskRequestWithCoordinatorReasonRouteConfig,
  },
  { method: 'POST', path: '/user/getGuildTaskListFromTaskBoard', config: TaskBoardRoute.userGetGuildTaskListFromTaskBoardRouteConfig },
  {
    method: 'POST',
    path: '/user/getGuildTaskDetailWithDiscussionHistory',
    config: TaskBoardRoute.userGetGuildTaskDetailWithDiscussionHistoryRouteConfig,
  },
  { method: 'POST', path: '/user/postDiscussionCommentOnGuildTask', config: TaskBoardRoute.userPostDiscussionCommentOnGuildTaskRouteConfig },
  { method: 'POST', path: '/user/claimGuildTaskForMercenaryByLabel', config: TaskBoardRoute.userClaimGuildTaskForMercenaryByLabelRouteConfig },
  { method: 'POST', path: '/user/startWorkingOnClaimedGuildTask', config: TaskBoardRoute.userStartWorkingOnClaimedGuildTaskRouteConfig },
  { method: 'POST', path: '/user/reportWorkProgressOnGuildTask', config: TaskBoardRoute.userReportWorkProgressOnGuildTaskRouteConfig },
  { method: 'POST', path: '/user/abandonClaimedGuildTaskAndReleaseIt', config: TaskBoardRoute.userAbandonClaimedGuildTaskAndReleaseItRouteConfig },
  { method: 'POST', path: '/user/submitGuildTaskDeliveryForAcceptance', config: TaskBoardRoute.userSubmitGuildTaskDeliveryForAcceptanceRouteConfig },
  { method: 'POST', path: '/admin/postCoordinatorCommentOnGuildTask', config: TaskBoardRoute.adminPostCoordinatorCommentOnGuildTaskRouteConfig },
  { method: 'POST', path: '/admin/inspectDeliveredGuildTaskResult', config: TaskBoardRoute.adminInspectDeliveredGuildTaskResultRouteConfig },
  { method: 'POST', path: '/admin/requestReworkOnDeliveredGuildTask', config: TaskBoardRoute.adminRequestReworkOnDeliveredGuildTaskRouteConfig },
  { method: 'POST', path: '/admin/acceptGuildTaskResultAndCloseIssue', config: TaskBoardRoute.adminAcceptGuildTaskResultAndCloseIssueRouteConfig },
  {
    method: 'POST',
    path: '/admin/reviewAcceptedGuildTaskResultWithRating',
    config: TaskBoardRoute.adminReviewAcceptedGuildTaskResultWithRatingRouteConfig,
  },
  { method: 'POST', path: '/admin/cancelGuildTaskAndCloseIssue', config: TaskBoardRoute.adminCancelGuildTaskAndCloseIssueRouteConfig },
  { method: 'POST', path: '/admin/initializeTaskBoardGithubLabelSet', config: TaskBoardRoute.adminInitializeTaskBoardGithubLabelSetRouteConfig },
];

module.exports = routes;
