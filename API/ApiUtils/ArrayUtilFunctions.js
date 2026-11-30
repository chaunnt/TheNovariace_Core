/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

/**
 * Created by A on 7/18/17.
 */
'use strict';
const moment = require('moment');

const { DATE_DB_SORT_FORMAT } = require('../Common/CommonConstant');

function getItemInQueueByDay(queueList) {
  if (!queueList || queueList.length === 0) {
    return null;
  }
  const today = moment().format(DATE_DB_SORT_FORMAT);
  const index = parseInt(today, 10) % queueList.length;
  return queueList[index];
}

module.exports = {
  getItemInQueueByDay
};
