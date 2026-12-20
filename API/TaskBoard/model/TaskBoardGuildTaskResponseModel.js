'use strict';

function toResponse(githubIssue, parsedTaskLabels) {
  return {
    taskIssueNumber: githubIssue.number,
    taskTitle: githubIssue.title,
    taskDescription: githubIssue.body || '',
    taskStatus: parsedTaskLabels.taskStatus,
    taskRank: parsedTaskLabels.taskRank,
    taskCategory: parsedTaskLabels.taskCategory,
    mercenaryCode: parsedTaskLabels.mercenaryCode,
    taskRating: parsedTaskLabels.taskRating,
    issueState: githubIssue.state,
    issueUrl: githubIssue.html_url,
    createdAt: githubIssue.created_at,
    updatedAt: githubIssue.updated_at,
    closedAt: githubIssue.closed_at,
  };
}

function toCommentResponse(githubComment, taskEventMarker) {
  return {
    commentId: githubComment.id,
    eventType: taskEventMarker ? taskEventMarker.eventType : undefined,
    actorCode: taskEventMarker ? taskEventMarker.actorCode : undefined,
    actorRole: taskEventMarker ? taskEventMarker.actorRole : undefined,
    fromStatus: taskEventMarker ? taskEventMarker.fromStatus : undefined,
    toStatus: taskEventMarker ? taskEventMarker.toStatus : undefined,
    commentBody: githubComment.body,
    commentUrl: githubComment.html_url,
    createdAt: githubComment.created_at,
  };
}

module.exports = { toCommentResponse, toResponse };
