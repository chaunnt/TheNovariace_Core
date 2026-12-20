'use strict';

const TaskBoardFunctions_GuildTask = require('../TaskBoardFunctions_GuildTask');
const TaskBoardFunctions_TaskRequest = require('../TaskBoardFunctions_TaskRequest');
const { TASKBOARD_ACTOR_ROLE, TASKBOARD_MODULE_ERROR } = require('../TaskBoardConstants');
const { POPULAR_ERROR } = require('../../Common/CommonConstant');

const TASKBOARD_HANDLER_ERROR_LOG = 'TaskBoard request failed:';
const TASKBOARD_HTTP_STATUS_BY_ERROR = {
  TASKBOARD_TASK_REQUEST_NOT_FOUND: 404,
  TASKBOARD_GUILD_TASK_NOT_FOUND: 404,
  TASKBOARD_TASK_REQUEST_ALREADY_PROCESSED: 409,
  TASKBOARD_PENDING_TASK_REQUEST_QUEUE_FULL: 429,
  TASKBOARD_GUILD_TASK_INVALID_STATUS: 409,
  TASKBOARD_GUILD_TASK_ALREADY_CLAIMED: 409,
  TASKBOARD_RESOURCE_BUSY_TRY_AGAIN: 409,
  TASKBOARD_GUILD_TASK_NOT_CLAIMED_BY_MERCENARY: 403,
  TASKBOARD_GITHUB_NOT_CONFIGURED: 503,
  TASKBOARD_GITHUB_API_FAILED: 502,
  TASKBOARD_LOCAL_STORAGE_FAILED: 500,
};

function sendErrorResponse(res, error) {
  if (Object.values(TASKBOARD_MODULE_ERROR).includes(error.message)) {
    return res.status(TASKBOARD_HTTP_STATUS_BY_ERROR[error.message]).json({ error: error.message });
  }
  console.error(TASKBOARD_HANDLER_ERROR_LOG, error);
  if (error.isGithubIssuesApiError) {
    return res.status(TASKBOARD_HTTP_STATUS_BY_ERROR.TASKBOARD_GITHUB_API_FAILED).json({ error: TASKBOARD_MODULE_ERROR.TASKBOARD_GITHUB_API_FAILED });
  }
  return res.status(500).json({ error: POPULAR_ERROR.UNKNOWN_ERROR });
}

