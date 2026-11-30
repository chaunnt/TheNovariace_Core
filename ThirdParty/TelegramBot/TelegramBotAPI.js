/* Copyright (c) 2023 TORITECH LIMITED 2022 */
require('dotenv').config();
const axios = require('axios');

const TelegramBot = require('node-telegram-bot-api');

const TELEGRAM_CHAT_BOT_TOKENS = {
    BOT_REPORT_ERROR: '7803097290:AAEeRyk9XIHMGC_4ObE-opTBjB0OVpVYLVs'
}
const TELEGRAM_CHAT_GROUP_IDS = {
    GROUP_REPORT_ERROR: '-5192823465',
    GROUP_REPORT_INFO_LOG: '-4639641869',
}
const TELEGRAM_CHAT_CHANNEL = {
    REPORT_ERROR: {
        botToken: TELEGRAM_CHAT_BOT_TOKENS.BOT_REPORT_ERROR,
        channelId: TELEGRAM_CHAT_GROUP_IDS.GROUP_REPORT_ERROR
    },
    REPORT_INFO_LOG: {
        botToken: TELEGRAM_CHAT_BOT_TOKENS.BOT_REPORT_ERROR,
        channelId: TELEGRAM_CHAT_GROUP_IDS.GROUP_REPORT_INFO_LOG
    },
    
}

// replace the value below with the Telegram token you receive from @BotFather
const defaultTelegramBotToken = process.env.TELEGRAM_BOT_TOKEN || TELEGRAM_CHAT_CHANNEL.REPORT_INFO_LOG.botToken;

const defaultTelegramChatId = process.env.TELEGRAM_CHAT_ID || TELEGRAM_CHAT_CHANNEL.REPORT_INFO_LOG.channelId;

const telegramBridgeUrl = process.env.SYSTEM_INTERNAL_SERVICE_TELEGRAM_BRIDGE_URL;
const telegramBridgeEnable = (process.env.SYSTEM_INTERNAL_SERVICE_TELEGRAM_BRIDGE_ENABLE || 0) * 1;

const defaultTelegramBot = new TelegramBot(defaultTelegramBotToken, { polling: false });

let _messageQueue = new Map();

function _getMessageQueueItemKey(message, channelId, botToken) {
  return JSON.stringify({
    message: message,
    channelId: channelId,
    botToken: botToken,
  });
}

function _truncateMessageIfTooLong(telegramMessage) {
  const MAX_TELEGRAM_MESSAGE_LENGTH = 2500;
  if (telegramMessage.length > MAX_TELEGRAM_MESSAGE_LENGTH) {
    telegramMessage = telegramMessage.slice(0, MAX_TELEGRAM_MESSAGE_LENGTH - 3) + '...';
  }
  return telegramMessage;
}

setInterval(() => {
  if (_messageQueue.size > 0) {
    try {
      for (let i = 0; i < 20; i++) {
        const queueItemEntry = _messageQueue.entries().next();
        if (!queueItemEntry.done) {
          const queueItemKey = queueItemEntry.value[0];
          const queueItem = queueItemEntry.value[1];
          _messageQueue.delete(queueItemKey);

          const message = _truncateMessageIfTooLong(queueItem.message);
          const channelId = queueItem.channelId;
          const botToken = queueItem.botToken;
          const messageToSend = `${process.env.PROJECT_NAME} >> ${message}`;
          if (telegramBridgeEnable && telegramBridgeUrl) {
            console.info('Telegram Bridge is enabled. Using bridge URL:', telegramBridgeUrl);
            _sendMessageToTelegramViaBridge(messageToSend, channelId, botToken);
          } else {
            _sendMessageToTelegramViaBotToken(messageToSend, channelId, botToken);
          }

        }
      }
    } catch (error) {
      console.error('Error sending message to Telegram:', error);
    }
  }
}, 1000);

function sendMessageToTelegramViaQueue(message, channelId, botToken) {
  const messageQueueItemKey = _getMessageQueueItemKey(message, channelId, botToken);
  if (_messageQueue.has(messageQueueItemKey)) {
    return 1; //skip
  }
  _messageQueue.set(messageQueueItemKey, { message: message, channelId: channelId, botToken: botToken });
  return 0;
}

function _sendMessageToTelegramViaBotToken(telegramMessage, channelId, botToken) {
  // Create a bot that uses 'polling' to fetch new updates
  let _telegramBot = defaultTelegramBot;
  if (botToken) {
    _telegramBot = new TelegramBot(botToken, { polling: false });
  }

  let _channelId = defaultTelegramChatId;
  if (channelId) {
    _channelId = channelId;
  }

  // Truncate message if it's too long
  telegramMessage = _truncateMessageIfTooLong(telegramMessage);

  const messageToSend = `${process.env.PROJECT_NAME} >> ${telegramMessage}`;

  return _telegramBot.sendMessage(_channelId, messageToSend);
}

async function _sendMessageToTelegramViaBridge(telegramMessage, channelId, botToken) {
  try {
    const body = {
      telegramMessage: telegramMessage,
      channelId: channelId || defaultTelegramChatId,
      botToken: botToken || defaultTelegramBotToken,
    };
    const telegramBridgeBaseUrl = telegramBridgeUrl || `http://localhost:${process.env.PORT}`;
    const response = await axios.post(`${telegramBridgeBaseUrl}/SystemInternalServices/TelegramBridge/sendTelegramMessageViaBotToken`, body);

    console.info('Telegram message sent via bridge:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error sending message to Telegram via bridge:', error);
    throw error;
  }
}

module.exports = {
  sendMessageToTelegramViaQueue,
};
