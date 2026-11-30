'use strict';

const BaoHiemPhiNhanThoFunctions = require('../BaoHiemPhiNhanThoFunctions');
const { BAO_HIEM_PHI_NHAN_THO_ERROR, BAO_HIEM_PHI_NHAN_THO_LOGIN_GUIDELINE } = require('../BaoHiemPhiNhanThoConstants');
const { POPULAR_ERROR } = require('../../Common/CommonConstant');

const BAO_HIEM_PHI_NHAN_THO_PUBLIC_ERROR_CODES = Object.values(BAO_HIEM_PHI_NHAN_THO_ERROR);

function sendErrorResponse(res, error) {
  if (error === BAO_HIEM_PHI_NHAN_THO_ERROR.SALADIN_LOGIN_FAILED) {
    return res.status(401).json({ error: error });
  }
  if (BAO_HIEM_PHI_NHAN_THO_PUBLIC_ERROR_CODES.includes(error)) {
    return res.status(500).json({ error: error });
  }
  return res.status(500).json({ error: POPULAR_ERROR.UNKNOWN_ERROR });
}

async function userLoginByUsername(req, res) {
  try {
    const item = await BaoHiemPhiNhanThoFunctions.loginByUsername(req.AppUserUUID, req.body.username, req.body.password);
    return res.json({ data: { item: item }, total: 1, totalNextPage: 0, guideline: BAO_HIEM_PHI_NHAN_THO_LOGIN_GUIDELINE });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
}

module.exports = {
  userLoginByUsername,
};