async function userSubmitNewTaskRequestForCoordinatorReview(req, res) {
  try {
    const result = await TaskBoardFunctions_TaskRequest.submitNewTaskRequestForCoordinatorReview(req.body);
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminGetTaskRequestListForCoordinatorReview(req, res) {
  try {
    const result = await TaskBoardFunctions_TaskRequest.getTaskRequestListForCoordinator(req.body.filter, req.body.skip, req.body.limit);
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminGetTaskRequestDetailByRequestId(req, res) {
  try {
    const result = await TaskBoardFunctions_TaskRequest.getTaskRequestDetailByRequestId(req.body.taskRequestId);
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminClassifyTaskRequestIntoGithubIssue(req, res) {
  try {
    const result = await TaskBoardFunctions_TaskRequest.classifyTaskRequestIntoGithubIssue(req.body);
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminRejectTaskRequestWithCoordinatorReason(req, res) {
  try {
    const result = await TaskBoardFunctions_TaskRequest.rejectTaskRequestWithCoordinatorReason(
      req.body.taskRequestId,
      req.body.coordinatorCode,
      req.body.coordinatorNote,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function userGetGuildTaskListFromTaskBoard(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.getGuildTaskListFromTaskBoard(req.body.filter, req.body.pageNumber, req.body.limit);
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function userGetGuildTaskDetailWithDiscussionHistory(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.getGuildTaskDetailWithDiscussionHistory(req.body.taskIssueNumber, req.body.commentPageNumber);
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function userPostDiscussionCommentOnGuildTask(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.postDiscussionCommentOnGuildTask(
      req.body.taskIssueNumber,
      req.body.mercenaryCode,
      TASKBOARD_ACTOR_ROLE.MERCENARY,
      req.body.commentContent,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function userClaimGuildTaskForMercenaryByLabel(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.claimGuildTaskForMercenaryByLabel(
      req.body.taskIssueNumber,
      req.body.mercenaryCode,
      req.body.claimMessage,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function userStartWorkingOnClaimedGuildTask(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.startWorkingOnClaimedGuildTask(
      req.body.taskIssueNumber,
      req.body.mercenaryCode,
      req.body.workPlanContent,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function userReportWorkProgressOnGuildTask(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.reportWorkProgressOnGuildTask(
      req.body.taskIssueNumber,
      req.body.mercenaryCode,
      req.body.progressContent,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function userAbandonClaimedGuildTaskAndReleaseIt(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.abandonClaimedGuildTaskAndReleaseIt(
      req.body.taskIssueNumber,
      req.body.mercenaryCode,
      req.body.abandonReason,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function userSubmitGuildTaskDeliveryForAcceptance(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.submitGuildTaskDeliveryForAcceptance(
      req.body.taskIssueNumber,
      req.body.mercenaryCode,
      req.body.deliverySummary,
      req.body.deliverableLinks,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminPostCoordinatorCommentOnGuildTask(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.postDiscussionCommentOnGuildTask(
      req.body.taskIssueNumber,
      req.body.coordinatorCode,
      TASKBOARD_ACTOR_ROLE.COORDINATOR,
      req.body.commentContent,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminInspectDeliveredGuildTaskResult(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.inspectDeliveredGuildTaskResult(
      req.body.taskIssueNumber,
      req.body.coordinatorCode,
      req.body.inspectionResult,
      req.body.inspectionReport,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminRequestReworkOnDeliveredGuildTask(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.requestReworkOnDeliveredGuildTask(
      req.body.taskIssueNumber,
      req.body.coordinatorCode,
      req.body.reworkReason,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminAcceptGuildTaskResultAndCloseIssue(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.acceptGuildTaskResultAndCloseIssue(
      req.body.taskIssueNumber,
      req.body.coordinatorCode,
      req.body.acceptanceNote,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminReviewAcceptedGuildTaskResultWithRating(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.reviewAcceptedGuildTaskResultWithRating(
      req.body.taskIssueNumber,
      req.body.coordinatorCode,
      req.body.taskRating,
      req.body.reviewContent,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminCancelGuildTaskAndCloseIssue(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.cancelGuildTaskAndCloseIssue(
      req.body.taskIssueNumber,
      req.body.coordinatorCode,
      req.body.cancelReason,
    );
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

async function adminInitializeTaskBoardGithubLabelSet(req, res) {
  try {
    const result = await TaskBoardFunctions_GuildTask.initializeTaskBoardGithubLabelSet();
    return res.json(result);
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

module.exports = {
  adminAcceptGuildTaskResultAndCloseIssue,
  adminCancelGuildTaskAndCloseIssue,
  adminClassifyTaskRequestIntoGithubIssue,
  adminGetTaskRequestDetailByRequestId,
  adminGetTaskRequestListForCoordinatorReview,
  adminInitializeTaskBoardGithubLabelSet,
  adminInspectDeliveredGuildTaskResult,
  adminPostCoordinatorCommentOnGuildTask,
  adminRejectTaskRequestWithCoordinatorReason,
  adminRequestReworkOnDeliveredGuildTask,
  adminReviewAcceptedGuildTaskResultWithRating,
  userSubmitNewTaskRequestForCoordinatorReview,
  userAbandonClaimedGuildTaskAndReleaseIt,
  userClaimGuildTaskForMercenaryByLabel,
  userGetGuildTaskDetailWithDiscussionHistory,
  userGetGuildTaskListFromTaskBoard,
  userPostDiscussionCommentOnGuildTask,
  userReportWorkProgressOnGuildTask,
  userStartWorkingOnClaimedGuildTask,
  userSubmitGuildTaskDeliveryForAcceptance,
};
