/**
 * Cấu hình MCP server (Model Context Protocol) cho ZWorldAdventure.
 * Cách làm giống KiemDinhOto StationServer / EtrafficClient: KHÔNG tạo 1 tool cho mỗi API,
 * chỉ có 3 tool search_api / get_api_schema / call_api. Catalog API sinh từ Joi route config
 * trong config/moduleRegistry.js.
 *
 * Endpoint: POST {MCP_PATH} (mặc định /mcp) - Streamable HTTP (JSON-RPC 2.0, trả JSON, không SSE).
 *
 * Biến môi trường:
 *  - MCP_ENABLE             : 1 bật / 0 tắt (mặc định 1)
 *  - MCP_PATH               : đường dẫn endpoint MCP (mặc định /mcp)
 *  - MCP_API_KEY            : key hệ thống truy cập MCP (header x-mcp-api-key | apikey, hoặc query ?apiKey=).
 *                             Không cấu hình thì dùng SYSTEM_API_KEY. call_api gắn SYSTEM_API_KEY.
 *  - TTDK_KMS_API_HOST      : connector dùng partner key thì key được kiểm qua TTDK (verifyPartnerApiKey)
 *                             và call_api chuyển tiếp chính partner key đó (giống repo Dịch vụ công).
 *  - MCP_ALLOWED_IPS        : danh sách IP được phép, cách nhau bởi dấu phẩy (để trống = không giới hạn)
 *  - MCP_API_BASE_URL       : base URL cho call_api. Để trống = gọi nội bộ http://127.0.0.1:<port đang chạy>
 *  - MCP_REQUEST_TIMEOUT    : timeout call_api (ms), mặc định 60000
 *  - MCP_MAX_RESPONSE_CHARS : số ký tự tối đa của response trả về cho AI, mặc định 60000
 *  - MCP_FORWARDED_HEADERS  : header bổ sung (ngoài mặc định) được forward xuống API nội bộ
 */
'use strict';
require('dotenv').config();

function _parseList(value) {
  return `${value || ''}`
    .split(',')
    .map(item => item.trim())
    .filter(item => item !== '');
}

const INSTRUCTIONS = `Bạn đang kết nối tới MCP server của hệ thống ${process.env.PROJECT_NAME || 'ZWorldAdventure'}.
Server cho phép tra cứu tài liệu API và gọi API thật của game ZWorld (người chơi, nhiệm vụ, vật phẩm, bảo hiểm...).

QUY TRÌNH BẮT BUỘC:
1. Gọi search_api(keyword) để tìm endpoint (ví dụ: "user", "task", "inventory"). Để keyword rỗng để xem danh sách module.
2. Gọi get_api_schema(method, path) để biết body, field bắt buộc, kiểu dữ liệu và ví dụ.
   KHÔNG tự đoán tên field, KHÔNG thêm field ngoài schema (API validate bằng Joi, field lạ bị lỗi 400).
3. Gọi call_api(method, path, body). Chỉ truyền path (ví dụ "/ZWorldUser/user/getUserDetail"), server tự gắn base URL và apikey của connector.

NGƯỜI CHƠI (AppUserUUID):
- Các API /user cần định danh người chơi qua AppUserUUID. Agent/MCP truyền AppUserUUID trong body (payload)
  hoặc để developer cấu hình sẵn header "appuseruuid" trong MCP client. Người chơi đăng ký qua
  /ZWorldUser/user/registerByUserName để lấy AppUserUUID.

AN TOÀN:
- Chỉ gọi API khi người dùng yêu cầu. Hỏi xác nhận trước khi gọi API tạo mới / cập nhật / xoá / gửi / phát sinh chi phí.
- Response chuẩn dạng { success, data } hoặc { success: false, error }. Có error nghĩa là lỗi, đọc mã lỗi để xử lý.`;

module.exports = {
  enable: (process.env.MCP_ENABLE !== undefined && process.env.MCP_ENABLE !== '' ? process.env.MCP_ENABLE : 1) * 1 === 1,
  path: process.env.MCP_PATH || '/mcp',

  serverInfo: {
    name: `${process.env.PROJECT_NAME || 'zworldadventure'}-mcp`,
    title: 'ZWorldAdventure API',
    version: require('../package.json').version,
  },
  supportedProtocolVersions: ['2025-06-18', '2025-03-26', '2024-11-05'],
  instructions: INSTRUCTIONS,

  security: {
    apiKey: process.env.MCP_API_KEY || process.env.SYSTEM_API_KEY || '',
    apiKeyHeaders: ['x-mcp-api-key', 'apikey'],
    apiKeyQueries: ['apiKey', 'apikey'],
    allowedIps: _parseList(process.env.MCP_ALLOWED_IPS),
  },

  api: {
    baseUrl: process.env.MCP_API_BASE_URL || '',
    systemApiKey: process.env.SYSTEM_API_KEY || '',
    timeout: (process.env.MCP_REQUEST_TIMEOUT || 60000) * 1,
    maxResponseChars: (process.env.MCP_MAX_RESPONSE_CHARS || 60000) * 1,
    // Header chuyển tiếp xuống API nội bộ khi call_api (ngoài apikey của connector tự gắn).
    // appuseruuid/authorization: context người chơi; dev cấu hình sẵn trong MCP client để không lộ qua chat.
    forwardedHeaders: _parseList(process.env.MCP_FORWARDED_HEADERS).concat(['authorization', 'appuseruuid']),
  },

  search: {
    limit: 40,
  },
};
