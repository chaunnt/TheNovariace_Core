'use strict';

// Hàm thuần JavaScript cho label và comment sự kiện của TaskBoard. Không gọi database, không gọi API ngoài.
const {
  TASKBOARD_ACTOR_ROLE,
  TASKBOARD_GITHUB_LABEL_CONFIG,
  TASKBOARD_GUILD_TASK_CATEGORY,
  TASKBOARD_GUILD_TASK_RANK,
  TASKBOARD_GUILD_TASK_STATUS,
  TASKBOARD_TASK_EVENT_TYPE,
  TASKBOARD_TASK_RATING_RANGE,
} = require('./TaskBoardConstants');

const TASKBOARD_EVENT_MARKER_PATTERN = /^<!-- taskboard-event (\{[^\n]*\}) -->/;
const TASKBOARD_EVENT_MARKER_TEMPLATE_START = '<!-- taskboard-event ';
const TASKBOARD_EVENT_MARKER_TEMPLATE_END = ' -->';
const TASKBOARD_ENUM_WORD_SEPARATOR = '_';
const TASKBOARD_LABEL_WORD_SEPARATOR = '-';
const TASKBOARD_EVENT_TITLE_BY_TYPE = {
  TASK_PUBLISHED: 'Nhiệm vụ được đăng lên bảng',
  DISCUSSION_COMMENT: 'Thảo luận',
  TASK_CLAIMED: 'Nhận nhiệm vụ',
  WORK_STARTED: 'Bắt đầu thực hiện',
  PROGRESS_REPORTED: 'Báo cáo tiến độ',
  TASK_ABANDONED: 'Trả lại nhiệm vụ',
  DELIVERY_SUBMITTED: 'Bàn giao kết quả',
  INSPECTION_PASSED: 'Kiểm tra kết quả: đạt',
  INSPECTION_FAILED: 'Kiểm tra kết quả: chưa đạt',
  REWORK_REQUESTED: 'Yêu cầu làm lại',
  RESULT_ACCEPTED: 'Nghiệm thu',
  RESULT_REVIEWED: 'Đánh giá kết quả',
  TASK_CANCELLED: 'Huỷ nhiệm vụ',
};
const TASKBOARD_ACTOR_ROLE_TITLE = {
  MERCENARY: 'lính đánh thuê',
  COORDINATOR: 'điều phối viên',
};

function getTaskBoardLabelPrefix(rawLabelPrefix) {
  if (typeof rawLabelPrefix === 'string' && TASKBOARD_GITHUB_LABEL_CONFIG.LABEL_PREFIX_PATTERN.test(rawLabelPrefix)) {
    return rawLabelPrefix;
  }
  return TASKBOARD_GITHUB_LABEL_CONFIG.DEFAULT_LABEL_PREFIX;
}

function _convertEnumValueToLabelValue(enumValue) {
  return enumValue.toLowerCase().split(TASKBOARD_ENUM_WORD_SEPARATOR).join(TASKBOARD_LABEL_WORD_SEPARATOR);
}

function _convertLabelValueToEnumValue(labelValue) {
  return labelValue.toUpperCase().split(TASKBOARD_LABEL_WORD_SEPARATOR).join(TASKBOARD_ENUM_WORD_SEPARATOR);
}

function _buildGroupLabelName(labelPrefix, labelGroup, labelValue) {
  const separator = TASKBOARD_GITHUB_LABEL_CONFIG.LABEL_PART_SEPARATOR;
  return `${labelPrefix}${separator}${labelGroup}${separator}${labelValue}`;
}

function _getGroupLabelStart(labelPrefix, labelGroup) {
  const separator = TASKBOARD_GITHUB_LABEL_CONFIG.LABEL_PART_SEPARATOR;
  return `${labelPrefix}${separator}${labelGroup}${separator}`;
}

function buildBoardLabelName(labelPrefix) {
  return `${labelPrefix}${TASKBOARD_GITHUB_LABEL_CONFIG.LABEL_PART_SEPARATOR}${TASKBOARD_GITHUB_LABEL_CONFIG.BOARD_LABEL_SUFFIX}`;
}

function buildStatusLabelName(labelPrefix, taskStatus) {
  return _buildGroupLabelName(labelPrefix, TASKBOARD_GITHUB_LABEL_CONFIG.STATUS_LABEL_GROUP, _convertEnumValueToLabelValue(taskStatus));
}

function buildMercenaryLabelName(labelPrefix, mercenaryCode) {
  return _buildGroupLabelName(labelPrefix, TASKBOARD_GITHUB_LABEL_CONFIG.MERCENARY_LABEL_GROUP, mercenaryCode);
}

