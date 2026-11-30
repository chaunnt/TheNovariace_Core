/* Copyright (c) 2023 TORITECH LIMITED 2022 */
require('dotenv').config();

const moment = require('moment');

const { TELEGRAM_MESSAGE_TYPE } = require('./TelegramBotConstant');

const { sendMessageToTelegramViaQueue } = require('./TelegramBotAPI');

const telegramBridgeEnable = (process.env.SYSTEM_INTERNAL_SERVICE_TELEGRAM_BRIDGE_ENABLE || 0) * 1;

const prefixMap = {
  [TELEGRAM_MESSAGE_TYPE.INFO]: '🔵 [INFO]',
  [TELEGRAM_MESSAGE_TYPE.WARNING]: '🟡 [WARNING]',
  [TELEGRAM_MESSAGE_TYPE.ERROR]: '🔴 [ERROR]',
  [TELEGRAM_MESSAGE_TYPE.DEBUG]: '🟣 [DEBUG]',
};

const DEFAULT_CHANNEL_ID = undefined;
const DEFAULT_BOT_TOKEN = undefined;

function _buildMessage(prefix, message) {
  const timestamp = moment().format('DD/MM/YYYY HH:mm:ss');
  return `${prefix} [${timestamp}]\n${message}`;
}

function reportToTelegram(message, type = TELEGRAM_MESSAGE_TYPE.INFO) {
  return sendMessageToTelegram(message, DEFAULT_CHANNEL_ID, DEFAULT_BOT_TOKEN, type);
}

function reportInfoToTelegram(message) {
  return reportToTelegram(message, TELEGRAM_MESSAGE_TYPE.INFO);
}

function reportWarningToTelegram(message) {
  return reportToTelegram(message, TELEGRAM_MESSAGE_TYPE.WARNING);
}

function reportErrorToTelegram(message) {
  return reportToTelegram(message, TELEGRAM_MESSAGE_TYPE.ERROR);
}

function sendMessageToTelegram(telegramMessage, channelId, botToken, type = TELEGRAM_MESSAGE_TYPE.INFO) {
  try {
    const prefix = prefixMap[type] || prefixMap[TELEGRAM_MESSAGE_TYPE.INFO];
    return sendMessageToTelegramViaQueue(_buildMessage(prefix, telegramMessage), channelId, botToken, type);
  } catch (error) {
    console.error('ERROR: sendMessageToTelegram', error);
  }
}

function sendInfoToTelegram(telegramMessage, channelId, botToken) {
  return sendMessageToTelegram(telegramMessage, channelId, botToken, TELEGRAM_MESSAGE_TYPE.INFO);
}

function sendWarningToTelegram(telegramMessage, channelId, botToken) {
  return sendMessageToTelegram(telegramMessage, channelId, botToken, TELEGRAM_MESSAGE_TYPE.WARNING);
}

function sendErrorToTelegram(telegramMessage, channelId, botToken) {
  return sendMessageToTelegram(telegramMessage, channelId, botToken, TELEGRAM_MESSAGE_TYPE.ERROR);
}

function sendDebugToTelegram(telegramMessage, channelId, botToken) {
  return sendMessageToTelegram(telegramMessage, channelId, botToken, TELEGRAM_MESSAGE_TYPE.DEBUG);
}

module.exports = {
  reportToTelegram,
  reportInfoToTelegram,
  reportWarningToTelegram,
  reportErrorToTelegram,
  sendMessageToTelegram,
  sendInfoToTelegram,
  sendWarningToTelegram,
  sendErrorToTelegram,
  sendDebugToTelegram
};