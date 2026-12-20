'use strict';

// Nghiệp vụ vòng đời nhiệm vụ chính thức lưu trên GitHub issue.
// Trạng thái, người nhận, hạng, nhóm, điểm đánh giá đều là label có tiền tố riêng, không dùng assign,
// vì nhiều nơi dùng chung một tài khoản GitHub. Lịch sử hành động là comment có marker sự kiện ở dòng đầu.
require('dotenv').config();
const GithubIssuesAPI = require('../../ThirdParty/GithubIssues/GithubIssuesAPI');
const TaskBoardGuildTaskResponseModel = require('./model/TaskBoardGuildTaskResponseModel');
const TaskBoardUtility = require('./TaskBoardUtility');
const {
  TASKBOARD_ACTOR_ROLE,
  TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION,
  TASKBOARD_DEFAULT_PAGING,
  TASKBOARD_GITHUB_LABEL_COLOR,
  TASKBOARD_GITHUB_LABEL_CONFIG,
  TASKBOARD_GUILD_TASK_CATEGORY,
  TASKBOARD_GUILD_TASK_RANK,
  TASKBOARD_GUILD_TASK_STATUS,
  TASKBOARD_INSPECTION_RESULT,
  TASKBOARD_ISSUE_STATE_REASON,
  TASKBOARD_MODULE_ERROR,
  TASKBOARD_TASK_EVENT_TYPE,
  TASKBOARD_TASK_RATING_RANGE,
} = require('./TaskBoardConstants');

const TASKBOARD_GUILD_TASK_LOCK_PREFIX = 'guildTask:';
const TASKBOARD_GITHUB_ISSUE_CLOSED_STATE = 'closed';
const TASKBOARD_GITHUB_ISSUE_OPEN_STATE = 'open';
const TASKBOARD_MAX_COMMENT_PAGE_SIZE = 100;
const TASKBOARD_LABEL_DESCRIPTION_PREFIX = 'TaskBoard';

function _getLabelPrefix() {
  return TaskBoardUtility.getTaskBoardLabelPrefix(process.env.TASKBOARD_GITHUB_LABEL_PREFIX);
}

function _ensureGithubIssuesConfigured() {
  if (!GithubIssuesAPI.isGithubIssuesApiConfigured()) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_GITHUB_NOT_CONFIGURED);
  }
}

function _getIssueLabelNames(githubIssue) {
  return (githubIssue.labels || []).map(function (issueLabel) {
    if (typeof issueLabel === 'string') {
      return issueLabel;
    }
    return issueLabel.name;
  });
}

// Đọc issue và chỉ chấp nhận issue (không phải PR) có label board của TaskBoard này.
async function _loadGuildTaskOrThrow(taskIssueNumber) {
  const githubIssue = await GithubIssuesAPI.getGithubIssueByNumber(taskIssueNumber);
  if (!githubIssue || githubIssue.pull_request) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_GUILD_TASK_NOT_FOUND);
  }
  const labelPrefix = _getLabelPrefix();
  const labelNames = _getIssueLabelNames(githubIssue);
  const parsedTaskLabels = TaskBoardUtility.parseGuildTaskLabels(labelPrefix, labelNames);
  if (!parsedTaskLabels.isTaskBoardIssue) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_GUILD_TASK_NOT_FOUND);
  }
  return { githubIssue: githubIssue, labelPrefix: labelPrefix, labelNames: labelNames, parsedTaskLabels: parsedTaskLabels };
}

function _lockGuildTaskOrThrow(taskIssueNumber) {
  if (!TaskBoardUtility.tryLockTaskBoardResource(`${TASKBOARD_GUILD_TASK_LOCK_PREFIX}${taskIssueNumber}`)) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_RESOURCE_BUSY_TRY_AGAIN);
  }
}

function _unlockGuildTask(taskIssueNumber) {
  TaskBoardUtility.unlockTaskBoardResource(`${TASKBOARD_GUILD_TASK_LOCK_PREFIX}${taskIssueNumber}`);
}

