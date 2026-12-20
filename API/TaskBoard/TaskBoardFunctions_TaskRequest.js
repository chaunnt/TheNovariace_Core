'use strict';

// Nghiệp vụ yêu cầu chờ điều phối: lưu local trong /running, điều phối viên phân loại thành GitHub issue hoặc từ chối.
require('dotenv').config();
const GithubIssuesAPI = require('../../ThirdParty/GithubIssues/GithubIssuesAPI');
const TaskBoardTaskRequestResourceAccess = require('./resourceAccess/TaskBoardTaskRequestResourceAccess');
const TaskBoardTaskRequestResponseModel = require('./model/TaskBoardTaskRequestResponseModel');
const TaskBoardGuildTaskResponseModel = require('./model/TaskBoardGuildTaskResponseModel');
const TaskBoardUtility = require('./TaskBoardUtility');
const {
  TASKBOARD_ACTOR_ROLE,
  TASKBOARD_GUILD_TASK_STATUS,
  TASKBOARD_MAX_PENDING_TASK_REQUEST_COUNT,
  TASKBOARD_MODULE_ERROR,
  TASKBOARD_TASK_EVENT_TYPE,
  TASKBOARD_TASK_REQUEST_STATUS,
} = require('./TaskBoardConstants');

const TASKBOARD_TASK_REQUEST_LOCK_PREFIX = 'taskRequest:';
const TASKBOARD_TASK_REQUEST_DEFAULT_SKIP = 0;
const TASKBOARD_TASK_REQUEST_DEFAULT_LIMIT = 20;

function _getLabelPrefix() {
  return TaskBoardUtility.getTaskBoardLabelPrefix(process.env.TASKBOARD_GITHUB_LABEL_PREFIX);
}

async function _findPendingTaskRequestOrThrow(taskRequestId) {
  const taskRequest = await TaskBoardTaskRequestResourceAccess.findById(taskRequestId);
  if (!taskRequest) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_TASK_REQUEST_NOT_FOUND);
  }
  if (taskRequest.requestStatus !== TASKBOARD_TASK_REQUEST_STATUS.PENDING_REVIEW) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_TASK_REQUEST_ALREADY_PROCESSED);
  }
  return taskRequest;
}

function _lockTaskRequestOrThrow(taskRequestId) {
  if (!TaskBoardUtility.tryLockTaskBoardResource(`${TASKBOARD_TASK_REQUEST_LOCK_PREFIX}${taskRequestId}`)) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_RESOURCE_BUSY_TRY_AGAIN);
  }
}

function _unlockTaskRequest(taskRequestId) {
  TaskBoardUtility.unlockTaskBoardResource(`${TASKBOARD_TASK_REQUEST_LOCK_PREFIX}${taskRequestId}`);
}

async function submitNewTaskRequestForCoordinatorReview(requestPayload) {
  const pendingTaskRequests = await TaskBoardTaskRequestResourceAccess.find({ requestStatus: TASKBOARD_TASK_REQUEST_STATUS.PENDING_REVIEW });
  if (pendingTaskRequests.length >= TASKBOARD_MAX_PENDING_TASK_REQUEST_COUNT) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_PENDING_TASK_REQUEST_QUEUE_FULL);
  }
  const currentTime = new Date().toISOString();
  const record = await TaskBoardTaskRequestResourceAccess.insert({
    requestTitle: requestPayload.requestTitle,
    requestDescription: requestPayload.requestDescription,
    requesterName: requestPayload.requesterName,
    requesterContactInfo: requestPayload.requesterContactInfo || '',
    requestCategory: requestPayload.requestCategory,
    suggestedTaskRank: requestPayload.suggestedTaskRank || '',
    expectedRewardNote: requestPayload.expectedRewardNote || '',
    expectedDeadlineDate: requestPayload.expectedDeadlineDate || '',
    requestStatus: TASKBOARD_TASK_REQUEST_STATUS.PENDING_REVIEW,
    coordinatorCode: '',
    coordinatorNote: '',
    githubIssueNumber: 0,
    githubIssueUrl: '',
    createdAt: currentTime,
    updatedAt: currentTime,
  });
  return { data: TaskBoardTaskRequestResponseModel.toResponse(record), total: 1, totalNextPage: 0 };
}

async function getTaskRequestListForCoordinator(
  filter = {},
  skip = TASKBOARD_TASK_REQUEST_DEFAULT_SKIP,
  limit = TASKBOARD_TASK_REQUEST_DEFAULT_LIMIT,
) {
  const records = await TaskBoardTaskRequestResourceAccess.find(filter);
  const data = records.slice(skip, skip + limit).map(function (record) {
    return TaskBoardTaskRequestResponseModel.toResponse(record);
  });
  return { data: data, total: records.length, totalNextPage: Math.min(limit, Math.max(0, records.length - skip - limit)) };
}

