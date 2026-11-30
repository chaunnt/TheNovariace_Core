/* Copyright (c) 2021-2024 Reminano */

/**
 * Created by A on 7/18/17.
 */
'use strict';

const { USER_VEHICLE_ERROR } = require('../AppUserVehicle/AppUserVehicleConstant');
const { OTP_ERROR } = require('../OTPMessage/OTPMessageConstant');
const { APIKEY_ERROR } = require('../SystemApiKey/SystemApiKeyConstants');
const { POPULAR_ERROR, UNKNOWN_ERROR } = require('./CommonConstant');
const CommonConstant = require('./CommonConstant');

function responseError(error, trackingLocation = '') {
const _errorCodeArray = [
    ...Object.keys(CommonConstant),
    ...Object.keys(APIKEY_ERROR),
    ...Object.keys(OTP_ERROR),
    ...Object.keys(POPULAR_ERROR),
    ...Object.keys(USER_VEHICLE_ERROR),
  ]
  console.error(`!!API ERROR ${trackingLocation}: `, error);
  if (_errorCodeArray.indexOf(error) >= 0) {
    return error;
  } else {
    return UNKNOWN_ERROR;
  }
}

module.exports = {
  responseError,
};