function _checkAllowedStatusOrThrow(parsedTaskLabels, allowedStatusList) {
  if (!TaskBoardUtility.isStatusAllowedForAction(parsedTaskLabels.taskStatus, allowedStatusList)) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_GUILD_TASK_INVALID_STATUS);
  }
}

function _checkClaimedByMercenaryOrThrow(parsedTaskLabels, mercenaryCode) {
  if (parsedTaskLabels.mercenaryCode !== mercenaryCode) {
    throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_GUILD_TASK_NOT_CLAIMED_BY_MERCENARY);
  }
}

// Ghi label mới (nếu đổi), comment sự kiện, rồi đóng issue nếu cần. Trả về nhiệm vụ sau khi đổi.
async function _applyGuildTaskChange(loadedGuildTask, newLabelNames, taskEvent, issueCloseReason) {
  const taskIssueNumber = loadedGuildTask.githubIssue.number;
  let githubIssue = loadedGuildTask.githubIssue;
  const isLabelChanged = newLabelNames.slice().sort().join('\n') !== loadedGuildTask.labelNames.slice().sort().join('\n');
  if (isLabelChanged) {
    await GithubIssuesAPI.replaceGithubIssueLabels(taskIssueNumber, newLabelNames);
  }
  await GithubIssuesAPI.createGithubIssueComment(taskIssueNumber, TaskBoardUtility.buildTaskEventCommentBody(taskEvent));
  if (issueCloseReason && githubIssue.state === TASKBOARD_GITHUB_ISSUE_OPEN_STATE) {
    githubIssue = await GithubIssuesAPI.updateGithubIssueState(taskIssueNumber, TASKBOARD_GITHUB_ISSUE_CLOSED_STATE, issueCloseReason);
  }
  const parsedTaskLabels = TaskBoardUtility.parseGuildTaskLabels(loadedGuildTask.labelPrefix, newLabelNames);
  return { data: TaskBoardGuildTaskResponseModel.toResponse(githubIssue, parsedTaskLabels), total: 1, totalNextPage: 0 };
}

function _buildStatusChangedLabelNames(loadedGuildTask, newTaskStatus) {
  return TaskBoardUtility.replaceGroupLabelInList(
    loadedGuildTask.labelPrefix,
    loadedGuildTask.labelNames,
    TASKBOARD_GITHUB_LABEL_CONFIG.STATUS_LABEL_GROUP,
    TaskBoardUtility.buildStatusLabelName(loadedGuildTask.labelPrefix, newTaskStatus),
  );
}

async function getGuildTaskListFromTaskBoard(filter = {}, pageNumber = TASKBOARD_DEFAULT_PAGING.PAGE_NUMBER, limit = TASKBOARD_DEFAULT_PAGING.LIMIT) {
  _ensureGithubIssuesConfigured();
  const labelPrefix = _getLabelPrefix();
  const filterLabelNames = [TaskBoardUtility.buildBoardLabelName(labelPrefix)];
  if (filter.taskStatus) {
    filterLabelNames.push(TaskBoardUtility.buildStatusLabelName(labelPrefix, filter.taskStatus));
  }
  if (filter.taskRank) {
    filterLabelNames.push(TaskBoardUtility.buildRankLabelName(labelPrefix, filter.taskRank));
  }
  if (filter.taskCategory) {
    filterLabelNames.push(TaskBoardUtility.buildCategoryLabelName(labelPrefix, filter.taskCategory));
  }
  if (filter.mercenaryCode) {
    filterLabelNames.push(TaskBoardUtility.buildMercenaryLabelName(labelPrefix, filter.mercenaryCode));
  }
  const searchResult = await GithubIssuesAPI.searchGithubIssuesByLabels(filterLabelNames, filter.issueState, pageNumber, limit);
  const data = searchResult.items.map(function (githubIssue) {
    return TaskBoardGuildTaskResponseModel.toResponse(
      githubIssue,
      TaskBoardUtility.parseGuildTaskLabels(labelPrefix, _getIssueLabelNames(githubIssue)),
    );
  });
  return {
    data: data,
    total: searchResult.total_count,
    totalNextPage: TaskBoardUtility.calculatePageTotalNextPage(pageNumber, limit, searchResult.total_count),
  };
}

