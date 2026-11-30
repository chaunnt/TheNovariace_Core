// API/GPTContentWriter/handler.js

const { createPostContentForBaoDuong, createPostContentForSaladinXtra, createPostContentForUpsaleBaoHiemTndsOto, createPostContentForDailyBaoHiem, createPostContentForDangKiem } = require("../GPTContentWriterFunctions_PostContent");

// Ví dụ handler cho các API mới
async function robotCreatePostContentForBaoDuong(req, res) {
  try {
    const payload = req.body;
    const _inputData = payload.inputData;
    const _outputPostContent = await createPostContentForBaoDuong(_inputData);
    
    res.json({ message: 'Bài viết Bảo dưỡng đã được tạo', data: _outputPostContent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

async function robotCreatePostContentForSaladinXtra(req, res) {
  try {
    const payload = req.body;
    const _inputData = payload.inputData;
    const _outputPostContent = await createPostContentForSaladinXtra(_inputData);
    res.json({ message: 'Bài viết SaladinXtra đã được tạo', data: _outputPostContent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

async function robotCreatePostContentForUpsaleBaoHiemTndsOto(req, res) {
  try {
    const payload = req.body;
    const _inputData = payload.inputData;
    const _outputPostContent = await createPostContentForUpsaleBaoHiemTndsOto(_inputData);
    res.json({ message: 'Bài viết Upsale Bảo hiểm TNDS Ô tô đã được tạo', data: _outputPostContent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

async function robotCreatePostContentForDailyBaoHiem(req, res) {
  try {
    const payload = req.body;
    const _inputData = payload.inputData;
    const _outputPostContent = await createPostContentForDailyBaoHiem(_inputData);
    res.json({ message: 'Bài viết Daily Bảo hiểm đã được tạo', data: _outputPostContent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

async function robotCreatePostContentForDangKiem(req, res) {
  try {
    const payload = req.body;
    const _inputData = payload.inputData;
    const _outputPostContent = await createPostContentForDangKiem(_inputData);
    res.json({ message: 'Bài viết Đăng kiểm đã được tạo', data: _outputPostContent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

async function robotTestConfig(req, res) {
  try {
    res.json({ message: 'Test cấu hình route thành công' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
module.exports = {
  robotCreatePostContentForBaoDuong,
  robotCreatePostContentForSaladinXtra,
  robotCreatePostContentForUpsaleBaoHiemTndsOto,
  robotCreatePostContentForDailyBaoHiem,
  robotCreatePostContentForDangKiem,
  robotTestConfig,
};