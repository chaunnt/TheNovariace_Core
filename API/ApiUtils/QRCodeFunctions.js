/* Copyright (c) 2022-2023 TORITECH LIMITED 2022 */

var QRCode = require('qrcode');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function makeQRHash(text) {
  const key = 'thisiskey';

  return crypto.createHmac('sha256', key).update(text).digest('hex');
}

async function createQRCode(code, qrColor = '', width, height) {
  return new Promise((resolve, reject) => {
    try {

      const opts = {
        errorCorrectionLevel: 'M', // hoặc 'Q'
        type: 'image/png',        // BẮT BUỘC
        margin: 4,                // Quiet zone chuẩn
        scale: 8,                 // Quan trọng hơn width/height
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      };

      if (width && height) {
        opts.width = width;
        opts.height = height;
      }

      let encodeString = makeQRHash(code);
      let fileName = encodeString;

      let path = 'uploads/media/qrcode/' + fileName + '.jpeg';
      if (!fs.existsSync('uploads/media/qrcode/')) {
        fs.mkdirSync('uploads/media/qrcode/');
      }

      QRCode.toFile(path, code, opts, function (err) {
        resolve(path);
      });
    } catch (e) {
      reject(undefined);
    }
  });
}

// createQRCode('https://pro.saladin.vn/tuyen-dung/0343902960', '#000000', 300, 300).then((path) => {
//   console.log('QR code created at:', path);
// }).catch((err) => {
//   console.error('Error creating QR code:', err);
// });

module.exports = {
  createQRCode,
};