async function getGuildTaskDetailWithDiscussionHistory(taskIssueNumber, commentPageNumber = TASKBOARD_DEFAULT_PAGING.PAGE_NUMBER) {
  _ensureGithubIssuesConfigured();
  const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
  const githubComments = await GithubIssuesAPI.listGithubIssueComments(taskIssueNumber, commentPageNumber, TASKBOARD_MAX_COMMENT_PAGE_SIZE);
  const discussionHistory = githubComments.map(function (githubComment) {
    return TaskBoardGuildTaskResponseModel.toCommentResponse(githubComment, TaskBoardUtility.parseTaskEventCommentMarker(githubComment.body));
  });
  const guildTask = TaskBoardGuildTaskResponseModel.toResponse(loadedGuildTask.githubIssue, loadedGuildTask.parsedTaskLabels);
  guildTask.discussionHistory = discussionHistory;
  guildTask.totalCommentCount = loadedGuildTask.githubIssue.comments;
  return { data: guildTask, total: 1, totalNextPage: 0 };
}

async function postDiscussionCommentOnGuildTask(taskIssueNumber, actorCode, actorRole, commentContent) {
  _ensureGithubIssuesConfigured();
  const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
  _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.POST_DISCUSSION_COMMENT);
  const currentStatus = loadedGuildTask.parsedTaskLabels.taskStatus;
  return await _applyGuildTaskChange(
    loadedGuildTask,
    loadedGuildTask.labelNames,
    {
      eventType: TASKBOARD_TASK_EVENT_TYPE.DISCUSSION_COMMENT,
      actorCode: actorCode,
      actorRole: actorRole,
      fromStatus: currentStatus,
      toStatus: currentStatus,
      commentContent: commentContent,
      eventAt: new Date().toISOString(),
    },
    undefined,
  );
}

async function claimGuildTaskForMercenaryByLabel(taskIssueNumber, mercenaryCode, claimMessage) {
  _ensureGithubIssuesConfigured();
  _lockGuildTaskOrThrow(taskIssueNumber);
  try {
    const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
    if (loadedGuildTask.parsedTaskLabels.mercenaryCode) {
      throw new Error(TASKBOARD_MODULE_ERROR.TASKBOARD_GUILD_TASK_ALREADY_CLAIMED);
    }
    _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.CLAIM_GUILD_TASK);
    const statusLabelNames = _buildStatusChangedLabelNames(loadedGuildTask, TASKBOARD_GUILD_TASK_STATUS.CLAIMED);
    const newLabelNames = TaskBoardUtility.replaceGroupLabelInList(
      loadedGuildTask.labelPrefix,
      statusLabelNames,
      TASKBOARD_GITHUB_LABEL_CONFIG.MERCENARY_LABEL_GROUP,
      TaskBoardUtility.buildMercenaryLabelName(loadedGuildTask.labelPrefix, mercenaryCode),
    );
    return await _applyGuildTaskChange(
      loadedGuildTask,
      newLabelNames,
      {
        eventType: TASKBOARD_TASK_EVENT_TYPE.TASK_CLAIMED,
        actorCode: mercenaryCode,
        actorRole: TASKBOARD_ACTOR_ROLE.MERCENARY,
        fromStatus: loadedGuildTask.parsedTaskLabels.taskStatus,
        toStatus: TASKBOARD_GUILD_TASK_STATUS.CLAIMED,
        commentContent: claimMessage,
        eventAt: new Date().toISOString(),
      },
      undefined,
    );
  } finally {
    _unlockGuildTask(taskIssueNumber);
  }
}

