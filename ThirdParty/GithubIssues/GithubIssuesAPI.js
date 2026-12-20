'use strict';

// Wrapper GitHub REST API cho Issues, Labels, Comments. Chỉ gọi API gốc, không chứa nghiệp vụ.
// Cấu hình đọc lúc gọi để đổi env không cần sửa code:
//   TASKBOARD_GITHUB_TOKEN        : token có quyền Issues read/write trên repo lưu nhiệm vụ
//   TASKBOARD_GITHUB_REPO_OWNER   : owner của repo lưu nhiệm vụ
//   TASKBOARD_GITHUB_REPO_NAME    : tên repo lưu nhiệm vụ
//   TASKBOARD_GITHUB_API_BASE_URL : mặc định https://api.github.com (đổi khi dùng GitHub Enterprise hoặc mock test)
require('dotenv').config();
const axios = require('axios');

const GITHUB_ISSUES_DEFAULT_API_BASE_URL = 'https://api.github.com';
const GITHUB_ISSUES_API_VERSION_HEADER = '2022-11-28';
const GITHUB_ISSUES_ACCEPT_HEADER = 'application/vnd.github+json';
const GITHUB_ISSUES_USER_AGENT_HEADER = 'NovariaceTaskBoardService';
const GITHUB_ISSUES_REQUEST_TIMEOUT_MS = 20000;
const GITHUB_ISSUES_NOT_FOUND_STATUS = 404;
const GITHUB_ISSUES_ALREADY_EXISTS_STATUS = 422;
const GITHUB_ISSUES_ERROR_LOG_PREFIX = '[GithubIssuesAPI] request failed:';
const GITHUB_ISSUES_NOT_CONFIGURED_ERROR = 'GITHUB_ISSUES_NOT_CONFIGURED';
const GITHUB_ISSUES_REQUEST_FAILED_ERROR = 'GITHUB_ISSUES_REQUEST_FAILED';

function _getGithubIssuesApiConfig() {
  return {
    githubToken: process.env.TASKBOARD_GITHUB_TOKEN,
    repoOwner: process.env.TASKBOARD_GITHUB_REPO_OWNER,
    repoName: process.env.TASKBOARD_GITHUB_REPO_NAME,
    apiBaseUrl: process.env.TASKBOARD_GITHUB_API_BASE_URL || GITHUB_ISSUES_DEFAULT_API_BASE_URL,
  };
}

function isGithubIssuesApiConfigured() {
  const apiConfig = _getGithubIssuesApiConfig();
  return Boolean(apiConfig.githubToken && apiConfig.repoOwner && apiConfig.repoName);
}

async function _sendGithubRequest(httpMethod, relativeUrl, requestBody, queryParams) {
  const apiConfig = _getGithubIssuesApiConfig();
  if (!isGithubIssuesApiConfigured()) {
    throw new Error(GITHUB_ISSUES_NOT_CONFIGURED_ERROR);
  }
  try {
    const response = await axios({
      method: httpMethod,
      url: `${apiConfig.apiBaseUrl}${relativeUrl}`,
      data: requestBody,
      params: queryParams,
      timeout: GITHUB_ISSUES_REQUEST_TIMEOUT_MS,
      headers: {
        Accept: GITHUB_ISSUES_ACCEPT_HEADER,
        Authorization: `Bearer ${apiConfig.githubToken}`,
        'User-Agent': GITHUB_ISSUES_USER_AGENT_HEADER,
        'X-GitHub-Api-Version': GITHUB_ISSUES_API_VERSION_HEADER,
      },
    });
    return response.data;
  } catch (error) {
    const responseStatus = error.response ? error.response.status : undefined;
    console.error(GITHUB_ISSUES_ERROR_LOG_PREFIX, httpMethod, relativeUrl, responseStatus, error.message);
    const requestError = new Error(GITHUB_ISSUES_REQUEST_FAILED_ERROR);
    requestError.responseStatus = responseStatus;
    requestError.isGithubIssuesApiError = true;
    throw requestError;
  }
}

function _getRepositoryPath() {
  const apiConfig = _getGithubIssuesApiConfig();
  return `/repos/${encodeURIComponent(apiConfig.repoOwner)}/${encodeURIComponent(apiConfig.repoName)}`;
}

async function createGithubIssue(issueTitle, issueBody, labelNames) {
  return await _sendGithubRequest('POST', `${_getRepositoryPath()}/issues`, { title: issueTitle, body: issueBody, labels: labelNames }, undefined);
}

async function getGithubIssueByNumber(issueNumber) {
  try {
    return await _sendGithubRequest('GET', `${_getRepositoryPath()}/issues/${issueNumber}`, undefined, undefined);
  } catch (error) {
    if (error.responseStatus === GITHUB_ISSUES_NOT_FOUND_STATUS) {
      return undefined;
    }
    throw error;
  }
}

// Tìm issue theo danh sách label (AND). issueState: open | closed | undefined (mọi trạng thái).
async function searchGithubIssuesByLabels(labelNames, issueState, pageNumber, perPage) {
  const apiConfig = _getGithubIssuesApiConfig();
  const queryParts = [`repo:${apiConfig.repoOwner}/${apiConfig.repoName}`, 'is:issue'];
  labelNames.forEach(function (labelName) {
    queryParts.push(`label:"${labelName}"`);
  });
  if (issueState) {
    queryParts.push(`state:${issueState}`);
  }
  return await _sendGithubRequest('GET', '/search/issues', undefined, {
    q: queryParts.join(' '),
    sort: 'created',
    order: 'desc',
    page: pageNumber,
    per_page: perPage,
  });
}

async function createGithubIssueComment(issueNumber, commentBody) {
  return await _sendGithubRequest('POST', `${_getRepositoryPath()}/issues/${issueNumber}/comments`, { body: commentBody }, undefined);
}

async function listGithubIssueComments(issueNumber, pageNumber, perPage) {
  return await _sendGithubRequest('GET', `${_getRepositoryPath()}/issues/${issueNumber}/comments`, undefined, {
    page: pageNumber,
    per_page: perPage,
  });
}

// Ghi đè toàn bộ label của issue bằng danh sách mới (label chưa tồn tại sẽ được GitHub tự tạo).
async function replaceGithubIssueLabels(issueNumber, labelNames) {
  return await _sendGithubRequest('PUT', `${_getRepositoryPath()}/issues/${issueNumber}/labels`, { labels: labelNames }, undefined);
}

async function updateGithubIssueState(issueNumber, issueState, stateReason) {
  return await _sendGithubRequest(
    'PATCH',
    `${_getRepositoryPath()}/issues/${issueNumber}`,
    { state: issueState, state_reason: stateReason },
    undefined,
  );
}

// Tạo label trong repo. Trả về false nếu label đã tồn tại.
async function createGithubRepositoryLabel(labelName, labelColor, labelDescription) {
  try {
    await _sendGithubRequest(
      'POST',
      `${_getRepositoryPath()}/labels`,
      { name: labelName, color: labelColor, description: labelDescription },
      undefined,
    );
    return true;
  } catch (error) {
    if (error.responseStatus === GITHUB_ISSUES_ALREADY_EXISTS_STATUS) {
      return false;
    }
    throw error;
  }
}

module.exports = {
  createGithubIssue,
  createGithubIssueComment,
  createGithubRepositoryLabel,
  getGithubIssueByNumber,
  isGithubIssuesApiConfigured,
  listGithubIssueComments,
  replaceGithubIssueLabels,
  searchGithubIssuesByLabels,
  updateGithubIssueState,
};
