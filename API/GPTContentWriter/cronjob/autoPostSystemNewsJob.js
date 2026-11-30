'use strict';
const moment = require('moment');

const { STATION_NEW_CATEGORIES } = require('../GPTContentWriterConstants');
const { JOB_IDS } = require('../../../cron/JobStatus');

const Logger = require('../../ApiUtils/Logging');
const StationNewsResourceAccess = require('../resourceAccess/GPTContentWriterResourceAccess');
const StationNewsFunctionsPostContent = require('../GPTContentWriterFunctions_PostContent');
const StationNewsFunctions = require('../StationNewsFunctions');
const { completeSystemJob, startSystemJob, shouldStartRunningJob } = require('../../ScheduledJobs/ScheduledJobsFunction');

const AUTO_POST_SYSTEM_NEWS_FUNCTIONS = {
  PROMOTE_STATION_TTDK: 'PROMOTE_STATION_TTDK', //Viết bài giới thiệu đối tác đăng kiểm
  PROMOTE_STATION_BAODUONG_OTO: 'PROMOTE_STATION_BAODUONG_OTO', //Viết bài giới thiệu đối tác bảo dưỡng ô tô
  PROMOTE_TOOLS_SALADINXTRA: 'PROMOTE_TOOLS_SALADINXTRA', //Viết bài giới thiệu các công cụ SaladinXTra
  PROMOTE_INVITE_AGENT_INSURRANCE: 'PROMOTE_INVITE_AGENT_INSURANCE', //Viết bài giới thiệu mời gọi đại lý bảo hiểm
  PROMOTE_UPSALE_INSURANCE_TNDSOTO: 'PROMOTE_UPSALE_INSURANCE_TNDSOTO', //Viết bài giới thiệu upsale bảo hiểm TNDS ô tô
};

const DEFAULT_NEWS_CATEGORY = STATION_NEW_CATEGORIES.GENERAL_NEWS;
const DEFAULT_NEWS_ORDINAL = 10;

// Lich dang bai theo key ghep tu thu (ISO weekday) - gio - phut.
// Vi du: 1-0700, 2-0700.
const AUTO_SCHEDULE_FOR_SYSTEM_POST = {
  '1-0730': [AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_STATION_TTDK],
  '2-0730': [AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_STATION_BAODUONG_OTO],
  '3-0730': [AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_TOOLS_SALADINXTRA],
  '4-0730': [AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_INVITE_AGENT_INSURRANCE],
  '5-0730': [AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_UPSALE_INSURANCE_TNDSOTO],
  '6-0730': [AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_STATION_TTDK],
};

function _resolveCurrentSchedule() {
  const now = moment();
  const currentWeekday = now.isoWeekday();
  const currentTimeSlot = now.format('HHmm');
  const currentScheduleKey = `${currentWeekday}-${currentTimeSlot}`;

  const taskData = AUTO_SCHEDULE_FOR_SYSTEM_POST[currentScheduleKey];
  if (!taskData) {
    return AUTO_SCHEDULE_FOR_SYSTEM_POST['1-0730'];
    // return [];
  }

  return Array.isArray(taskData) ? taskData : [taskData];
}

function _getTaskNameByTaskCode(taskCode) {
  switch (taskCode) {
    case AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_STATION_TTDK:
      return 'Quang cao trung tam dang kiem';
    case AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_STATION_BAODUONG_OTO:
      return 'Quang cao bao duong de dang kiem';
    default:
      return '';
  }
}

async function _getPostContentByTaskCode(taskCode) {
  switch (taskCode) {
    case AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_STATION_TTDK:
      return StationNewsFunctionsPostContent.createPostContentForDangKiem;
    case AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_STATION_BAODUONG_OTO:
      return StationNewsFunctionsPostContent.createPostContentForBaoDuong;
    case AUTO_POST_SYSTEM_NEWS_FUNCTIONS.PROMOTE_TOOLS_SALADINXTRA:
      return StationNewsFunctionsPostContent.createPostContentForSaladinXtra;
    default:
      return null;
  }
}