async function startWorkingOnClaimedGuildTask(taskIssueNumber, mercenaryCode, workPlanContent) {
  _ensureGithubIssuesConfigured();
  _lockGuildTaskOrThrow(taskIssueNumber);
  try {
    const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
    _checkClaimedByMercenaryOrThrow(loadedGuildTask.parsedTaskLabels, mercenaryCode);
    _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.START_WORKING_TASK);
    return await _applyGuildTaskChange(
      loadedGuildTask,
      _buildStatusChangedLabelNames(loadedGuildTask, TASKBOARD_GUILD_TASK_STATUS.IN_PROGRESS),
      {
        eventType: TASKBOARD_TASK_EVENT_TYPE.WORK_STARTED,
        actorCode: mercenaryCode,
        actorRole: TASKBOARD_ACTOR_ROLE.MERCENARY,
        fromStatus: loadedGuildTask.parsedTaskLabels.taskStatus,
        toStatus: TASKBOARD_GUILD_TASK_STATUS.IN_PROGRESS,
        commentContent: workPlanContent,
        eventAt: new Date().toISOString(),
      },
      undefined,
    );
  } finally {
    _unlockGuildTask(taskIssueNumber);
  }
}

async function reportWorkProgressOnGuildTask(taskIssueNumber, mercenaryCode, progressContent) {
  _ensureGithubIssuesConfigured();
  const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
  _checkClaimedByMercenaryOrThrow(loadedGuildTask.parsedTaskLabels, mercenaryCode);
  _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.REPORT_WORK_PROGRESS);
  const currentStatus = loadedGuildTask.parsedTaskLabels.taskStatus;
  return await _applyGuildTaskChange(
    loadedGuildTask,
    loadedGuildTask.labelNames,
    {
      eventType: TASKBOARD_TASK_EVENT_TYPE.PROGRESS_REPORTED,
      actorCode: mercenaryCode,
      actorRole: TASKBOARD_ACTOR_ROLE.MERCENARY,
      fromStatus: currentStatus,
      toStatus: currentStatus,
      commentContent: progressContent,
      eventAt: new Date().toISOString(),
    },
    undefined,
  );
}

async function abandonClaimedGuildTaskAndReleaseIt(taskIssueNumber, mercenaryCode, abandonReason) {
  _ensureGithubIssuesConfigured();
  _lockGuildTaskOrThrow(taskIssueNumber);
  try {
    const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
    _checkClaimedByMercenaryOrThrow(loadedGuildTask.parsedTaskLabels, mercenaryCode);
    _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.ABANDON_CLAIMED_TASK);
    const newLabelNames = TaskBoardUtility.replaceGroupLabelInList(
      loadedGuildTask.labelPrefix,
      _buildStatusChangedLabelNames(loadedGuildTask, TASKBOARD_GUILD_TASK_STATUS.OPEN),
      TASKBOARD_GITHUB_LABEL_CONFIG.MERCENARY_LABEL_GROUP,
      undefined,
    );
    return await _applyGuildTaskChange(
      loadedGuildTask,
      newLabelNames,
      {
        eventType: TASKBOARD_TASK_EVENT_TYPE.TASK_ABANDONED,
        actorCode: mercenaryCode,
        actorRole: TASKBOARD_ACTOR_ROLE.MERCENARY,
        fromStatus: loadedGuildTask.parsedTaskLabels.taskStatus,
        toStatus: TASKBOARD_GUILD_TASK_STATUS.OPEN,
        commentContent: abandonReason,
        eventAt: new Date().toISOString(),
      },
      undefined,
    );
  } finally {
    _unlockGuildTask(taskIssueNumber);
  }
}

async function submitGuildTaskDeliveryForAcceptance(taskIssueNumber, mercenaryCode, deliverySummary, deliverableLinks = []) {
  _ensureGithubIssuesConfigured();
  _lockGuildTaskOrThrow(taskIssueNumber);
  try {
    const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
    _checkClaimedByMercenaryOrThrow(loadedGuildTask.parsedTaskLabels, mercenaryCode);
    _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.SUBMIT_TASK_DELIVERY);
    const extraInfoLines = deliverableLinks.map(function (deliverableLink) {
      return `Sản phẩm bàn giao: ${deliverableLink}`;
    });
    return await _applyGuildTaskChange(
      loadedGuildTask,
      _buildStatusChangedLabelNames(loadedGuildTask, TASKBOARD_GUILD_TASK_STATUS.DELIVERED),
      {
        eventType: TASKBOARD_TASK_EVENT_TYPE.DELIVERY_SUBMITTED,
        actorCode: mercenaryCode,
        actorRole: TASKBOARD_ACTOR_ROLE.MERCENARY,
        fromStatus: loadedGuildTask.parsedTaskLabels.taskStatus,
        toStatus: TASKBOARD_GUILD_TASK_STATUS.DELIVERED,
        extraInfoLines: extraInfoLines,
        commentContent: deliverySummary,
        eventAt: new Date().toISOString(),
      },
      undefined,
    );
  } finally {
    _unlockGuildTask(taskIssueNumber);
  }
}