async function getTaskRequestDetailByRequestId(taskRequestId) {
  const record = await TaskBoardTaskRequestResourceAccess.findById(taskRequestId);
  if (!record) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_TASK_REQUEST_NOT_FOUND);
  }
  return { data: TaskBoardTaskRequestResponseModel.toResponse(record), total: 1, totalNextPage: 0 };
}

async function rejectTaskRequestWithCoordinatorReason(taskRequestId, coordinatorCode, coordinatorNote) {
  _lockTaskRequestOrThrow(taskRequestId);
  try {
    await _findPendingTaskRequestOrThrow(taskRequestId);
    const updatedRecord = await TaskBoardTaskRequestResourceAccess.updateById(
      taskRequestId,
      {
        requestStatus: TASKBOARD_TASK_REQUEST_STATUS.REJECTED,
        coordinatorCode: coordinatorCode,
        coordinatorNote: coordinatorNote,
        updatedAt: new Date().toISOString(),
      },
      { requestStatus: TASKBOARD_TASK_REQUEST_STATUS.PENDING_REVIEW },
    );
    if (!updatedRecord) {
      throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_TASK_REQUEST_ALREADY_PROCESSED);
    }
    return { data: TaskBoardTaskRequestResponseModel.toResponse(updatedRecord), total: 1, totalNextPage: 0 };
  } finally {
    _unlockTaskRequest(taskRequestId);
  }
}

// Tạo GitHub issue từ yêu cầu chờ duyệt, gắn label board + status OPEN + rank + category, rồi đánh dấu yêu cầu CLASSIFIED.
async function classifyTaskRequestIntoGithubIssue(classifyPayload) {
  if (!GithubIssuesAPI.isGithubIssuesApiConfigured()) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_GITHUB_NOT_CONFIGURED);
  }
  _lockTaskRequestOrThrow(classifyPayload.taskRequestId);
  try {
    const taskRequest = await _findPendingTaskRequestOrThrow(classifyPayload.taskRequestId);
    const labelPrefix = _getLabelPrefix();
    const taskCategory = classifyPayload.taskCategory || taskRequest.requestCategory;
    const issueTitle = classifyPayload.taskTitle || taskRequest.requestTitle;
    const coordinatorNote = classifyPayload.coordinatorNote || '';
    const labelNames = [
      TaskBoardUtility.buildBoardLabelName(labelPrefix),
      TaskBoardUtility.buildStatusLabelName(labelPrefix, TASKBOARD_GUILD_TASK_STATUS.OPEN),
      TaskBoardUtility.buildRankLabelName(labelPrefix, classifyPayload.taskRank),
      TaskBoardUtility.buildCategoryLabelName(labelPrefix, taskCategory),
    ];
    const issueBody = TaskBoardUtility.buildGuildTaskIssueBody(
      taskRequest,
      classifyPayload.taskRank,
      taskCategory,
      classifyPayload.coordinatorCode,
      coordinatorNote,
    );
    const githubIssue = await GithubIssuesAPI.createGithubIssue(issueTitle, issueBody, labelNames);

    await GithubIssuesAPI.createGithubIssueComment(
      githubIssue.number,
      TaskBoardUtility.buildTaskEventCommentBody({
        eventType: TASKBOARD_TASK_EVENT_TYPE.TASK_PUBLISHED,
        actorCode: classifyPayload.coordinatorCode,
        actorRole: TASKBOARD_ACTOR_ROLE.COORDINATOR,
        fromStatus: TASKBOARD_GUILD_TASK_STATUS.OPEN,
        toStatus: TASKBOARD_GUILD_TASK_STATUS.OPEN,
        eventAt: new Date().toISOString(),
      }),
    );

    const updatedRecord = await TaskBoardTaskRequestResourceAccess.updateById(
      classifyPayload.taskRequestId,
      {
        requestStatus: TASKBOARD_TASK_REQUEST_STATUS.CLASSIFIED,
        coordinatorCode: classifyPayload.coordinatorCode,
        coordinatorNote: coordinatorNote,
        githubIssueNumber: githubIssue.number,
        githubIssueUrl: githubIssue.html_url,
        updatedAt: new Date().toISOString(),
      },
      { requestStatus: TASKBOARD_TASK_REQUEST_STATUS.PENDING_REVIEW },
    );
    const parsedTaskLabels = TaskBoardUtility.parseGuildTaskLabels(labelPrefix, labelNames);
    return {
      data: {
        taskRequest: updatedRecord ? TaskBoardTaskRequestResponseModel.toResponse(updatedRecord) : undefined,
        guildTask: TaskBoardGuildTaskResponseModel.toResponse(githubIssue, parsedTaskLabels),
      },
      total: 1,
      totalNextPage: 0,
    };
  } finally {
    _unlockTaskRequest(classifyPayload.taskRequestId);
  }
}

module.exports = {
  classifyTaskRequestIntoGithubIssue,
  getTaskRequestDetailByRequestId,
  getTaskRequestListForCoordinator,
  rejectTaskRequestWithCoordinatorReason,
  submitNewTaskRequestForCoordinatorReview,
};
