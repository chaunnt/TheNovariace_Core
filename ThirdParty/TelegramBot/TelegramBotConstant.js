'use strict';

const TELEGRAM_MESSAGE_TYPE = {
  INFO: 'INFO',
  WARNING: 'WARNING',
  ERROR: 'ERROR',
  DEBUG: 'DEBUG',
};

const TELEGRAM_CHANNEL_LIST = {
  DEV_TEAM_ALERT: {
    channelName: 'devteam-alert',
    channelId: '-1003131146189',
  },

  TTDK_SALE_GOI_DICH_VU: {
    channelName: '🎉 TTDK SALE GÓI PHẠT NGUỘI',
    channelId: '-4778134569',
  },

  TTDK_SALE_BAO_HIEM: {
    channelName: '🔰 TTDK SALE BH TNDS OTO & XE MÁY',
    channelId: '-4619144358',
  },

  REPORT_SEND_NOTIFY_PACKAGE: {
    channelName: '📈 REPORT SEND NOTIFY PACKAGE',
    channelId: '-5088338947',
  }

}

const TELEGRAM_BOT_CHANNEL_LIST = {
  TTDK_CHAT_BOT: {
    chatbotName: 'TTDK CHAT BOT',
    chatbotToken: '7803097290:AAEeRyk9XIHMGC_4ObE-opTBjB0OVpVYLVs',
  },

  TTDK_TRANSACTION_CHATBOT: {
    channelName: 'TTDK_TRANSACTION_CHATBOT',
    channelId: '7331122111:AAGZJLPEqMv734nFv0B0VBq5lTK03L6dIPw',
  },
}

module.exports = {
  TELEGRAM_MESSAGE_TYPE,
  TELEGRAM_CHANNEL_LIST,
  TELEGRAM_BOT_CHANNEL_LIST,
};