// Kiểm tra (inspect) sản phẩm bàn giao: đạt → INSPECTED, chưa đạt → REWORK_REQUESTED.
async function inspectDeliveredGuildTaskResult(taskIssueNumber, coordinatorCode, inspectionResult, inspectionReport) {
  _ensureGithubIssuesConfigured();
  _lockGuildTaskOrThrow(taskIssueNumber);
  try {
    const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
    _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.INSPECT_TASK_DELIVERY);
    let newTaskStatus = TASKBOARD_GUILD_TASK_STATUS.REWORK_REQUESTED;
    let eventType = TASKBOARD_TASK_EVENT_TYPE.INSPECTION_FAILED;
    if (inspectionResult === TASKBOARD_INSPECTION_RESULT.PASSED) {
      newTaskStatus = TASKBOARD_GUILD_TASK_STATUS.INSPECTED;
      eventType = TASKBOARD_TASK_EVENT_TYPE.INSPECTION_PASSED;
    }
    return await _applyGuildTaskChange(
      loadedGuildTask,
      _buildStatusChangedLabelNames(loadedGuildTask, newTaskStatus),
      {
        eventType: eventType,
        actorCode: coordinatorCode,
        actorRole: TASKBOARD_ACTOR_ROLE.COORDINATOR,
        fromStatus: loadedGuildTask.parsedTaskLabels.taskStatus,
        toStatus: newTaskStatus,
        commentContent: inspectionReport,
        eventAt: new Date().toISOString(),
      },
      undefined,
    );
  } finally {
    _unlockGuildTask(taskIssueNumber);
  }
}

async function requestReworkOnDeliveredGuildTask(taskIssueNumber, coordinatorCode, reworkReason) {
  _ensureGithubIssuesConfigured();
  _lockGuildTaskOrThrow(taskIssueNumber);
  try {
    const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
    _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.REQUEST_TASK_REWORK);
    return await _applyGuildTaskChange(
      loadedGuildTask,
      _buildStatusChangedLabelNames(loadedGuildTask, TASKBOARD_GUILD_TASK_STATUS.REWORK_REQUESTED),
      {
        eventType: TASKBOARD_TASK_EVENT_TYPE.REWORK_REQUESTED,
        actorCode: coordinatorCode,
        actorRole: TASKBOARD_ACTOR_ROLE.COORDINATOR,
        fromStatus: loadedGuildTask.parsedTaskLabels.taskStatus,
        toStatus: TASKBOARD_GUILD_TASK_STATUS.REWORK_REQUESTED,
        commentContent: reworkReason,
        eventAt: new Date().toISOString(),
      },
      undefined,
    );
  } finally {
    _unlockGuildTask(taskIssueNumber);
  }
}

// Nghiệm thu: ACCEPTED và đóng issue với lý do completed.
async function acceptGuildTaskResultAndCloseIssue(taskIssueNumber, coordinatorCode, acceptanceNote) {
  _ensureGithubIssuesConfigured();
  _lockGuildTaskOrThrow(taskIssueNumber);
  try {
    const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
    _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.ACCEPT_TASK_RESULT);
    return await _applyGuildTaskChange(
      loadedGuildTask,
      _buildStatusChangedLabelNames(loadedGuildTask, TASKBOARD_GUILD_TASK_STATUS.ACCEPTED),
      {
        eventType: TASKBOARD_TASK_EVENT_TYPE.RESULT_ACCEPTED,
        actorCode: coordinatorCode,
        actorRole: TASKBOARD_ACTOR_ROLE.COORDINATOR,
        fromStatus: loadedGuildTask.parsedTaskLabels.taskStatus,
        toStatus: TASKBOARD_GUILD_TASK_STATUS.ACCEPTED,
        commentContent: acceptanceNote,
        eventAt: new Date().toISOString(),
      },
      TASKBOARD_ISSUE_STATE_REASON.COMPLETED,
    );
  } finally {
    _unlockGuildTask(taskIssueNumber);
  }
}

