/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */
'use strict';
const moment = require('moment');

const { STATION_NEW_CATEGORIES } = require('./GPTContentWriterConstants');
const OpenAIFunction = require('../../ThirdParty/OpenAI/OpenAIAPIFunctions');
const { getItemInQueueByDay } = require('../ApiUtils/ArrayUtilFunctions');

function _getIdeaContentByQueue(contentGroupIdeas) {
  let _groupIdea = contentGroupIdeas.groupIdeas;
  let _commonIdea = contentGroupIdeas.commonIdea;
  let _selectedGroupIdea = getItemInQueueByDay(_groupIdea);
  let _ideaContent = `\n - ý tưởng chung: ` + _commonIdea;
  _ideaContent += `\n - Loại bài viết (schema) nên sử dụng: ` + contentGroupIdeas.ideaSchema;
  if (_selectedGroupIdea.referUrl) {
    _ideaContent += `\n - CTA định hướng mục tiêu của bài viết: ` + _selectedGroupIdea.referUrl;
  }
  _ideaContent += `\n - Định hướng được chọn: ` + _selectedGroupIdea;
  return _ideaContent;
}

async function createPostContentForDangKiem(ideaData) {
  const { CONTENT_IDEAS_DOITAC_DANGKIEM } = require('./data/AutoPost_MoiDichVuDoiTac_DangKiem');
  const PROMOTING_STATIONS_CODE = ['6112D','2910D','2912D','2902S','2925D','5012D','3612D','8906D','8907D','2403D','2404D'];
  const _selectedStationCode = getItemInQueueByDay(PROMOTING_STATIONS_CODE);
  
  let _ideasData = {
    groupIdeas: _getIdeaContentByQueue(CONTENT_IDEAS_DOITAC_DANGKIEM),
    ...ideaData,
  }

  const postData = await OpenAIFunction.createSimpleHtmlNewsPostByAI(_ideasData);
  return postData;
}

async function createPostContentForBaoDuong(ideaData) {
  const { CONTENT_IDEAS_DOITAC_BAODUONG } = require('./data/AutoPost_MoiDichVuDoiTac_BaoDuong');
  const _ideasData = {
    groupIdeas: _getIdeaContentByQueue(CONTENT_IDEAS_DOITAC_BAODUONG),
    ...ideaData
  }
  const postData = await OpenAIFunction.createSimpleHtmlNewsPostByAI(_ideasData);
  return postData;
}

async function createPostContentForSaladinXtra(ideaData) {
  const { CONTENT_IDEAS_TOOL_SALADINXTRA } = require('./data/AutoPost_MoiDichVuDoiTac_SaladinXtra');
  const _ideasData = {
    groupIdeas: _getIdeaContentByQueue(CONTENT_IDEAS_TOOL_SALADINXTRA),
    ...ideaData,
  }
  const postData = await OpenAIFunction.createSimpleHtmlNewsPostByAI(_ideasData);
  return postData;
}

async function createPostContentForUpsaleBaoHiemTndsOto(ideaData) {
  const { CONTENT_IDEAS_UPSALE_BAOHIEM_TNDSOTO } = require('./data/AutoPost_MoiDichVuDoiTac_BaoHiem');
  const _ideasData = {
    groupIdeas: _getIdeaContentByQueue(CONTENT_IDEAS_UPSALE_BAOHIEM_TNDSOTO),
    ...ideaData,
  }
  const postData = await OpenAIFunction.createSimpleHtmlNewsPostByAI(_ideasData);
  return postData;
}

async function createPostContentForDailyBaoHiem(ideaData) {
  const { CONTENT_IDEAS_DAILYBAOHIEM } = require('./data/AutoPost_MoiDichVuDoiTac_DailyBaoHiem');
  const _ideasData = {
    groupIdeas: _getIdeaContentByQueue(CONTENT_IDEAS_DAILYBAOHIEM),
    ...ideaData,
  }
  const postData = await OpenAIFunction.createSimpleHtmlNewsPostByAI(_ideasData);
  return postData;
}

module.exports = {
  createPostContentForDangKiem,
  createPostContentForBaoDuong,
  createPostContentForSaladinXtra,
  createPostContentForUpsaleBaoHiemTndsOto,
  createPostContentForDailyBaoHiem,
};