function buildRankLabelName(labelPrefix, taskRank) {
  return _buildGroupLabelName(labelPrefix, TASKBOARD_GITHUB_LABEL_CONFIG.RANK_LABEL_GROUP, taskRank);
}

function buildCategoryLabelName(labelPrefix, taskCategory) {
  return _buildGroupLabelName(labelPrefix, TASKBOARD_GITHUB_LABEL_CONFIG.CATEGORY_LABEL_GROUP, _convertEnumValueToLabelValue(taskCategory));
}

function buildRatingLabelName(labelPrefix, taskRating) {
  return _buildGroupLabelName(labelPrefix, TASKBOARD_GITHUB_LABEL_CONFIG.RATING_LABEL_GROUP, String(taskRating));
}

function _findGroupLabelValue(labelPrefix, labelNames, labelGroup) {
  const groupLabelStart = _getGroupLabelStart(labelPrefix, labelGroup);
  const matchedLabel = labelNames.find(function (labelName) {
    return labelName.startsWith(groupLabelStart);
  });
  if (!matchedLabel) {
    return undefined;
  }
  return matchedLabel.slice(groupLabelStart.length);
}

function _findEnumValueFromLabels(labelPrefix, labelNames, labelGroup, enumConstant) {
  const labelValue = _findGroupLabelValue(labelPrefix, labelNames, labelGroup);
  if (!labelValue) {
    return undefined;
  }
  const enumValue = _convertLabelValueToEnumValue(labelValue);
  if (Object.values(enumConstant).includes(enumValue)) {
    return enumValue;
  }
  return undefined;
}

// Đọc thông tin nhiệm vụ từ label của issue. Label của nơi khác dùng chung tài khoản GitHub không bị ảnh hưởng.
function parseGuildTaskLabels(labelPrefix, labelNames) {
  const ratingValue = Number(_findGroupLabelValue(labelPrefix, labelNames, TASKBOARD_GITHUB_LABEL_CONFIG.RATING_LABEL_GROUP));
  const isValidRating =
    Number.isInteger(ratingValue) &&
    ratingValue >= TASKBOARD_TASK_RATING_RANGE.MIN_TASK_RATING &&
    ratingValue <= TASKBOARD_TASK_RATING_RANGE.MAX_TASK_RATING;
  return {
    isTaskBoardIssue: labelNames.includes(buildBoardLabelName(labelPrefix)),
    taskStatus: _findEnumValueFromLabels(labelPrefix, labelNames, TASKBOARD_GITHUB_LABEL_CONFIG.STATUS_LABEL_GROUP, TASKBOARD_GUILD_TASK_STATUS),
    mercenaryCode: _findGroupLabelValue(labelPrefix, labelNames, TASKBOARD_GITHUB_LABEL_CONFIG.MERCENARY_LABEL_GROUP),
    taskRank: _findEnumValueFromLabels(labelPrefix, labelNames, TASKBOARD_GITHUB_LABEL_CONFIG.RANK_LABEL_GROUP, TASKBOARD_GUILD_TASK_RANK),
    taskCategory: _findEnumValueFromLabels(
      labelPrefix,
      labelNames,
      TASKBOARD_GITHUB_LABEL_CONFIG.CATEGORY_LABEL_GROUP,
      TASKBOARD_GUILD_TASK_CATEGORY,
    ),
    taskRating: isValidRating ? ratingValue : undefined,
  };
}

// Bỏ mọi label thuộc nhóm labelGroup rồi thêm newLabelName (nếu có). Label khác giữ nguyên.
function replaceGroupLabelInList(labelPrefix, labelNames, labelGroup, newLabelName) {
  const groupLabelStart = _getGroupLabelStart(labelPrefix, labelGroup);
  const keptLabelNames = labelNames.filter(function (labelName) {
    return !labelName.startsWith(groupLabelStart);
  });
  if (newLabelName) {
    keptLabelNames.push(newLabelName);
  }
  return keptLabelNames;
}

function isStatusAllowedForAction(taskStatus, allowedStatusList) {
  return allowedStatusList.includes(taskStatus);
}