// Đánh giá kết quả sau nghiệm thu: gắn label điểm (1-5) và nhận xét, làm dữ liệu uy tín cho lính đánh thuê.
async function reviewAcceptedGuildTaskResultWithRating(taskIssueNumber, coordinatorCode, taskRating, reviewContent) {
  _ensureGithubIssuesConfigured();
  _lockGuildTaskOrThrow(taskIssueNumber);
  try {
    const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
    _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.REVIEW_TASK_RESULT);
    const newLabelNames = TaskBoardUtility.replaceGroupLabelInList(
      loadedGuildTask.labelPrefix,
      _buildStatusChangedLabelNames(loadedGuildTask, TASKBOARD_GUILD_TASK_STATUS.REVIEWED),
      TASKBOARD_GITHUB_LABEL_CONFIG.RATING_LABEL_GROUP,
      TaskBoardUtility.buildRatingLabelName(loadedGuildTask.labelPrefix, taskRating),
    );
    return await _applyGuildTaskChange(
      loadedGuildTask,
      newLabelNames,
      {
        eventType: TASKBOARD_TASK_EVENT_TYPE.RESULT_REVIEWED,
        actorCode: coordinatorCode,
        actorRole: TASKBOARD_ACTOR_ROLE.COORDINATOR,
        fromStatus: loadedGuildTask.parsedTaskLabels.taskStatus,
        toStatus: TASKBOARD_GUILD_TASK_STATUS.REVIEWED,
        extraInfoLines: [`Điểm đánh giá: ${taskRating}/${TASKBOARD_TASK_RATING_RANGE.MAX_TASK_RATING}`],
        commentContent: reviewContent,
        eventAt: new Date().toISOString(),
      },
      undefined,
    );
  } finally {
    _unlockGuildTask(taskIssueNumber);
  }
}

async function cancelGuildTaskAndCloseIssue(taskIssueNumber, coordinatorCode, cancelReason) {
  _ensureGithubIssuesConfigured();
  _lockGuildTaskOrThrow(taskIssueNumber);
  try {
    const loadedGuildTask = await _loadGuildTaskOrThrow(taskIssueNumber);
    _checkAllowedStatusOrThrow(loadedGuildTask.parsedTaskLabels, TASKBOARD_ALLOWED_STATUS_BEFORE_ACTION.CANCEL_GUILD_TASK);
    return await _applyGuildTaskChange(
      loadedGuildTask,
      _buildStatusChangedLabelNames(loadedGuildTask, TASKBOARD_GUILD_TASK_STATUS.CANCELLED),
      {
        eventType: TASKBOARD_TASK_EVENT_TYPE.TASK_CANCELLED,
        actorCode: coordinatorCode,
        actorRole: TASKBOARD_ACTOR_ROLE.COORDINATOR,
        fromStatus: loadedGuildTask.parsedTaskLabels.taskStatus,
        toStatus: TASKBOARD_GUILD_TASK_STATUS.CANCELLED,
        commentContent: cancelReason,
        eventAt: new Date().toISOString(),
      },
      TASKBOARD_ISSUE_STATE_REASON.NOT_PLANNED,
    );
  } finally {
    _unlockGuildTask(taskIssueNumber);
  }
}

