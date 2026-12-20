'use strict';

function toResponse(record) {
  return {
    taskRequestId: record.taskRequestId,
    requestTitle: record.requestTitle,
    requestDescription: record.requestDescription,
    requesterName: record.requesterName,
    requesterContactInfo: record.requesterContactInfo,
    requestCategory: record.requestCategory,
    suggestedTaskRank: record.suggestedTaskRank,
    expectedRewardNote: record.expectedRewardNote,
    expectedDeadlineDate: record.expectedDeadlineDate,
    requestStatus: record.requestStatus,
    coordinatorCode: record.coordinatorCode,
    coordinatorNote: record.coordinatorNote,
    githubIssueNumber: record.githubIssueNumber,
    githubIssueUrl: record.githubIssueUrl,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

module.exports = { toResponse };