// Comment sự kiện: dòng đầu là marker JSON để agent đọc máy, phần sau là nội dung cho người đọc.
// Chỉ marker ở đầu comment mới được tin, để nội dung người dùng không giả mạo được người thực hiện.
function buildTaskEventCommentBody(taskEvent) {
  const eventMarker = {
    eventType: taskEvent.eventType,
    actorCode: taskEvent.actorCode,
    actorRole: taskEvent.actorRole,
    fromStatus: taskEvent.fromStatus,
    toStatus: taskEvent.toStatus,
    eventAt: taskEvent.eventAt,
  };
  const lines = [
    `${TASKBOARD_EVENT_MARKER_TEMPLATE_START}${JSON.stringify(eventMarker)}${TASKBOARD_EVENT_MARKER_TEMPLATE_END}`,
    `**[TaskBoard] ${TASKBOARD_EVENT_TITLE_BY_TYPE[taskEvent.eventType]}**`,
    '',
    `- Người thực hiện: \`${taskEvent.actorCode}\` (${TASKBOARD_ACTOR_ROLE_TITLE[taskEvent.actorRole]})`,
  ];
  if (taskEvent.fromStatus !== taskEvent.toStatus) {
    lines.push(`- Trạng thái: \`${taskEvent.fromStatus}\` → \`${taskEvent.toStatus}\``);
  }
  if (taskEvent.extraInfoLines) {
    taskEvent.extraInfoLines.forEach(function (extraInfoLine) {
      lines.push(`- ${extraInfoLine}`);
    });
  }
  if (taskEvent.commentContent) {
    lines.push('', taskEvent.commentContent);
  }
  return lines.join('\n');
}

function parseTaskEventCommentMarker(commentBody) {
  if (typeof commentBody !== 'string') {
    return undefined;
  }
  const markerMatch = commentBody.match(TASKBOARD_EVENT_MARKER_PATTERN);
  if (!markerMatch) {
    return undefined;
  }
  try {
    const eventMarker = JSON.parse(markerMatch[1]);
    if (
      !Object.values(TASKBOARD_TASK_EVENT_TYPE).includes(eventMarker.eventType) ||
      !Object.values(TASKBOARD_ACTOR_ROLE).includes(eventMarker.actorRole)
    ) {
      return undefined;
    }
    return eventMarker;
  } catch (error) {
    return undefined;
  }
}

// Nội dung issue công khai: không đưa liên hệ người gửi (requesterContactInfo) lên GitHub.
function buildGuildTaskIssueBody(taskRequest, taskRank, taskCategory, coordinatorCode, coordinatorNote) {
  const lines = [
    taskRequest.requestDescription,
    '',
    '---',
    `- Hạng nhiệm vụ: \`${taskRank}\``,
    `- Nhóm công việc: \`${taskCategory}\``,
    `- Người gửi yêu cầu: ${taskRequest.requesterName}`,
  ];
  if (taskRequest.expectedRewardNote) {
    lines.push(`- Thù lao / phần thưởng: ${taskRequest.expectedRewardNote}`);
  }
  if (taskRequest.expectedDeadlineDate) {
    lines.push(`- Hạn mong muốn: ${taskRequest.expectedDeadlineDate}`);
  }
  lines.push(`- Điều phối viên đăng: \`${coordinatorCode}\``);
  lines.push(`- Mã yêu cầu gốc: ${taskRequest.taskRequestId}`);
  if (coordinatorNote) {
    lines.push('', '**Ghi chú điều phối:**', coordinatorNote);
  }
  return lines.join('\n');
}

// Khoá trong process để 2 thao tác cùng lúc trên một issue/yêu cầu không ghi đè label của nhau.
// Chỉ đúng khi chạy một instance, giống giới hạn của LocalStorageFunctions.
const taskBoardBusyResourceKeys = new Set();

function tryLockTaskBoardResource(resourceKey) {
  if (taskBoardBusyResourceKeys.has(resourceKey)) {
    return false;
  }
  taskBoardBusyResourceKeys.add(resourceKey);
  return true;
}

function unlockTaskBoardResource(resourceKey) {
  taskBoardBusyResourceKeys.delete(resourceKey);
}

function calculatePageTotalNextPage(pageNumber, limit, totalCount) {
  return Math.min(limit, Math.max(0, totalCount - pageNumber * limit));
}

module.exports = {
  buildBoardLabelName,
  buildCategoryLabelName,
  buildGuildTaskIssueBody,
  buildMercenaryLabelName,
  buildRankLabelName,
  buildRatingLabelName,
  buildStatusLabelName,
  buildTaskEventCommentBody,
  calculatePageTotalNextPage,
  getTaskBoardLabelPrefix,
  isStatusAllowedForAction,
  parseGuildTaskLabels,
  parseTaskEventCommentMarker,
  replaceGroupLabelInList,
  tryLockTaskBoardResource,
  unlockTaskBoardResource,
};