function _buildFixedLabelDefinitionList(labelPrefix) {
  const labelDefinitions = [
    {
      labelName: TaskBoardUtility.buildBoardLabelName(labelPrefix),
      labelColor: TASKBOARD_GITHUB_LABEL_COLOR.BOARD_LABEL_COLOR,
      labelDescription: `${TASKBOARD_LABEL_DESCRIPTION_PREFIX}: nhiệm vụ thuộc bảng ${labelPrefix}`,
    },
  ];
  Object.values(TASKBOARD_GUILD_TASK_STATUS).forEach(function (taskStatus) {
    labelDefinitions.push({
      labelName: TaskBoardUtility.buildStatusLabelName(labelPrefix, taskStatus),
      labelColor: TASKBOARD_GITHUB_LABEL_COLOR.STATUS_LABEL_COLOR,
      labelDescription: `${TASKBOARD_LABEL_DESCRIPTION_PREFIX}: trạng thái ${taskStatus}`,
    });
  });
  Object.values(TASKBOARD_GUILD_TASK_RANK).forEach(function (taskRank) {
    labelDefinitions.push({
      labelName: TaskBoardUtility.buildRankLabelName(labelPrefix, taskRank),
      labelColor: TASKBOARD_GITHUB_LABEL_COLOR.RANK_LABEL_COLOR,
      labelDescription: `${TASKBOARD_LABEL_DESCRIPTION_PREFIX}: hạng ${taskRank}`,
    });
  });
  Object.values(TASKBOARD_GUILD_TASK_CATEGORY).forEach(function (taskCategory) {
    labelDefinitions.push({
      labelName: TaskBoardUtility.buildCategoryLabelName(labelPrefix, taskCategory),
      labelColor: TASKBOARD_GITHUB_LABEL_COLOR.CATEGORY_LABEL_COLOR,
      labelDescription: `${TASKBOARD_LABEL_DESCRIPTION_PREFIX}: nhóm ${taskCategory}`,
    });
  });
  for (let taskRating = TASKBOARD_TASK_RATING_RANGE.MIN_TASK_RATING; taskRating <= TASKBOARD_TASK_RATING_RANGE.MAX_TASK_RATING; taskRating++) {
    labelDefinitions.push({
      labelName: TaskBoardUtility.buildRatingLabelName(labelPrefix, taskRating),
      labelColor: TASKBOARD_GITHUB_LABEL_COLOR.RATING_LABEL_COLOR,
      labelDescription: `${TASKBOARD_LABEL_DESCRIPTION_PREFIX}: điểm đánh giá ${taskRating}`,
    });
  }
  return labelDefinitions;
}

// Tạo sẵn bộ label cố định (board, status, rank, category, rating) với màu và mô tả.
// Label mercenary:<CODE> được GitHub tự tạo khi lần đầu gắn.
async function initializeTaskBoardGithubLabelSet() {
  _ensureGithubIssuesConfigured();
  const labelDefinitions = _buildFixedLabelDefinitionList(_getLabelPrefix());
  const createdLabelNames = [];
  const existingLabelNames = [];
  for (const labelDefinition of labelDefinitions) {
    const isCreated = await GithubIssuesAPI.createGithubRepositoryLabel(
      labelDefinition.labelName,
      labelDefinition.labelColor,
      labelDefinition.labelDescription,
    );
    if (isCreated) {
      createdLabelNames.push(labelDefinition.labelName);
    } else {
      existingLabelNames.push(labelDefinition.labelName);
    }
  }
  return {
    data: { createdLabelNames: createdLabelNames, existingLabelNames: existingLabelNames },
    total: labelDefinitions.length,
    totalNextPage: 0,
  };
}

module.exports = {
  abandonClaimedGuildTaskAndReleaseIt,
  acceptGuildTaskResultAndCloseIssue,
  cancelGuildTaskAndCloseIssue,
  claimGuildTaskForMercenaryByLabel,
  getGuildTaskDetailWithDiscussionHistory,
  getGuildTaskListFromTaskBoard,
  initializeTaskBoardGithubLabelSet,
  inspectDeliveredGuildTaskResult,
  postDiscussionCommentOnGuildTask,
  reportWorkProgressOnGuildTask,
  requestReworkOnDeliveredGuildTask,
  reviewAcceptedGuildTaskResultWithRating,
  startWorkingOnClaimedGuildTask,
  submitGuildTaskDeliveryForAcceptance,
};