async function _createPostByTaskCode(taskCode) {
  try {
    console.log(`AUTO POST SYSTEM NEWS: create post for taskCode ${taskCode}`);
    const createPostContent = await _getPostContentByTaskCode(taskCode);
    if (!createPostContent) {
      Logger.info(`AUTO POST SYSTEM NEWS SKIP: unsupported taskCode ${taskCode}`);
      return null;
    }

    const postData = await createPostContent();
    if (!postData) {
      Logger.info(`AUTO POST SYSTEM NEWS SKIP: unsupported taskCode ${taskCode}`);
      return null;
    }

    const _newPostData = {
      stationNewsTitle: postData.stationNewsTitle || postData.title,
      stationNewsContent: postData.stationNewsContent || postData.content,
      stationNewsCategories: postData.stationNewsCategories || DEFAULT_NEWS_CATEGORY,
      stationNewsExpirationDate: postData.stationNewsExpirationDate || null,
      ordinalNumber: postData.ordinalNumber || DEFAULT_NEWS_ORDINAL,
      stationNewsAvatar: postData.stationNewsAvatar || '',
      stationsId: null,
      createdBy: 0,
    };
    await StationNewsResourceAccess.insert(_newPostData);
    console.log(_newPostData);
    Logger.info(`AUTO POST SYSTEM NEWS: create post success for taskCode ${taskCode}`);
    return postData;
  } catch (error) {
    Logger.error(__filename, error);
    Logger.info(`AUTO POST SYSTEM NEWS: create post failed for taskCode ${taskCode}`);
    return null;
  }
}

async function _notifyAllUsers(taskName, postData) {
  return StationNewsFunctions.pushNotifyNewsToUsers({
    notificationTitle: 'Có tin tức mới!',
    notificationContent: postData && postData.title ? postData.title : taskName,
    otherData: 'https://ttdk.com.vn',
  });
}

async function _runAutoPostTask(taskCode) {
  const taskName = _getTaskNameByTaskCode(taskCode);
  if (!taskName) {
    Logger.info(`AUTO POST SYSTEM NEWS SKIP: unsupported taskCode ${taskCode}`);
    return null;
  }

  Logger.info(`AUTO POST SYSTEM NEWS TASK START: ${taskName}`);

  try {
    const postData = await _createPostByTaskCode(taskCode);
    if (!postData) {
      return null;
    }

    console.log(postData);
    // await _notifyAllUsers(taskName, postData);

    Logger.info(`AUTO POST SYSTEM NEWS TASK DONE: ${taskName}`);
    return postData;
  } catch (error) {
    Logger.error(__filename, error);
    Logger.info(`AUTO POST SYSTEM NEWS TASK FAILED: ${taskName}`);
    return null;
  }
}

async function autoCreatePostForSystemNews() {
  Logger.info('AUTO POST SYSTEM NEWS START');
  try {
    const currentTaskList = _resolveCurrentSchedule();

    if (currentTaskList.length === 0) {
      Logger.info('AUTO POST SYSTEM NEWS SKIP: no task for current weekday/time slot');
      return true;
    }

    for (let i = 0; i < currentTaskList.length; i++) {
      const taskCode = currentTaskList[i];
      await _runAutoPostTask(taskCode);
    }

    Logger.info('AUTO POST SYSTEM NEWS DONE');
    return true;
  } catch (error) {
    Logger.error(__filename, error);
    Logger.info('AUTO POST SYSTEM NEWS FAILED');
    return false;
  }
}

shouldStartRunningJob(JOB_IDS.AUTO_CREATE_SYSTEM_NEWS_POSTS).then(async result => {
  console.info(`shouldStartRunningJob AUTO_CREATE_SYSTEM_NEWS_POSTS ${result}`);
  if (result === true) {
    await startSystemJob(JOB_IDS.AUTO_CREATE_SYSTEM_NEWS_POSTS);

    await autoCreatePostForSystemNews();

    await completeSystemJob(JOB_IDS.AUTO_CREATE_SYSTEM_NEWS_POSTS);
  }
  setTimeout(() => {
    console.info(`AUTO_CREATE_SYSTEM_NEWS_POSTS FINISH ${new Date()}`);
    process.exit();
  }, 3000);
});
